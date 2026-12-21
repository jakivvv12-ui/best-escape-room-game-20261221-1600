// main.js — boot, input, modals, and the render loop for The Cartographer's Study.

import { drawRoom, drawZoom, SPOTS, W, H } from './room.js';
import {
  freshState, interact, tryDrawer, unscrewPlate, turnCrank, tryKeypad,
  objectivesOf, hintFor,
} from './puzzles.js';
import { renderInventory, renderObjectives } from './inventory.js';
import { buildDials, buildKeypad } from './keypad.js';
import { sfx } from './audio.js';
import { applyShot, autoplay } from './shots.js';

const canvas = document.getElementById('room');
const ctx = canvas.getContext('2d');
const msgEl = document.getElementById('message');
const timerEl = document.getElementById('timer');
const invEl = document.getElementById('inventory');
const objEl = document.getElementById('objectives');
const zoomEl = document.getElementById('zoom');
const zoomTitle = document.getElementById('zoom-title');
const zoomText = document.getElementById('zoom-text');
const zoomCanvas = document.getElementById('zoom-canvas');
const zoomActions = document.getElementById('zoom-actions');

let state = freshState();
let hover = null;
let msgTimer = null;
let hintStep = 0;

function say(text) {
  msgEl.textContent = text;
  msgEl.classList.add('show');
  clearTimeout(msgTimer);
  msgTimer = setTimeout(() => msgEl.classList.remove('show'), 5200);
}

function refresh() {
  renderInventory(invEl, state, (item) => { say(item.text); sfx.click(); });
  renderObjectives(objEl, objectivesOf(state));
}

function openModal(id) {
  document.getElementById(id).classList.add('open');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

function anyModalOpen() {
  return document.querySelector('.modal.open') !== null;
}

const ZOOM_COPY = {
  prints: ['Three Framed Prints', 'A ship, a lighthouse, a house — each hiding a number, each frame wearing a coloured dot.'],
  cabinet: ['The Glass Cabinet', 'Behind the glass: an iron crank. The lock is small, and brass.'],
  globe: ['The Globe', 'A brass meridian ring, a marker at the north, and a screwed plate at the base.'],
  clock: ['The Wall Clock', 'It stopped long ago.'],
  window: ['The Window', 'Moonlight, and bars.'],
};

function openZoom(kind) {
  const [title, text] = ZOOM_COPY[kind];
  zoomTitle.textContent = title;
  zoomText.textContent = text;
  drawZoom(zoomCanvas.getContext('2d'), kind, state);
  zoomActions.innerHTML = '';
  const addBtn = (label, fn, disabled = false) => {
    const b = document.createElement('button');
    b.className = 'act';
    b.type = 'button';
    b.textContent = label;
    b.disabled = disabled;
    b.addEventListener('click', fn);
    zoomActions.appendChild(b);
    return b;
  };
  if (kind === 'globe') {
    if (!state.plateOff) {
      addBtn(state.hasCoin ? 'Unscrew the plate with the coin' : 'Unscrew the plate', () => {
        const r = unscrewPlate(state);
        sfx[r.sound]();
        say(r.say);
        refresh();
        if (r.ok) openZoom('globe');
      });
    } else {
      addBtn(state.hasCrank ? 'Turn the crank' : 'Turn the crank (you need one)', () => {
        const r = turnCrank(state);
        sfx[r.sound]();
        say(r.say);
        refresh();
        openZoom('globe');
      }, !state.hasCrank);
    }
  }
  if (kind === 'cabinet' && state.cabinetOpen && !state.hasCrank) {
    addBtn('Take the crank', () => {
      const r = interact(state, 'cabinet');
      sfx[r.sound]();
      say(r.say);
      refresh();
      openZoom('cabinet');
    });
  }
  addBtn('Step back', () => closeModal('zoom'));
  openModal('zoom');
}

function showWin() {
  const secs = Math.floor((Date.now() - state.startedAt) / 1000);
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  document.getElementById('win-text').textContent =
    `The keypad accepted the meridian's digits and the door swung wide. You escaped the cartographer's study in ${mm}:${ss}, with ${state.hintsUsed} hint${state.hintsUsed === 1 ? '' : 's'}.`;
  openModal('win');
}

function applyResult(r) {
  if (!r) return;
  if (r.sound) sfx[r.sound]();
  if (r.say) say(r.say);
  if (r.zoom) openZoom(r.zoom);
  if (r.modal) openModal(r.modal);
  refresh();
}

function clickSpot(name) {
  if (state.won && name !== 'door') return;
  applyResult(interact(state, name));
}

function spotAt(mx, my) {
  for (const [name, s] of Object.entries(SPOTS)) {
    if (mx >= s.x && mx <= s.x + s.w && my >= s.y && my <= s.y + s.h) return name;
  }
  return null;
}

function toCanvas(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * W,
    y: ((e.clientY - r.top) / r.height) * H,
  };
}

