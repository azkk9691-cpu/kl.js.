// module.js — Calculator core logic (pure functions, no DOM)

export const CalcEngine = (() => {
  // State
  let state = {
    current: '0',
    previous: '',
    operator: null,
    waitingForOperand: false,
    expression: '',
    hasError: false,
  };

  // ── Helpers ──────────────────────────────────────────────────────────────

  const clamp = (str, max = 15) =>
    str.length > max ? str.slice(0, max) : str;

  const fmt = (num) => {
    if (!isFinite(num)) return 'Error';
    // Avoid scientific notation for reasonable numbers
    if (Math.abs(num) > 1e12 || (Math.abs(num) < 1e-6 && num !== 0)) {
      return num.toExponential(4);
    }
    // Strip floating-point noise
    const rounded = parseFloat(num.toPrecision(12));
    return String(rounded);
  };

  const calculate = (a, op, b) => {
    a = parseFloat(a);
    b = parseFloat(b);
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '×': return a * b;
      case '÷': return b === 0 ? NaN : a / b;
      default:  return b;
    }
  };

  // ── Actions ───────────────────────────────────────────────────────────────

  const inputDigit = (digit) => {
    if (state.hasError) return;

    if (state.waitingForOperand) {
      state.current = String(digit);
      state.waitingForOperand = false;
    } else {
      state.current =
        state.current === '0'
          ? String(digit)
          : clamp(state.current + digit);
    }
  };

  const inputDecimal = () => {
    if (state.hasError) return;

    if (state.waitingForOperand) {
      state.current = '0.';
      state.waitingForOperand = false;
      return;
    }
    if (!state.current.includes('.')) {
      state.current = clamp(state.current + '.');
    }
  };

  const inputOperator = (op) => {
    if (state.hasError) return;

    const val = parseFloat(state.current);

    if (state.operator && !state.waitingForOperand) {
      const result = calculate(state.previous, state.operator, val);
      if (!isFinite(result)) {
        state.hasError = true;
        state.current = 'Error';
        state.expression = 'Division by zero';
        state.operator = null;
        state.previous = '';
        return;
      }
      state.previous = fmt(result);
      state.current  = fmt(result);
    } else {
      state.previous = String(val);
    }

    state.expression = `${state.previous} ${op}`;
    state.operator = op;
    state.waitingForOperand = true;
  };

  const equals = () => {
    if (state.hasError || !state.operator) return;

    const val = parseFloat(state.current);
    const result = calculate(state.previous, state.operator, val);

    state.expression = `${state.previous} ${state.operator} ${state.current} =`;

    if (!isFinite(result)) {
      state.hasError = true;
      state.current = 'Error';
    } else {
      state.current = fmt(result);
    }

    state.previous = '';
    state.operator = null;
    state.waitingForOperand = true;
  };

  const toggleSign = () => {
    if (state.hasError) return;
    const val = parseFloat(state.current);
    if (val !== 0) {
      state.current = fmt(-val);
    }
  };

  const percentage = () => {
    if (state.hasError) return;
    const val = parseFloat(state.current);
    state.current = fmt(val / 100);
  };

  const clear = () => {
    state = {
      current: '0',
      previous: '',
      operator: null,
      waitingForOperand: false,
      expression: '',
      hasError: false,
    };
  };

  // ── Selectors ─────────────────────────────────────────────────────────────

  const getDisplay    = () => state.current;
  const getExpression = () => state.expression;
  const isError       = () => state.hasError;
  const getState      = () => ({ ...state });

  return {
    inputDigit,
    inputDecimal,
    inputOperator,
    equals,
    toggleSign,
    percentage,
    clear,
    getDisplay,
    getExpression,
    isError,
    getState,
  };
})();