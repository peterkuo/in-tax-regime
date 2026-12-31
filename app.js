'use strict';

const el = id => document.getElementById(id);
const storageKey = 'in-tax-regime.language';
const stateKey = 'in-tax-regime.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  grossIncome: 1500000,
  salaried: true,
  ageGroup: 'under60',
  ded80C: 150000,
  ded80D: 25000,
  dedHRA: 120000,
  ded24b: 0
});

const { LAW_META, normalizeConfig, compareRegimes, checkReviewDue } = TaxCalc;

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatINR(amount) {
  const n = Math.round(Number(amount) || 0);
  const abs = Math.abs(n).toLocaleString('en-IN');
  return (n < 0 ? '−₹' : '₹') + abs;
}

function formatLakh(amount) {
  const n = Number(amount) || 0;
  if (n >= 10000000) return '₹' + (n / 10000000).toFixed(2) + ' Cr';
  return '₹' + (n / 100000).toFixed(2) + ' L';
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'in-tax-regime', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  const reviewBanner = el('lawReviewBanner');
  if (reviewBanner) {
    const notice = checkReviewDue();
    reviewBanner.hidden = !notice.due;
    if (notice.due) {
      reviewBanner.textContent = t.reviewDueNotice.replace('{date}', LAW_META.reviewDue);
    }
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderChart(result) {
  const svg = el('taxSvg');
  if (!svg) return;
  const W = 640;
  const H = 228;
  const pad = { top: 24, right: 20, bottom: 28, left: 60 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const { minG, maxG, points } = result.curve;
  const maxTax = Math.max(100000, ...points.map(p => Math.max(p.newTax, p.oldTax)));
  const yCeiling = Math.ceil(maxTax / 100000) * 100000;

  const xOf = g => pad.left + ((Math.min(maxG, Math.max(minG, g)) - minG) / (maxG - minG)) * plotW;
  const yOf = t => pad.top + (1 - Math.min(yCeiling, Math.max(0, t)) / yCeiling) * plotH;

  const nodes = [];

  // Horizontal gridlines
  const ySteps = 4;
  for (let i = 0; i <= ySteps; i++) {
    const val = (yCeiling * i) / ySteps;
    const y = yOf(val);
    nodes.push(svgEl('line', {
      x1: pad.left, y1: y, x2: W - pad.right, y2: y,
      stroke: '#e2e0d5', 'stroke-width': 1
    }));
    nodes.push(svgEl('text', {
      x: pad.left - 8, y: y + 4,
      'text-anchor': 'end', fill: '#5b665e', 'font-size': 11
    }, val === 0 ? '₹0' : '₹' + (val / 100000).toFixed(1).replace(/\.0$/, '') + 'L'));
  }

  // X-axis ticks
  const xTicks = 4;
  for (let i = 0; i <= xTicks; i++) {
    const g = minG + ((maxG - minG) * i) / xTicks;
    const x = xOf(g);
    nodes.push(svgEl('text', {
      x, y: H - 8, 'text-anchor': 'middle', fill: '#5b665e', 'font-size': 11
    }, '₹' + (g / 100000).toFixed(0) + 'L'));
  }

  // 87A tax-free cliff marker (₹12.75L salaried or ₹12L non-salaried)
  const cliffGross = state.salaried ? 1275000 : 1200000;
  if (cliffGross >= minG && cliffGross <= maxG) {
    const cx = xOf(cliffGross);
    nodes.push(svgEl('line', {
      x1: cx, y1: pad.top, x2: cx, y2: H - pad.bottom,
      stroke: '#2f5746', 'stroke-width': 1, 'stroke-dasharray': '3 3', 'stroke-opacity': 0.5
    }));
    nodes.push(svgEl('text', {
      x: cx, y: 14, 'text-anchor': 'middle', fill: '#2f5746', 'font-size': 10.5, 'font-weight': 600
    }, state.salaried ? '87A ≤₹12.75L' : '87A ≤₹12L'));
  }

  // Old & New tax polylines
  const oldPts = points.map(p => `${xOf(p.gross).toFixed(1)},${yOf(p.oldTax).toFixed(1)}`).join(' ');
  const newPts = points.map(p => `${xOf(p.gross).toFixed(1)},${yOf(p.newTax).toFixed(1)}`).join(' ');
  nodes.push(svgEl('polyline', {
    fill: 'none', stroke: '#9a5b13', 'stroke-width': 2.2, 'stroke-linejoin': 'round', points: oldPts
  }));
  nodes.push(svgEl('polyline', {
    fill: 'none', stroke: '#2f5746', 'stroke-width': 2.6, 'stroke-linejoin': 'round', points: newPts
  }));

  // Current gross vertical cursor + dots
  if (state.grossIncome >= minG && state.grossIncome <= maxG) {
    const gx = xOf(state.grossIncome);
    nodes.push(svgEl('line', {
      x1: gx, y1: pad.top, x2: gx, y2: H - pad.bottom,
      stroke: '#252f28', 'stroke-width': 1.2, 'stroke-dasharray': '4 3', 'stroke-opacity': 0.55
    }));
    nodes.push(svgEl('circle', {
      cx: gx, cy: yOf(result.oldRegime.totalTax), r: 5,
      fill: '#9a5b13', stroke: '#fffef9', 'stroke-width': 1.8
    }));
    nodes.push(svgEl('circle', {
      cx: gx, cy: yOf(result.newRegime.totalTax), r: 5.5,
      fill: '#2f5746', stroke: '#fffef9', 'stroke-width': 1.8
    }));
  }

  svg.replaceChildren(...nodes);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const result = compareRegimes(state);
  state = result.config;

  const pill = el('verdictPill');
  pill.dataset.winner = result.winner;
  pill.textContent = result.winner === 'new' ? t.winnerNew : result.winner === 'old' ? t.winnerOld : t.winnerTie;

  if (result.winner === 'tie') {
    el('savingsMain').textContent = t.winnerTie;
    el('savingsSub').textContent = t.tieNote;
  } else {
    el('savingsMain').textContent = t.savingsAnnual.replace('{amt}', formatINR(result.savings));
    el('savingsSub').textContent = t.savingsMonthly.replace('{amt}', formatINR(result.monthlySavings));
  }

  el('newCard').dataset.active = String(result.winner === 'new');
  el('oldCard').dataset.active = String(result.winner === 'old');
  el('newBadge').hidden = result.winner !== 'new';
  el('oldBadge').hidden = result.winner !== 'old';

  const n = result.newRegime;
  const o = result.oldRegime;

  el('newTaxVal').textContent = formatINR(n.totalTax);
  el('newTaxableVal').textContent = formatINR(n.taxableIncome);
  el('newDedVal').textContent = formatINR(n.totalDeductions);
  el('newEffVal').textContent = n.effectiveRate.toFixed(1) + '%';
  el('newNetMoVal').textContent = formatINR(n.monthlyNet);

  el('oldTaxVal').textContent = formatINR(o.totalTax);
  el('oldTaxableVal').textContent = formatINR(o.taxableIncome);
  el('oldDedVal').textContent = formatINR(o.totalDeductions);
  el('oldEffVal').textContent = o.effectiveRate.toFixed(1) + '%';
  el('oldNetMoVal').textContent = formatINR(o.monthlyNet);

  const newNote = el('newRebateNote');
  if (n.rebate87A > 0) {
    newNote.hidden = false;
    newNote.textContent = t.rebateNote.replace('{amt}', formatINR(n.rebate87A));
  } else if (n.marginalRelief > 0) {
    newNote.hidden = false;
    newNote.textContent = t.marginalNote.replace('{amt}', formatINR(n.marginalRelief));
  } else {
    newNote.hidden = true;
  }

  const oldNote = el('oldRebateNote');
  if (o.rebate87A > 0) {
    oldNote.hidden = false;
    oldNote.textContent = t.rebateNote.replace('{amt}', formatINR(o.rebate87A));
  } else {
    oldNote.hidden = true;
  }

  const bk = el('breakevenNote');
  if (n.totalTax === 0 && o.totalTax === 0 && result.breakevenExtra === 0) {
    bk.textContent = t.breakevenZero;
  } else if (result.breakevenExtra === null) {
    bk.textContent = t.breakevenImpossible;
  } else if (result.deductionGap > 0) {
    bk.textContent = t.breakevenNeed
      .replace('{need}', formatINR(result.breakevenExtra))
      .replace('{gap}', formatINR(result.deductionGap));
  } else {
    bk.textContent = t.breakevenMet
      .replace('{current}', formatINR(result.currentExtra))
      .replace('{need}', formatINR(result.breakevenExtra))
      .replace('{surplus}', formatINR(Math.abs(result.deductionGap)));
  }

  // Table breakdown
  el('tblNewGross').textContent = formatINR(n.grossIncome);
  el('tblOldGross').textContent = formatINR(o.grossIncome);
  el('tblNewStd').textContent = formatINR(n.stdDeduction);
  el('tblOldStd').textContent = formatINR(o.stdDeduction);
  el('tblNewExtra').textContent = formatINR(n.extraDeductions);
  el('tblOldExtra').textContent = formatINR(o.extraDeductions);
  el('tblNewTaxable').textContent = formatINR(n.taxableIncome);
  el('tblOldTaxable').textContent = formatINR(o.taxableIncome);
  el('tblNewSlab').textContent = formatINR(n.slabTax);
  el('tblOldSlab').textContent = formatINR(o.slabTax);
  el('tblNewRebate').textContent = formatINR(-(n.rebate87A + n.marginalRelief));
  el('tblOldRebate').textContent = formatINR(-o.rebate87A);
  el('tblNewSurcharge').textContent = formatINR(n.surcharge);
  el('tblOldSurcharge').textContent = formatINR(o.surcharge);
  el('tblNewCess').textContent = formatINR(n.cess);
  el('tblOldCess').textContent = formatINR(o.cess);
  el('tblNewTotal').textContent = formatINR(n.totalTax);
  el('tblOldTotal').textContent = formatINR(o.totalTax);
  el('tblNewNet').textContent = formatINR(n.netIncome);
  el('tblOldNet').textContent = formatINR(o.netIncome);

  // Sync pressed states
  for (const btn of document.querySelectorAll('[data-gross]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.gross) === state.grossIncome));
  }
  for (const btn of document.querySelectorAll('[data-salaried]')) {
    btn.setAttribute('aria-pressed', String((btn.dataset.salaried === 'true') === state.salaried));
  }
  for (const btn of document.querySelectorAll('[data-age]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.age === state.ageGroup));
  }

  // Sync inputs
  el('grossLakh').textContent = formatLakh(state.grossIncome);
  if (document.activeElement !== el('gross')) el('gross').value = String(state.grossIncome);
  syncAmountRange(el('grossRange'), state.grossIncome, 300000, 6000000, 25000);
  if (document.activeElement !== el('ded80C')) el('ded80C').value = String(state.ded80C);
  if (document.activeElement !== el('ded80D')) el('ded80D').value = String(state.ded80D);
  if (document.activeElement !== el('dedHRA')) el('dedHRA').value = String(state.dedHRA);
  if (document.activeElement !== el('ded24b')) el('ded24b').value = String(state.ded24b);

  renderChart(result);
}

function updateState(patch) {
  state = normalizeConfig({ ...state, ...patch });
  saveState();
  render();
}

for (const btn of document.querySelectorAll('[data-gross]')) {
  btn.onclick = () => updateState({ grossIncome: Number(btn.dataset.gross) });
}
for (const btn of document.querySelectorAll('[data-salaried]')) {
  btn.onclick = () => updateState({ salaried: btn.dataset.salaried === 'true' });
}
for (const btn of document.querySelectorAll('[data-age]')) {
  btn.onclick = () => updateState({ ageGroup: btn.dataset.age });
}

el('grossDown').onclick = () => updateState({ grossIncome: Math.max(0, state.grossIncome - 50000) });
el('grossUp').onclick = () => updateState({ grossIncome: state.grossIncome + 50000 });
el('gross').oninput = () => {
  const v = Number(el('gross').value);
  if (Number.isFinite(v) && v >= 0) updateState({ grossIncome: v });
};
el('gross').onblur = () => { el('gross').value = String(state.grossIncome); };
el('grossRange').oninput = () => updateState({ grossIncome: Number(el('grossRange').value) });

function wireStepper(inputId, downId, upId, key, step) {
  const input = el(inputId);
  el(downId).onclick = () => updateState({ [key]: Math.max(0, state[key] - step) });
  el(upId).onclick = () => updateState({ [key]: state[key] + step });
  input.oninput = () => {
    const v = Number(input.value);
    if (Number.isFinite(v) && v >= 0) updateState({ [key]: v });
  };
  input.onblur = () => { input.value = String(state[key]); };
}

wireStepper('ded80C', 'ded80CDown', 'ded80CUp', 'ded80C', 25000);
wireStepper('ded80D', 'ded80DDown', 'ded80DUp', 'ded80D', 5000);
wireStepper('dedHRA', 'dedHRADown', 'dedHRAUp', 'dedHRA', 20000);
wireStepper('ded24b', 'ded24bDown', 'ded24bUp', 'ded24b', 25000);

el('share').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  const res = compareRegimes(state);
  const verdict = res.winner === 'tie'
    ? t.winnerTie
    : (res.winner === 'new' ? t.winnerNew : t.winnerOld) + ' (' + t.savingsAnnual.replace('{amt}', formatINR(res.savings)) + ')';
  const text = t.summaryTemplate
    .replace('{profile}', state.salaried ? t.profileSalaried : t.profileOther)
    .replace('{gross}', formatINR(state.grossIncome))
    .replace('{ded}', formatINR(res.currentExtra))
    .replace('{newTax}', formatINR(res.newRegime.totalTax))
    .replace('{newNet}', formatINR(res.newRegime.netIncome))
    .replace('{oldTax}', formatINR(res.oldRegime.totalTax))
    .replace('{oldNet}', formatINR(res.oldRegime.netIncome))
    .replace('{verdict}', verdict);

  if (navigator.share) {
    try {
      await navigator.share({ title: t.appTitle, text });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') {
        showToast(t.shareCancelled);
        return;
      }
    }
  }
  try {
    if ((navigator.clipboard?.writeText || typeof document.execCommand === 'function')) {
      await copyWithSelection(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

// Anchor the original step at the accepted amount. Keep the window while
// dragging so the opposite arrow can return to the starting amount.
function syncAmountRange(range, value, low, high, step) {
  const ticks = n => Math.floor(n / step + 1e-8);
  const offset = (value - Number(range.min)) / step;
  if (Number(range.step) !== step || value < Number(range.min) ||
      value > Number(range.max) || Math.abs(offset - Math.round(offset)) > 1e-8) {
    range.step = String(step);
    range.min = String(+(value - Math.max(0, ticks(value - low)) * step).toFixed(8));
    range.max = String(+(value + Math.max(0, ticks(high - value)) * step).toFixed(8));
  }
  range.value = String(value);
}

async function copyWithSelection(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch { /* Try the selected text below. */ }
  const field = document.createElement('textarea');
  const focus = document.activeElement;
  field.value = text;
  field.readOnly = true;
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
  try {
    (document.querySelector('dialog:modal') || document.body).append(field);
    field.focus({ preventScroll: true });
    field.select();
    if (!document.execCommand('copy')) throw new Error('Copy unavailable');
  } finally {
    field.remove();
    focus?.focus({ preventScroll: true });
  }
}

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
