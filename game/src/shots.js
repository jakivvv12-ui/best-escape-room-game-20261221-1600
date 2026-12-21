// shots.js — deterministic states for screenshots, and an autoplay that solves the room.
// ?shot=1..4 poses the room; ?autoplay=1 plays the whole chain and marks the page ESCAPED.

import { DIAL_SOLUTION, MERIDIAN_DIGITS } from './puzzles.js';

export function applyShot(state, n, ui) {
  if (n === 1) {
    ui.say('The study door clicked shut behind you. Three locks between you and the dawn.');
    return;
  }
  if (n === 2) {
    state.dials = [4, 7, 0];
    ui.openZoom('prints');
    return;
  }
  if (n === 3) {
    state.dials = [...DIAL_SOLUTION];
    state.drawerOpen = true;
    state.hasKey = true;
    state.hasNote = true;
    state.rugLifted = true;
    state.hasCoin = true;
    state.cabinetOpen = true;
    state.hasCrank = true;
    state.plateOff = true;
    state.crankTurns = 2;
    state.digitsSeen = MERIDIAN_DIGITS.slice(0, 2);
    ui.say('Two meridian digits read: 9 · 3. The globe remembers the way home.');
    return;
  }
  if (n === 4) {
    state.dials = [...DIAL_SOLUTION];
    state.drawerOpen = true;
    state.hasKey = true;
    state.hasNote = true;
    state.rugLifted = true;
    state.hasCoin = true;
    state.cabinetOpen = true;
    state.hasCrank = true;
    state.plateOff = true;
    state.crankTurns = 4;
    state.digitsSeen = [...MERIDIAN_DIGITS];
    state.keypad = MERIDIAN_DIGITS.join('');
    state.won = true;
    state.startedAt = Date.now() - 277000; // a believable 04:37 escape for the win card
    ui.showWin();
  }
}

// Plays the full solution through the same functions a player's clicks call.
export function autoplay(state, api) {
  const steps = [
    () => api.clickSpot('prints'),
    () => api.closeZoom(),
    () => api.clickSpot('drawer'),
    () => api.setDials(DIAL_SOLUTION),
    () => api.tryDrawer(),
    () => api.clickSpot('rug'),
    () => api.clickSpot('rug'),
    () => api.clickSpot('cabinet'),
    () => api.clickSpot('cabinet'),
    () => api.clickSpot('globe'),
    () => api.unscrew(),
    () => api.crank(),
    () => api.crank(),
    () => api.crank(),
    () => api.crank(),
    () => api.closeZoom(),
    () => api.clickSpot('door'),
    () => api.enterCode(MERIDIAN_DIGITS.join('')),
    () => api.tryKeypad(),
  ];
  let i = 0;
  const next = () => {
    if (i >= steps.length) {
      if (state.won) {
        document.title = 'ESCAPED';
        window.__ESCAPED = true;
      }
      return;
    }
    steps[i++]();
    setTimeout(next, 90);
  };
  setTimeout(next, 250);
}
