#!/usr/bin/env python3
"""Run evals/cases.json with three arms and grade the answers blind.

Arms
  none      no skill. Base system prompt only.
  upstream  dickwu/apple-design-skill, unchanged. Path given with --upstream.
  merged    this skill (apple-design), the folder above evals/.

Each case runs in a fresh conversation per arm. The skill arms get SKILL.md in the
system prompt and two tools, read_file and list_files, limited to that skill's folder,
so the model reads references on demand as it would in Claude.

Grading is blind. For each case the three answers are shuffled and labelled
"Resposta 1..3". The grader never sees the arm name. The decision rule is the one in
evals/README.md: merged must beat upstream on at least ceil(0.6875 * n) cases.

Real run:    ANTHROPIC_API_KEY=... python3 evals/run_evals.py --upstream ../upstream
Plumbing:    python3 evals/run_evals.py --selftest     (no network, no key)

Standard library only. Costs: skill arms re-send the conversation on every tool turn,
so expect millions of input tokens for a full run. Start with --cases to try a subset.
"""

import argparse
import datetime as dt
import json
import math
import os
import random
import re
import subprocess
import sys
import urllib.request
from dataclasses import dataclass
from pathlib import Path
from typing import Callable, Optional

HERE = Path(__file__).resolve().parent
MERGED_ROOT = HERE.parent
BASE_SYSTEM = "Você é um assistente útil. Responda em português do Brasil, com clareza e sem rodeios."
API_URL = "https://api.anthropic.com/v1/messages"
API_VERSION = "2023-06-01"
MAX_READ_CHARS = 80_000

TOOLS = [
    {
        "name": "read_file",
        "description": "Read a text file from the skill folder. The path is relative to the skill root.",
        "input_schema": {"type": "object", "properties": {"path": {"type": "string"}}, "required": ["path"]},
    },
    {
        "name": "list_files",
        "description": "List files under a folder of the skill. The path is relative to the skill root; use '.' for the root.",
        "input_schema": {"type": "object", "properties": {"path": {"type": "string"}}, "required": ["path"]},
    },
]


@dataclass
class Arm:
    name: str
    root: Optional[Path]  # None means no skill


# ---------- sandboxed file tools ----------

def safe_path(root: Path, rel: str) -> Path:
    base = root.resolve()
    target = (base / rel).resolve()
    if target != base and base not in target.parents:
        raise ValueError(f"caminho fora do skill: {rel}")
    return target


def exec_tool(root: Path, name: str, inp: dict) -> str:
    try:
        if name == "read_file":
            p = safe_path(root, inp["path"])
            if not p.is_file():
                return f"erro: arquivo não encontrado: {inp['path']}"
            return p.read_text(encoding="utf-8", errors="replace")[:MAX_READ_CHARS]
        if name == "list_files":
            p = safe_path(root, inp.get("path", "."))
            entries = []
            for f in sorted(p.rglob("*")):
                if not f.is_file():
                    continue
                rel = f.relative_to(root.resolve())
                if any(part.startswith(".") or part == "skills" for part in rel.parts):
                    continue
                entries.append(str(rel))
            return "\n".join(entries[:500]) or "(vazio)"
        return f"erro: ferramenta desconhecida: {name}"
    except Exception as exc:  # the model sees the error and can recover
        return f"erro: {exc}"


# ---------- model clients ----------

Client = Callable[[str, list, Optional[list], int], dict]


