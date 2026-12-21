// keypad.js — the two locks you operate by hand: the desk's three dials and the door keypad.

const DIAL_DOTS = ['#c0392b', '#d9a441', '#2e8b8b'];
const DIAL_NAMES = ['red', 'gold', 'teal'];

export function buildDials(el, state, onTurn) {
  el.innerHTML = '';
  state.dials.forEach((value, i) => {
    const wrap = document.createElement('div');
    wrap.className = 'dial';
    wrap.innerHTML = `
      <div class="wheel" role="button" aria-label="${DIAL_NAMES[i]} dial">${value}</div>
      <div class="dot" style="background:${DIAL_DOTS[i]}"></div>
      <div class="cap">${DIAL_NAMES[i]}</div>`;
    wrap.querySelector('.wheel').addEventListener('click', () => {
      state.dials[i] = (state.dials[i] + 1) % 10;
      wrap.querySelector('.wheel').textContent = String(state.dials[i]);
      onTurn(i);
    });
    el.appendChild(wrap);
  });
}

export function buildKeypad(el, displayEl, state, onKey) {
  el.innerHTML = '';
  const paint = () => {
    displayEl.textContent = (state.keypad + '····').slice(0, 4);
  };
  for (const k of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫']) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = k;
    b.addEventListener('click', () => {
      if (k === 'C') state.keypad = '';
      else if (k === '⌫') state.keypad = state.keypad.slice(0, -1);
      else if (state.keypad.length < 4) state.keypad += k;
      paint();
      onKey(k);
    });
    el.appendChild(b);
  }
  paint();
  return paint;
}
