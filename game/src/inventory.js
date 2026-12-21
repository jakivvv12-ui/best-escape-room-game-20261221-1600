// inventory.js — the "Found" bar: what you have picked up, and what each thing is for.

export const ITEMS = [
  { id: 'hasKey', icon: '🗝️', name: 'Brass key', text: 'A small brass key. It fits a small brass keyhole.' },
  { id: 'hasCoin', icon: '🪙', name: 'Coin', text: 'A heavy coin, its edge milled like a screwdriver.' },
  { id: 'hasCrank', icon: '⚙️', name: 'Iron crank', text: 'An iron crank. It belongs to something that turns.' },
  { id: 'hasNote', icon: '✉️', name: 'Note', text: '“The globe remembers the way home.” — read the meridian from the north.' },
];

export function renderInventory(el, state, onInspect) {
  el.querySelectorAll('.slot').forEach((n) => n.remove());
  for (const item of ITEMS) {
    const slot = document.createElement('div');
    slot.className = 'slot' + (state[item.id] ? ' filled' : '');
    if (state[item.id]) {
      slot.innerHTML = `<span class="icon">${item.icon}</span><span class="name">${item.name}</span>`;
      slot.title = item.name;
      slot.addEventListener('click', () => onInspect(item));
    }
    el.appendChild(slot);
  }
}

export function renderObjectives(el, objectives) {
  el.innerHTML = objectives
    .map((o) => `<div class="${o.done ? 'done' : ''}">${o.done ? '✓' : '·'} ${o.text}</div>`)
    .join('');
}
