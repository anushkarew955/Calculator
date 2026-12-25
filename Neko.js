const displayEl = document.getElementById("display");
const shellEl = document.querySelector(".calc-shell");
const opButtons = shellEl.querySelectorAll("[data-operator]");

let current = "0";
let previous = null;
let operator = null;
let lastOperand = null;
let resetNext = false;

function formatResult(num) {
  if (!Number.isFinite(num)) return "Error";
  return String(Number(num.toPrecision(12)));
}

function syncOperatorHighlight() {
  opButtons.forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.operator === operator && resetNext);
    btn.setAttribute(
      "aria-pressed",
      String(btn.dataset.operator === operator && resetNext)
    );
  });
}

function render() {
  displayEl.textContent = current;
  syncOperatorHighlight();
}

function inputDigit(digit) {
  if (current === "Error" || resetNext) {
    current = digit;
    resetNext = false;
    return;
  }
  current = current === "0" ? digit : current + digit;
}

function inputDecimal() {
  if (current === "Error" || resetNext) {
    current = "0.";
    resetNext = false;
    return;
  }
  if (!current.includes(".")) current += ".";
}

function clearAll() {
  current = "0";
  previous = null;
  operator = null;
  lastOperand = null;
  resetNext = false;
}

function backspace() {
  if (current === "Error" || resetNext) {
    clearAll();
    return;
  }
  current = current.length > 1 ? current.slice(0, -1) : "0";
}

function toggleSign() {
  if (current === "0" || current === "Error") return;
  current = current.startsWith("-") ? current.slice(1) : "-" + current;
}

function percent() {
  if (current === "Error") return;
  const val = parseFloat(current) / 100;
  current = formatResult(val);
}

function calculate(a, b, op) {
  const x = parseFloat(a);
  const y = parseFloat(b);
  if (op === "+") return x + y;
  if (op === "-") return x - y;
  if (op === "*") return x * y;
  if (op === "/") return y === 0 ? NaN : x / y;
  return y;
}

function setOperator(nextOp) {
  if (current === "Error") return;

  if (operator && !resetNext && previous !== null) {
    const res = calculate(previous, current, operator);
    current = formatResult(res);
    previous = current === "Error" ? null : current;
  } else if (current !== "Error") {
    previous = current;
  }

  operator = nextOp;
  lastOperand = null;
  resetNext = true;
}

function evaluate() {
  if (current === "Error") return;

  if (operator && previous !== null) {
    const operand = resetNext && lastOperand !== null ? lastOperand : current;
    if (!resetNext) lastOperand = current;

    const res = calculate(previous, operand, operator);
    current = formatResult(res);
    previous = current === "Error" ? null : current;
    resetNext = true;
  }
}

shellEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  if (btn.dataset.digit) inputDigit(btn.dataset.digit);
  else if (btn.dataset.operator) setOperator(btn.dataset.operator);
  else {
    switch (btn.dataset.action) {
      case "clear": clearAll(); break;
      case "backspace": backspace(); break;
      case "sign": toggleSign(); break;
      case "percent": percent(); break;
      case "decimal": inputDecimal(); break;
      case "equals": evaluate(); break;
    }
  }
  render();
});

render();

