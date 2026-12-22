# exemplo.html

The skill's `exemplo.html`. Copy from the code block into the page you build.

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Exemplo — estilo Apple</title>
<style>
/*
 * Apple-style tokens and components for web output.
 * Values marked as suggestions are the skill's own; references/tokens.md lists every value and its source.
 * scripts/contrast.mjs checks the text pairs and the token table against this file.
 * In a single-file artifact, paste this whole stylesheet inside one <style> tag.
 */

/* ---------- Tokens: modo claro (padrão) ---------- */
:root {
  color-scheme: light dark;

  /* Fundos semânticos */
  --bg: #ffffff;                    /* systemBackground */
  --bg-2: #f2f2f7;                  /* secondarySystemBackground */
  --bg-grouped: #f2f2f7;            /* systemGroupedBackground */
  --bg-cell: #ffffff;               /* secondarySystemGroupedBackground */
  --bg-elevated: #f2f2f7;           /* usado quando materiais são desligados */

  /* Textos */
  --label: #000000;
  --label-2: rgba(60, 60, 67, 0.73);
  --label-3: rgba(60, 60, 67, 0.3);
  --label-4: rgba(60, 60, 67, 0.18);
  --placeholder: rgba(60, 60, 67, 0.76);
  --separator: rgba(60, 60, 67, 0.29);

  /* Preenchimentos */
  --fill: rgba(120, 120, 128, 0.2);
  --fill-2: rgba(120, 120, 128, 0.12);
  --switch-off: #e9e9eb;
  --segment-selected: #ffffff;
  --segment-track: rgba(118, 118, 128, 0.12);

  /* Cores de sistema (azul, vermelho e laranja com os valores da Apple de antes de junho de 2025) */
  --accent: #007aff;
  --accent-fill: #0071ec;   /* fundo de botão prominente com texto branco (>= 4,5:1) */
  --accent-text: #0062ce;   /* texto azul sobre claro e tinted (>= 4,5:1) */
  --red: #ff3b30;
  --red-fill: #de332a;      /* fundo de botão destrutivo com texto branco (>= 4,5:1) */
  --green: #34c759;
  --orange: #ff9500;
  --gray: #8e8e93;

  /* Materiais Liquid Glass (aproximação) */
  --glass-bg: rgba(255, 255, 255, 0.55);
  --glass-border: rgba(255, 255, 255, 0.6);
  --glass-highlight: rgba(255, 255, 255, 0.7);

  /* Raios e espaçamento */
  --radius-sm: 10px;
  --radius-md: 14px;
  --radius-lg: 22px;
  --radius-pill: 999px;
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;

  /* Tipografia (tamanho padrão do iOS, em rem; as entrelinhas também, para crescerem com o texto) */
  --font: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --font-serif: ui-serif, "New York", Georgia, serif;
  --font-mono: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
  --text-large-title: 2.125rem;     /* 34 pt */
  --text-title-1: 1.75rem;          /* 28 pt */
  --text-title-2: 1.375rem;         /* 22 pt */
  --text-title-3: 1.25rem;          /* 20 pt */
  --text-headline: 1.0625rem;       /* 17 pt, semibold */
  --text-body: 1.0625rem;           /* 17 pt */
  --text-callout: 1rem;             /* 16 pt */
  --text-subhead: 0.9375rem;        /* 15 pt */
  --text-footnote: 0.8125rem;       /* 13 pt */
  --text-caption-1: 0.75rem;        /* 12 pt */
  --text-caption-2: 0.6875rem;      /* 11 pt */

  /* Movimento */
  --ease-sheet: cubic-bezier(0.32, 0.72, 0, 1);
  --dur-base: 0.35s;
  --dur-fast: 0.15s;
}

/* ---------- Tokens: modo escuro (automático) ---------- */
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --bg: #000000;
    --bg-2: #1c1c1e;
    --bg-grouped: #000000;
    --bg-cell: #1c1c1e;
    --bg-elevated: #1c1c1e;
    --label: #ffffff;
    --label-2: rgba(235, 235, 245, 0.6);
    --label-3: rgba(235, 235, 245, 0.3);
    --label-4: rgba(235, 235, 245, 0.16);
    --placeholder: rgba(235, 235, 245, 0.6);
    --separator: rgba(84, 84, 88, 0.6);
    --fill: rgba(120, 120, 128, 0.36);
    --fill-2: rgba(120, 120, 128, 0.24);
    --switch-off: #39393d;
    --segment-selected: #636366;
    --segment-track: rgba(118, 118, 128, 0.24);
    --accent: #0a84ff;
    --accent-fill: #0974df;
    --accent-text: #3f9eff;
    --red: #ff453a;
    --red-fill: #d83b31;
    --green: #30d158;
    --orange: #ff9f0a;
    --gray: #8e8e93;
    --glass-bg: rgba(30, 30, 32, 0.55);
    --glass-border: rgba(255, 255, 255, 0.12);
    --glass-highlight: rgba(255, 255, 255, 0.12);
  }
}