canvas.addEventListener('mousemove', (e) => {
  if (anyModalOpen()) { hover = null; return; }
  const p = toCanvas(e);
  hover = spotAt(p.x, p.y);
  canvas.style.cursor = hover ? 'pointer' : 'default';
});

canvas.addEventListener('click', (e) => {
  if (anyModalOpen()) return;
  const p = toCanvas(e);
  const spot = spotAt(p.x, p.y);
  if (spot) clickSpot(spot);
});

document.querySelectorAll('[data-close]').forEach((b) => {
  b.addEventListener('click', () => { closeModal(b.dataset.close); sfx.click(); });
});

document.getElementById('dial-try').addEventListener('click', () => {
  const r = tryDrawer(state);
  sfx[r.sound]();
  say(r.say);
  if (r.ok) closeModal('dialmodal');
  refresh();
});

const paintKeys = buildKeypad(document.getElementById('keys'), document.getElementById('keydisplay'), state, () => sfx.key());

document.getElementById('key-enter').addEventListener('click', () => {
  const r = tryKeypad(state);
  sfx[r.sound]();
  say(r.say);
  paintKeys();
  if (r.ok) {
    closeModal('keypadmodal');
    showWin();
  }
  refresh();
});

document.getElementById('hintbtn').addEventListener('click', () => {
  const hints = hintFor(state);
  state.hintsUsed++;
  say(hints[Math.min(hintStep, hints.length - 1)]);
  hintStep++;
  sfx.click();
});

document.getElementById('again').addEventListener('click', () => {
  state = freshState();
  hintStep = 0;
  closeModal('win');
  buildDials(document.getElementById('dials'), state, () => sfx.dial());
  paintKeys();
  refresh();
  say('The door clicks shut behind you. Again, then.');
});

buildDials(document.getElementById('dials'), state, () => sfx.dial());
refresh();

// A gentle nudge only once the room has stalled.
setInterval(() => {
  if (!state.won && Date.now() - state.lastProgressAt > 75000 && !anyModalOpen()) {
    say('Stuck? The Hint button knows the way — it costs nothing but pride.');
    state.lastProgressAt = Date.now();
  }
}, 5000);

function frame(t) {
  drawRoom(ctx, state, anyModalOpen() ? null : hover, t);
  const secs = Math.floor((Date.now() - state.startedAt) / 1000);
  timerEl.textContent = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

const params = new URLSearchParams(location.search);
const ui = { say, openZoom, showWin };
if (params.has('shot')) {
  applyShot(state, Number(params.get('shot')), ui);
  buildDials(document.getElementById('dials'), state, () => sfx.dial());
  refresh();
} else {
  say('The study door clicked shut behind you. Three locks between you and the dawn.');
}
if (params.has('autoplay')) {
  autoplay(state, {
    clickSpot,
    closeZoom: () => closeModal('zoom'),
    setDials: (d) => { state.dials = [...d]; buildDials(document.getElementById('dials'), state, () => sfx.dial()); },
    tryDrawer: () => document.getElementById('dial-try').click(),
    unscrew: () => { const r = unscrewPlate(state); if (r.ok) openZoom('globe'); refresh(); },
    crank: () => { turnCrank(state); openZoom('globe'); refresh(); },
    enterCode: (code) => { state.keypad = code; paintKeys(); },
    tryKeypad: () => document.getElementById('key-enter').click(),
  });
}
window.__game = { get state() { return state; } };
