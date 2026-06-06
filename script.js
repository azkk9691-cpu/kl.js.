// script.js — DOM controller; imports logic from module.js

import { CalcEngine } from './module.js';

// ── DOM refs ──────────────────────────────────────────────────────────────

const displayEl    = document.getElementById('display');
const expressionEl = document.getElementById('expression');

// ── Render ────────────────────────────────────────────────────────────────

const render = () => {
  const val  = CalcEngine.getDisplay();
  const expr = CalcEngine.getExpression();
  const err  = CalcEngine.isError();

  // Update expression line
  expressionEl.textContent = expr;

  // Update main display
  displayEl.textContent = val;
  displayEl.className = 'display';

  if (err) {
    displayEl.classList.add('error');
    return;
  }

  // Shrink font for long numbers
  if (val.length > 12) displayEl.classList.add('tiny');
  else if (val.length > 9) displayEl.classList.add('shrink');
};

// ── Ripple effect ─────────────────────────────────────────────────────────

const spawnRipple = (btn, e) => {
  const rect   = btn.getBoundingClientRect();
  const size   = Math.max(rect.width, rect.height);
  const x      = (e.clientX || rect.left + rect.width  / 2) - rect.left - size / 2;
  const y      = (e.clientY || rect.top  + rect.height / 2) - rect.top  - size / 2;
  const ripple = document.createElement('span');
  ripple.className = 'ripple';
  Object.assign(ripple.style, {
    width: size + 'px',
    height: size + 'px',
    left: x + 'px',
    top: y + 'px',
  });
  btn.appendChild(ripple);
  ripple.addEventListener('animationend', () => ripple.remove());
};

// ── Button click handler ──────────────────────────────────────────────────

const handleButton = (btn, e) => {
  const action = btn.dataset.action;
  const value  = btn.dataset.value;

  spawnRipple(btn, e);

  switch (action) {
    case 'digit':    CalcEngine.inputDigit(value);    break;
    case 'decimal':  CalcEngine.inputDecimal();       break;
    case 'operator': CalcEngine.inputOperator(value); break;
    case 'equals':   CalcEngine.equals();             break;
    case 'clear':    CalcEngine.clear();              break;
    case 'sign':     CalcEngine.toggleSign();         break;
    case 'percent':  CalcEngine.percentage();         break;
  }

  render();
};

// ── Keyboard support ──────────────────────────────────────────────────────

const KEY_MAP = {
  '0':'digit-0','1':'digit-1','2':'digit-2','3':'digit-3','4':'digit-4',
  '5':'digit-5','6':'digit-6','7':'digit-7','8':'digit-8','9':'digit-9',
  '.':'decimal',
  '+':'operator-+', '-':'operator--', '*':'operator-×', '/':'operator-÷',
  'Enter':'equals', '=':'equals',
  'Backspace':'clear', 'Escape':'clear', 'Delete':'clear',
  '%':'percent',
};

document.addEventListener('keydown', (e) => {
  const id = KEY_MAP[e.key];
  if (!id) return;
  e.preventDefault();

  // Flash matching button
  const [action, value] = id.split('-');
  let selector;
  if (action === 'digit')    selector = `[data-action="digit"][data-value="${value}"]`;
  else if (action === 'operator') selector = `[data-action="operator"][data-value="${value}"]`;
  else selector = `[data-action="${id}"]`;

  const btn = document.querySelector(selector) ||
              document.querySelector(`[data-action="${action}"]`);
  if (btn) {
    btn.classList.add('flash');
    btn.addEventListener('animationend', () => btn.classList.remove('flash'), { once: true });
    handleButton(btn, {});
  } else {
    // Trigger logic directly for unmapped buttons
    switch (action) {
      case 'digit':    CalcEngine.inputDigit(value);      break;
      case 'operator': CalcEngine.inputOperator(value);   break;
      case 'equals':   CalcEngine.equals();               break;
      case 'clear':    CalcEngine.clear();                break;
      case 'decimal':  CalcEngine.inputDecimal();         break;
      case 'percent':  CalcEngine.percentage();           break;
    }
    render();
  }
});

// ── Event delegation on button grid ──────────────────────────────────────

document.querySelector('.buttons').addEventListener('click', (e) => {
  const btn = e.target.closest('.btn');
  if (btn) handleButton(btn, e);
});

// ── Initial render ────────────────────────────────────────────────────────

render();