/* ---------- Tokens: modo escuro (manual) ----------
 * Apenas para pré-visualização e exemplos. A documentação recomenda não expor
 * configuração de aparência ao usuário final dentro do app. */
:root[data-theme="dark"] {
  --bg: #000000;
  --bg-2: #1c1c1e;
  --bg-grouped: #000000;
  --bg-cell: #1c1c1e;
  --bg-elevated: #1c1c1e;
  --label: #ffffff;
  --label-2: rgba(235, 235, 245, 0.6);
  --label-3: rgba(235, 235, 245, 0.3);
  --label-4: rgba(235, 235, 245, 0.16);
  --placeholder: rgba(235, 235, 245, 0.6);
  --separator: rgba(84, 84, 88, 0.6);
  --fill: rgba(120, 120, 128, 0.36);
  --fill-2: rgba(120, 120, 128, 0.24);
  --switch-off: #39393d;
  --segment-selected: #636366;
  --segment-track: rgba(118, 118, 128, 0.24);
  --accent: #0a84ff;
  --accent-fill: #0974df;
  --accent-text: #3f9eff;
  --red: #ff453a;
  --red-fill: #d83b31;
  --green: #30d158;
  --orange: #ff9f0a;
  --glass-bg: rgba(30, 30, 32, 0.55);
  --glass-border: rgba(255, 255, 255, 0.12);
  --glass-highlight: rgba(255, 255, 255, 0.12);
}

/* ---------- Base ---------- */
*, *::before, *::after { box-sizing: border-box; }

html {
  -webkit-text-size-adjust: 100%;
  font-size: 100%;                  /* respeita a preferência de texto do navegador */
}

