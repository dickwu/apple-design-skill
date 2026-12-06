# Evals

`cases.json` holds 16 prompts in Brazilian Portuguese, covering each of the five modes the skill supports, each with what a good answer contains and what it must not do.

## How to run

The runner is `evals/run_evals.py`. It runs the 16 cases in three arms and grades each answer blind.

- **none:** no skill. The base system prompt only.
- **upstream:** `dickwu/apple-design-skill`, unchanged. The baseline the merge has to beat.
- **merged:** this skill.

Each case runs in a fresh conversation per arm. Skill arms get `SKILL.md` in the system prompt and two tools, `read_file` and `list_files`, limited to the skill's folder, so the model reads references on demand. The grader sees the three answers shuffled and labelled "Resposta 1..3", and never the arm names.

```bash
git clone --depth 1 https://github.com/dickwu/apple-design-skill.git /tmp/upstream
ANTHROPIC_API_KEY=... python3 evals/run_evals.py --upstream /tmp/upstream
python3 evals/run_evals.py --selftest   # tests the runner without network or key
```

The summary records the upstream commit, so the comparison can be reproduced. Use `--cases review-login-ios,create-notes-web` to run a subset first. Results go to `evals/results/<timestamp>/`: one answer per arm and case, `report.json`, and `summary.md`.

**Decision rule.** The merge is justified only if merged scores higher than upstream on at least 11 of 16 cases (ceil of 0.6875 × 16), and higher than the no-skill arm on the same count. A tie does not count as a win.

**Cost.** Skill arms re-send the conversation on every tool turn. Expect millions of input tokens for a full run.

**Scope.** This measures answers to the 16 prompts. It does not measure triggering: the skill is always loaded here. Negative triggering (a request that should not activate the skill) needs its own cases.

## What is automated

Two checks run without a person:

- `node scripts/contrast.mjs assets/apple-style.css --tokens references/tokens.md` checks every text pair in light and dark mode, and checks that the token table matches the stylesheet.
- `node scripts/check-refs.mjs` checks that every path the skill mentions exists, and that every citation `file.md › Heading` points to a real heading.

Run `node --test scripts/contrast.test.mjs` to test the contrast script itself.

## What is not automated

Whether an answer cites the right guideline, whether a review ranks findings in the right order, and whether a build feels like Apple's system. Read these yourself, against the `expect` list.

## Adding cases

Add a case when a real review or build goes wrong. Write the prompt the way the person actually wrote it, and write the `avoid` list from the failure you saw.