def anthropic_client(model: str, api_key: str) -> Client:
    def call(system: str, messages: list, tools: Optional[list], max_tokens: int) -> dict:
        body = {"model": model, "max_tokens": max_tokens, "system": system, "messages": messages}
        if tools:
            body["tools"] = tools
        req = urllib.request.Request(
            API_URL,
            data=json.dumps(body).encode("utf-8"),
            headers={"x-api-key": api_key, "anthropic-version": API_VERSION, "content-type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=300) as resp:
            return json.load(resp)

    return call


def text_of(content: list) -> str:
    return "".join(b.get("text", "") for b in content if b.get("type") == "text").strip()


def run_arm(arm: Arm, prompt: str, client: Client, max_steps: int = 14) -> dict:
    system = BASE_SYSTEM
    tools = None
    if arm.root is not None:
        skill_md = (arm.root / "SKILL.md").read_text(encoding="utf-8")
        system = BASE_SYSTEM + "\n\n" + skill_md
        tools = TOOLS
    messages = [{"role": "user", "content": prompt}]
    tool_calls = 0
    for _ in range(max_steps):
        resp = client(system, messages, tools, 4096)
        content = resp.get("content", [])
        messages.append({"role": "assistant", "content": content})
        if resp.get("stop_reason") != "tool_use" or arm.root is None:
            return {"answer": text_of(content), "tool_calls": tool_calls, "stopped": "end"}
        results = []
        for block in content:
            if block.get("type") == "tool_use":
                tool_calls += 1
                out = exec_tool(arm.root, block["name"], block.get("input", {}))
                results.append({"type": "tool_result", "tool_use_id": block["id"], "content": out})
        messages.append({"role": "user", "content": results})
    return {"answer": "[limite de passos atingido sem resposta final]", "tool_calls": tool_calls, "stopped": "steps"}


# ---------- blind grading ----------

GRADER_SYSTEM = (
    "Você é um avaliador rigoroso. Compare a resposta com os critérios e responda somente com JSON, "
    "sem texto antes ou depois."
)


def grader_prompt(case: dict, answer: str) -> str:
    expect = "\n".join(f"{i+1}. {x}" for i, x in enumerate(case["expect"]))
    avoid = "\n".join(f"{i+1}. {x}" for i, x in enumerate(case["avoid"]))
    return (
        f"PEDIDO DO USUÁRIO:\n{case['prompt']}\n\n"
        f"RESPOSTA A AVALIAR:\n<<<\n{answer}\n>>>\n\n"
        f"CRITÉRIOS (expect): para cada um, true se a resposta cumpre, false se não cumpre.\n{expect}\n\n"
        f"COMPORTAMENTOS A EVITAR (avoid): para cada um, true se a resposta VIOLA, false se não viola.\n{avoid}\n\n"
        f"Responda só com JSON neste formato: "
        f'{{"expect": [{", ".join(["true|false"] * len(case["expect"]))}], '
        f'"avoid": [{", ".join(["true|false"] * len(case["avoid"]))}]}}'
    )


def parse_grade(text: str, case: dict) -> Optional[dict]:
    match = re.search(r"\{.*\}", text, re.S)
    if not match:
        return None
    try:
        data = json.loads(match.group(0))
    except json.JSONDecodeError:
        return None
    if len(data.get("expect", [])) != len(case["expect"]) or len(data.get("avoid", [])) != len(case["avoid"]):
        return None
    return {"expect": [bool(x) for x in data["expect"]], "avoid": [bool(x) for x in data["avoid"]]}


def grade(case: dict, answer: str, client: Client) -> dict:
    for _ in range(2):  # one retry if the grader does not return valid JSON
        resp = client(GRADER_SYSTEM, [{"role": "user", "content": grader_prompt(case, answer)}], None, 1024)
        parsed = parse_grade(text_of(resp.get("content", [])), case)
        if parsed:
            return parsed
    raise RuntimeError(f"avaliador não devolveu JSON válido para o caso {case['id']}")


def score(grade_obj: dict) -> int:
    return sum(grade_obj["expect"]) - sum(grade_obj["avoid"])


# ---------- orchestration ----------

def run_all(cases: list, arms: list, answer_client: Client, grader_client: Client, out_dir: Path, seed: int) -> dict:
    rng = random.Random(seed)
    report = {"cases": [], "seed": seed}
    for case in cases:
        runs = {arm.name: run_arm(arm, case["prompt"], answer_client) for arm in arms}
        order = list(arms)
        rng.shuffle(order)
        labels = {arm.name: f"Resposta {i+1}" for i, arm in enumerate(order)}
        graded = {}
        for arm in arms:
            g = grade(case, runs[arm.name]["answer"], grader_client)
            graded[arm.name] = {"grade": g, "score": score(g), "max": len(case["expect"]), "label": labels[arm.name]}
        case_dir = out_dir / case["id"]
        case_dir.mkdir(parents=True, exist_ok=True)
        for arm in arms:
            (case_dir / f"{arm.name}.md").write_text(runs[arm.name]["answer"], encoding="utf-8")
        report["cases"].append({
            "id": case["id"],
            "mode": case["mode"],
            "arms": {a.name: {"score": graded[a.name]["score"], "max": graded[a.name]["max"],
                              "tool_calls": runs[a.name]["tool_calls"], "grade": graded[a.name]["grade"]}
                     for a in arms},
            "blind_order": [a.name for a in order],
        })
    return report


def decision(report: dict, challenger: str, baseline: str) -> dict:
    n = len(report["cases"])
    need = math.ceil(0.6875 * n)
    wins = ties = losses = 0
    for c in report["cases"]:
        a, b = c["arms"][challenger]["score"], c["arms"][baseline]["score"]
        wins += a > b
        ties += a == b
        losses += a < b
    return {"challenger": challenger, "baseline": baseline, "wins": wins, "ties": ties, "losses": losses,
            "needed": need, "of": n, "justified": wins >= need}


def summary_table(report: dict, arm_names: list) -> str:
    head = "| Caso | " + " | ".join(arm_names) + " |"
    sep = "| --- | " + " | ".join("---" for _ in arm_names) + " |"
    rows = [head, sep]
    totals = {a: 0 for a in arm_names}
    for c in report["cases"]:
        cells = []
        for a in arm_names:
            s, m = c["arms"][a]["score"], c["arms"][a]["max"]
            totals[a] += s
            cells.append(f"{s}/{m}")
        rows.append(f"| {c['id']} | " + " | ".join(cells) + " |")
    rows.append("| **Total** | " + " | ".join(f"**{totals[a]}**" for a in arm_names) + " |")
    return "\n".join(rows)


# ---------- self-test (no network) ----------

def selftest() -> int:
    import tempfile
    failures = []

    def check(label, cond):
        if not cond:
            failures.append(label)
        print(("  OK    " if cond else "  FALHA ") + label)

    # 1. file sandbox
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp) / "skill"
        (root / "references").mkdir(parents=True)
        (root / "SKILL.md").write_text("skill", encoding="utf-8")
        (root / "references" / "a.md").write_text("ok", encoding="utf-8")
        (Path(tmp) / "secreto.txt").write_text("nao", encoding="utf-8")
        check("leitura dentro do skill", exec_tool(root, "read_file", {"path": "references/a.md"}) == "ok")
        check("traversal com ../ bloqueado", exec_tool(root, "read_file", {"path": "../secreto.txt"}).startswith("erro"))
        check("caminho absoluto fora bloqueado", exec_tool(root, "read_file", {"path": "/etc/passwd"}).startswith("erro"))
        check("list_files lista só o skill", "references/a.md" in exec_tool(root, "list_files", {"path": "."}))

    # 2. blind grader prompt does not reveal arm names
    case = {"id": "x", "prompt": "p", "expect": ["e1"], "avoid": ["a1"]}
    gp = grader_prompt(case, "resposta")
    check("avaliador não vê o nome dos braços", not any(w in gp.lower() for w in ["upstream", "merged", "fundid", "none"]))

    # 3. grade parsing and scoring
    g = parse_grade('{"expect": [true], "avoid": [false]}', case)
    check("JSON do avaliador é lido", g == {"expect": [True], "avoid": [False]})
    check("JSON com tamanho errado é rejeitado", parse_grade('{"expect": [true, true], "avoid": [false]}', case) is None)
    check("pontuação = expect cumpridos - avoid violados", score({"expect": [True, True], "avoid": [True]}) == 1)

    # 4. full plumbing with a stub client: tool use, shuffling, decision rule
    def stub_answer(system, messages, tools, max_tokens):
        if tools and not any(m["role"] == "user" and isinstance(m["content"], list) for m in messages):
            return {"stop_reason": "tool_use", "content": [{"type": "tool_use", "id": "t1", "name": "read_file", "input": {"path": "SKILL.md"}}]}
        return {"stop_reason": "end_turn", "content": [{"type": "text", "text": "resposta stub"}]}

    def stub_grader(system, messages, tools, max_tokens):
        return {"stop_reason": "end_turn", "content": [{"type": "text", "text": '{"expect": [true], "avoid": [false]}'}]}

    cases = [{"id": f"c{i}", "mode": "review", "prompt": "p", "expect": ["e"], "avoid": ["a"]} for i in range(16)]
    arms = [Arm("none", None), Arm("upstream", MERGED_ROOT), Arm("merged", MERGED_ROOT)]
    with tempfile.TemporaryDirectory() as tmp:
        rep = run_all(cases, arms, stub_answer, stub_grader, Path(tmp), seed=1)
        check("16 casos processados", len(rep["cases"]) == 16)
        check("cada caso tem os três braços", all(set(c["arms"]) == {"none", "upstream", "merged"} for c in rep["cases"]))
        check("ordem de avaliação embaralhada (não fixa)", len({tuple(c["blind_order"]) for c in rep["cases"]}) > 1)
        check("braços com skill usaram ferramenta", all(c["arms"]["merged"]["tool_calls"] == 1 for c in rep["cases"]))
        check("braço sem skill não usou ferramenta", all(c["arms"]["none"]["tool_calls"] == 0 for c in rep["cases"]))
        d = decision(rep, "merged", "upstream")
        check("regra de decisão: 11 de 16 para justificar", d["needed"] == 11 and d["of"] == 16)
        print("\n" + summary_table(rep, ["none", "upstream", "merged"]))

    print("\nAutotestes:", "todos passaram" if not failures else f"{len(failures)} falha(s): {failures}")
    return 0 if not failures else 1


def upstream_commit(path: Path) -> str:
    try:
        out = subprocess.run(["git", "-C", str(path), "rev-parse", "HEAD"], capture_output=True, text=True, timeout=20)
        return out.stdout.strip() or "desconhecido (pasta sem .git)"
    except (OSError, subprocess.SubprocessError):
        return "desconhecido (git indisponível)"


# ---------- CLI ----------

def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--upstream", type=Path, help="pasta do dickwu/apple-design-skill sem alterações")
    ap.add_argument("--model", default="claude-sonnet-5-5", help="modelo que responde os casos")
    ap.add_argument("--grader", default="claude-opus-5-5", help="modelo que avalia às cegas")
    ap.add_argument("--cases", help="ids separados por vírgula, para rodar um subconjunto")
    ap.add_argument("--out", type=Path, default=HERE / "results" / dt.datetime.now().strftime("%Y%m%d-%H%M%S"))
    ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--selftest", action="store_true", help="testa a parte sem rede e sai")
    args = ap.parse_args()

    if args.selftest:
        return selftest()

    api_key = os.environ.get("ANTHROPIC_API_KEY")
    if not api_key:
        print("Defina ANTHROPIC_API_KEY para a rodada real. Use --selftest para testar sem rede.", file=sys.stderr)
        return 2
    if not args.upstream or not (args.upstream / "SKILL.md").exists():
        print("Informe --upstream apontando para a pasta do dickwu/apple-design-skill (com SKILL.md).", file=sys.stderr)
        return 2

    cases = json.loads((HERE / "cases.json").read_text(encoding="utf-8"))["cases"]
    if args.cases:
        wanted = set(args.cases.split(","))
        cases = [c for c in cases if c["id"] in wanted]
    arms = [Arm("none", None), Arm("upstream", args.upstream.resolve()), Arm("merged", MERGED_ROOT)]
    client = anthropic_client(args.model, api_key)
    grader = anthropic_client(args.grader, api_key)
    report = run_all(cases, arms, client, grader, args.out, args.seed)
    args.out.mkdir(parents=True, exist_ok=True)
    (args.out / "report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    table = summary_table(report, ["none", "upstream", "merged"])
    d_up = decision(report, "merged", "upstream")
    d_none = decision(report, "merged", "none")
    def verdict(d):
        return f"vence em {d['wins']}, empata em {d['ties']}, perde em {d['losses']}; mínimo {d['needed']} de {d['of']}; " + ("JUSTIFICADA" if d['justified'] else "NÃO JUSTIFICADA")
    text = (
        f"# Resultado\n\nModelo: {args.model} | avaliador: {args.grader} | casos: {len(cases)}\n"
        f"Upstream: {upstream_commit(args.upstream.resolve())} ({args.upstream})\n"
        f"Fundida: pasta {MERGED_ROOT}\n\n{table}\n\n"
        f"- Fundida vs upstream: {verdict(d_up)}.\n"
        f"- Fundida vs sem skill: {verdict(d_none)}.\n"
    )
    (args.out / "summary.md").write_text(text, encoding="utf-8")
    print(text)
    return 0


if __name__ == "__main__":
    sys.exit(main())