body {
  margin: 0;
  font-family: var(--font);
  font-size: var(--text-body);
  line-height: 1.375rem;
  color: var(--label);
  background: var(--bg-grouped);
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

/* ---------- Estilos de texto ---------- */
.t-large-title { font-size: var(--text-large-title); line-height: 2.5625rem; font-weight: 400; letter-spacing: -0.02em; }
.t-title-1     { font-size: var(--text-title-1); line-height: 2.125rem; font-weight: 400; letter-spacing: -0.02em; }
.t-title-2     { font-size: var(--text-title-2); line-height: 1.75rem; font-weight: 400; letter-spacing: -0.015em; }
.t-title-3     { font-size: var(--text-title-3); line-height: 1.5625rem; font-weight: 400; letter-spacing: -0.01em; }
.t-headline    { font-size: var(--text-headline); line-height: 1.375rem; font-weight: 600; }
.t-body        { font-size: var(--text-body); line-height: 1.375rem; font-weight: 400; }
.t-callout     { font-size: var(--text-callout); line-height: 1.3125rem; font-weight: 400; }
.t-subhead     { font-size: var(--text-subhead); line-height: 1.25rem; font-weight: 400; }
.t-footnote    { font-size: var(--text-footnote); line-height: 1.125rem; font-weight: 400; }
.t-caption-1   { font-size: var(--text-caption-1); line-height: 1rem; font-weight: 400; letter-spacing: 0.01em; }
.t-caption-2   { font-size: var(--text-caption-2); line-height: 0.8125rem; font-weight: 400; letter-spacing: 0.02em; }
.t-secondary   { color: var(--label-2); }
.t-tertiary    { color: var(--label-3); }
.t-accent      { color: var(--accent-text); }

/* ---------- Liquid Glass (aproximação) ---------- */
.glass {
  background: var(--glass-bg);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  backdrop-filter: blur(24px) saturate(180%);
  border: 0.5px solid var(--glass-border);
  box-shadow: inset 0 1px 0 var(--glass-highlight), 0 1px 2px rgba(0, 0, 0, 0.06);
}
.glass--clear {
  background: rgba(255, 255, 255, 0.12);
  -webkit-backdrop-filter: blur(6px) saturate(150%);
  backdrop-filter: blur(6px) saturate(150%);
}

/* ---------- Layout ---------- */
.app {
  min-height: 100vh;
  min-height: 100dvh;
  padding-bottom: calc(env(safe-area-inset-bottom) + 96px); /* espaço para a tab bar */
}
.screen {
  padding: env(safe-area-inset-top) clamp(16px, 4vw, 20px) 0;
  max-width: 720px;
  margin: 0 auto;
}
.sidebar { display: none; }

/* Barra superior (toolbar) */
.toolbar {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  min-height: 52px;
  padding: var(--space-2) var(--space-4);
  border-radius: 0;
}

/* Tab bar inferior (telas estreitas) */
.tabbar {
  position: fixed;
  left: 50%;
  bottom: calc(env(safe-area-inset-bottom) + var(--space-2));
  transform: translateX(-50%);
  z-index: 20;
  display: flex;
  gap: var(--space-1);
  padding: var(--space-1);
  border-radius: 28px;
  width: min(92vw, 360px);
  justify-content: space-around;
}
.tab {
  flex: 1;
  min-height: 44px;
  min-width: 44px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  background: none;
  border: 0;
  border-radius: var(--radius-md);
  color: var(--label-2);
  font: 500 var(--text-caption-2) / 1 var(--font);
  cursor: pointer;
}
.tab[aria-current="page"] { color: var(--accent-text); }

/* Acima de 900px: sidebar à esquerda, tab bar some */
@media (min-width: 900px) {
  .tabbar { display: none; }
  .split { display: grid; grid-template-columns: 260px 1fr; min-height: 100vh; }
  .sidebar {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    padding: var(--space-4);
    position: sticky;
    top: 0;
    height: 100vh;
    border-radius: 0;
    border-right: 0.5px solid var(--separator);
  }
  .split .screen { max-width: none; }
  .app { padding-bottom: 0; }
}

.sidebar-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-height: 44px;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  background: none;
  border: 0;
  color: var(--label);
  font: 400 var(--text-body) / 1 var(--font);
  text-align: left;
  cursor: pointer;
}
.sidebar-item[aria-current="page"] { background: var(--fill-2); color: var(--accent-text); font-weight: 600; }

/* ---------- Botões ---------- */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-height: 44px;
  min-width: 44px;
  padding: 0 var(--space-5);
  border: 0;
  border-radius: var(--radius-md);
  font: 600 var(--text-headline) / 1 var(--font);
  cursor: pointer;
  transition: transform var(--dur-fast) ease-out, opacity var(--dur-fast) ease-out;
}
.btn:active { transform: scale(0.97); opacity: 0.85; }
.btn--prominent { background: var(--accent-fill); color: #ffffff; }
.btn--tinted { background: var(--fill-2); color: var(--accent-text); }
.btn--plain { background: none; color: var(--accent-text); font-weight: 400; padding: 0 var(--space-2); }
.btn--destructive { background: var(--red-fill); color: #ffffff; }
.btn--block { width: 100%; }

/* Foco visível para navegação por teclado */
:focus-visible {
  outline: 3px solid var(--accent);
  outline-offset: 2px;
}
/* :where() não pesa na especificidade: quem já tem raio próprio o mantém ao receber foco */
:where(:focus-visible) { border-radius: 6px; }

/* ---------- Controle segmentado ---------- */
.segmented {
  display: inline-flex;
  padding: 2px;
  border-radius: 9px;
  background: var(--segment-track);
  gap: 2px;
}
.segmented button {
  position: relative;
  min-height: 32px;
  min-width: 44px;
  padding: 0 var(--space-3);
  border: 0;
  border-radius: 7px;
  background: none;
  color: var(--label);
  font: 500 var(--text-subhead) / 1 var(--font);
  cursor: pointer;
}
/* Área de toque ampliada (hit region de 44 pt) sem alterar o visual */
.segmented button::before,
.switch::before {
  content: "";
  position: absolute;
  inset: -7px -4px;
}
.segmented button[aria-pressed="true"] {
  background: var(--segment-selected);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12), 0 3px 8px rgba(0, 0, 0, 0.06);
}

/* ---------- Switch (toggle) ---------- */
.switch {
  position: relative;
  width: 51px;
  height: 31px;
  min-width: 44px;
  border: 0;
  border-radius: var(--radius-pill);
  background: var(--switch-off);
  cursor: pointer;
  transition: background 0.25s ease-out;
  flex-shrink: 0;
}
.switch::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 27px;
  height: 27px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.15), 0 1px 1px rgba(0, 0, 0, 0.16);
  transition: transform 0.25s var(--ease-sheet);
}
.switch[aria-checked="true"] { background: var(--green); }
.switch[aria-checked="true"]::after { transform: translateX(20px); }

/* ---------- Listas agrupadas ---------- */
.list-section-header {
  padding: var(--space-2) var(--space-8) var(--space-2) var(--space-4);
  font-size: var(--text-footnote);
  color: var(--label-2);
  text-transform: uppercase;
  letter-spacing: -0.01em;
}
.list {
  margin: 0 0 var(--space-6);
  background: var(--bg-cell);
  border-radius: var(--radius-lg);
  overflow: hidden;
}
.list-row {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  min-height: 44px;
  padding: 11px var(--space-4);
  color: var(--label);
  background: none;
  border: 0;
  font: inherit;
  text-align: left;
  width: 100%;
}
button.list-row { cursor: pointer; }
/* A lista corta o que passa da borda, então o anel de foco fica por dentro da linha */
.list-row:focus-visible { outline-offset: -3px; }
.list-row:first-child:focus-visible { border-top-left-radius: var(--radius-lg); border-top-right-radius: var(--radius-lg); }
.list-row:last-child:focus-visible { border-bottom-left-radius: var(--radius-lg); border-bottom-right-radius: var(--radius-lg); }
.list-row + .list-row::before {
  content: "";
  position: absolute;
  top: 0;
  left: var(--space-4);
  right: 0;
  height: 0.5px;
  background: var(--separator);
}
.list-row .chevron { color: var(--label-3); font-size: 0.85em; }

/* ---------- Campo de texto ---------- */
.field {
  width: 100%;
  min-height: 44px;
  padding: 0 var(--space-4);
  border: 0;
  border-radius: var(--radius-md);
  background: var(--fill-2);
  color: var(--label);
  font: 400 var(--text-body) / 1.2 var(--font);
}
.field::placeholder { color: var(--placeholder); }
.field:focus { outline: 2px solid var(--accent); outline-offset: 0; }

/* ---------- Cartões e folhas ---------- */
.card {
  background: var(--bg-cell);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
}
.sheet {
  background: var(--bg-cell);
  border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  padding: var(--space-2) var(--space-4) var(--space-6);
}
.sheet-grabber {
  width: 36px;
  height: 5px;
  margin: 0 auto var(--space-3);
  border-radius: var(--radius-pill);
  background: var(--label-4);
}

/* ---------- Movimento ---------- */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

/* ---------- Materiais: reduzir transparência ---------- */
@media (prefers-reduced-transparency: reduce) {
  .glass, .glass--clear, .toolbar, .tabbar, .sidebar {
    background: var(--bg-elevated);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
}

/* ---------- Contraste aumentado ---------- */
@media (prefers-contrast: more) {
  :root:not([data-theme="dark"]) {
    --label-2: rgba(60, 60, 67, 0.8);
    --label-3: rgba(60, 60, 67, 0.7);
    --separator: rgba(60, 60, 67, 0.7);
  }
}
@media (prefers-contrast: more) and (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --label-2: rgba(235, 235, 245, 0.8);
    --label-3: rgba(235, 235, 245, 0.7);
    --separator: rgba(235, 235, 245, 0.5);
  }
}
@media (prefers-contrast: more) {
  :root[data-theme="dark"] {
    --label-2: rgba(235, 235, 245, 0.8);
    --label-3: rgba(235, 235, 245, 0.7);
    --separator: rgba(235, 235, 245, 0.5);
  }
}

/* ---------- Utilitários ---------- */
.visually-hidden {
  position: absolute !important;
  width: 1px; height: 1px;
  padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0, 0, 0, 0);
  white-space: nowrap; border: 0;
}

/* Complementos do exemplo */
.screen { padding-bottom: var(--space-6); }
.toolbar {
  margin: 0 calc(-1 * clamp(16px, 4vw, 20px)) var(--space-2);
  padding-left: clamp(16px, 4vw, 20px);
  padding-right: clamp(16px, 4vw, 20px);
  border-left: 0;
  border-right: 0;
}
.toolbar .spacer { flex: 1; }
.field-wrap { margin: var(--space-2) 0 var(--space-4); }
.segmented { display: flex; width: 100%; margin-bottom: var(--space-4); }
.segmented button { flex: 1; }
.card { margin-bottom: var(--space-6); }
.card .t-title-3 { margin: var(--space-1) 0 var(--space-2); }
.card .t-subhead { margin: 0 0 var(--space-4); }
.card-actions { display: flex; gap: var(--space-3); flex-wrap: wrap; }
.card-actions .btn { flex: 1; }
.tab svg { width: 24px; height: 24px; }
.sidebar-item svg { width: 20px; height: 20px; flex-shrink: 0; }
.list .list-row .chevron { font-size: 1.1em; }
.list-section-header { margin-top: var(--space-2); }
.title-row { display: flex; align-items: flex-end; justify-content: space-between; gap: var(--space-3); margin: var(--space-2) 0 0; }
</style>
</head>
<body>
<div class="app">
  <div class="split">

    <aside class="sidebar glass" aria-label="Navegação">
      <button class="sidebar-item" aria-current="page">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>
        Hoje
      </button>
      <button class="sidebar-item">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>
        Explorar
      </button>
      <button class="sidebar-item">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>
        Favoritos
      </button>
      <button class="sidebar-item">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>
        Ajustes
      </button>
    </aside>

    <main class="screen">
      <header class="toolbar glass">
        <span class="spacer"></span>
        <button class="btn btn--plain">Editar</button>
      </header>

      <div class="title-row">
        <h1 class="t-large-title">Hoje</h1>
      </div>

      <div class="field-wrap">
        <input class="field" type="search" placeholder="Pesquisar" aria-label="Pesquisar">
      </div>

      <div class="segmented" role="group" aria-label="Período">
        <button aria-pressed="true">Dia</button>
        <button aria-pressed="false">Semana</button>
        <button aria-pressed="false">Mês</button>
      </div>

      <section class="card">
        <p class="t-footnote t-secondary">Resumo de hoje</p>
        <h2 class="t-title-3">Você está a 2 km da meta</h2>
        <p class="t-subhead t-secondary">Faltam dois quilômetros para concluir o objetivo semanal.</p>
        <div class="card-actions">
          <button class="btn btn--prominent">Continuar</button>
          <button class="btn btn--tinted">Detalhes</button>
        </div>
      </section>

      <p class="list-section-header">Notificações</p>
      <div class="list">
        <div class="list-row">
          <span>Lembretes diários</span>
          <button class="switch" role="switch" aria-checked="true" aria-label="Lembretes diários"></button>
        </div>
        <div class="list-row">
          <span>Silenciar à noite</span>
          <button class="switch" role="switch" aria-checked="false" aria-label="Silenciar à noite"></button>
        </div>
      </div>

      <p class="list-section-header">Conta</p>
      <div class="list">
        <button class="list-row">
          <span>Privacidade</span><span class="chevron" aria-hidden="true">›</span>
        </button>
        <button class="list-row">
          <span>Armazenamento</span><span class="chevron" aria-hidden="true">›</span>
        </button>
      </div>
    </main>
  </div>

  <nav class="tabbar glass" aria-label="Seções">
    <button class="tab" aria-current="page">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>
      Hoje
    </button>
    <button class="tab">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>
      Explorar
    </button>
    <button class="tab">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>
      Favoritos
    </button>
    <button class="tab">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>
      Ajustes
    </button>
  </nav>
</div>

<script>
  // Segmentos: apenas um pressionado por grupo
  document.querySelectorAll('.segmented').forEach(group => {
    group.addEventListener('click', e => {
      const btn = e.target.closest('button');
      if (!btn) return;
      group.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    });
  });

  // Switches: alternam o estado
  document.querySelectorAll('[role="switch"]').forEach(sw => {
    sw.addEventListener('click', () => {
      sw.setAttribute('aria-checked', String(sw.getAttribute('aria-checked') !== 'true'));
    });
  });

  // Tab bar e sidebar: um item atual por grupo
  document.querySelectorAll('.tabbar, .sidebar').forEach(nav => {
    nav.addEventListener('click', e => {
      const item = e.target.closest('.tab, .sidebar-item');
      if (!item) return;
      nav.querySelectorAll('.tab, .sidebar-item').forEach(i => i.removeAttribute('aria-current'));
      item.setAttribute('aria-current', 'page');
    });
  });
</script>
</body>
</html>
```
