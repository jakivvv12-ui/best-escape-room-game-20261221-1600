// puzzles.js — the escape chain: three locks, each clue hidden in plain sight.
// Prints (numbers under coloured dots) -> desk dials -> brass key -> glass cabinet -> iron crank.
// Coin under the rug -> unscrew the globe plate -> crank the meridian -> four digits -> door keypad.

export const DIAL_SOLUTION = [4, 7, 2];
export const MERIDIAN_DIGITS = [9, 3, 6, 1];

export function freshState() {
  return {
    dials: [0, 0, 0],
    drawerOpen: false,
    hasKey: false,
    hasNote: false,
    rugLifted: false,
    hasCoin: false,
    cabinetOpen: false,
    hasCrank: false,
    plateOff: false,
    crankTurns: 0,
    digitsSeen: [],
    keypad: '',
    won: false,
    startedAt: Date.now(),
    lastProgressAt: Date.now(),
    hintsUsed: 0,
  };
}

export function codeOf(state) {
  return MERIDIAN_DIGITS.join('');
}

export function objectivesOf(state) {
  return [
    { text: 'Open the desk drawer', done: state.drawerOpen },
    { text: 'Open the glass cabinet', done: state.cabinetOpen },
    { text: 'Read the globe meridian', done: state.digitsSeen.length >= 4 },
    { text: 'Escape through the door', done: state.won },
  ];
}

// Escalating hints, one chain link at a time.
export function hintFor(state) {
  if (!state.drawerOpen) {
    return [
      'The three framed prints above the desk are not decoration.',
      'Each print hides a number, and each frame wears a coloured dot. The drawer dials wear the same dots.',
      'Red is the ship, gold the lighthouse, teal the house. Read their numbers in that order.',
    ];
  }
  if (!state.cabinetOpen) {
    return [
      'The drawer gave you a brass key. Something in this room has a small brass keyhole.',
      'The glass cabinet on the bookshelf. Use the key.',
      'Click the cabinet — the key turns by itself when you carry it.',
    ];
  }
  if (!state.plateOff) {
    return [
      'The crank fits the globe, but a screwed plate covers its socket.',
      'A coin makes a fine screwdriver. Where would a coin hide? Try under the rug.',
      'Lift the rug, take the coin, then click the globe and unscrew the plate.',
    ];
  }
  if (state.digitsSeen.length < 4) {
    return [
      'Turn the crank. Watch the brass marker at the top of the meridian ring.',
      'Each quarter-turn brings one engraved digit to the marker. Four turns, four digits.',
      'Write the digits down in the order they arrive — that is the door code.',
    ];
  }
  return [
    'You have four digits. The door keypad is waiting.',
    'Enter the meridian digits in order, then press Enter.',
    `The code is ${codeOf(state)}.`,
  ];
}

// One hotspot interaction. Returns { say, zoom, modal, sound } describing what the UI should do.
export function interact(state, spot) {
  const touch = () => { state.lastProgressAt = Date.now(); };
  switch (spot) {
    case 'prints':
      return { zoom: 'prints', sound: 'click' };
    case 'clock':
      return { zoom: 'clock', sound: 'click' };
    case 'window':
      return { zoom: 'window', sound: 'click' };
    case 'drawer':
      if (state.drawerOpen) return { say: 'The drawer is open. A folded note remains: “The globe remembers the way home.”', sound: 'click' };
      return { modal: 'dialmodal', sound: 'click' };
    case 'rug':
      if (!state.rugLifted) {
        state.rugLifted = true;
        touch();
        return { say: 'You lift the rug’s corner — a coin glints underneath.', sound: 'click' };
      }
      if (!state.hasCoin) {
        state.hasCoin = true;
        touch();
        return { say: 'Taken: a heavy coin, its edge milled like a screwdriver.', sound: 'coin' };
      }
      return { say: 'Only dust under the rug now.', sound: 'click' };
    case 'cabinet':
      if (state.cabinetOpen) {
        if (!state.hasCrank) {
          state.hasCrank = true;
          touch();
          return { say: 'Taken: an iron crank, its handle worn smooth.', sound: 'pickup' };
        }
        return { say: 'The cabinet is empty but for dust in the shape of a crank.', sound: 'click' };
      }
      if (state.hasKey) {
        state.cabinetOpen = true;
        touch();
        return { say: 'The brass key turns with a soft click. Inside: an iron crank.', sound: 'unlock', zoom: 'cabinet' };
      }
      return { say: 'Locked. A small brass keyhole, and something iron behind the glass.', sound: 'denied', zoom: 'cabinet' };
    case 'globe':
      return { zoom: 'globe', sound: 'click' };
    case 'door':
      if (state.won) return { say: 'Dawn, and the street beyond. You are out.', sound: 'click' };
      return { modal: 'keypadmodal', sound: 'click' };
    default:
      return { sound: 'click' };
  }
}

export function tryDrawer(state) {
  if (state.dials.every((d, i) => d === DIAL_SOLUTION[i])) {
    state.drawerOpen = true;
    state.hasKey = true;
    state.hasNote = true;
    state.lastProgressAt = Date.now();
    return { ok: true, say: 'The dials settle — 4, 7, 2. The drawer slides open: a brass key and a folded note.', sound: 'unlock' };
  }
  return { ok: false, say: 'The drawer rattles but holds. The numbers must come from somewhere in this room.', sound: 'denied' };
}

export function unscrewPlate(state) {
  if (!state.hasCoin) return { ok: false, say: 'The plate is held by one wide screw. You need something flat and strong.', sound: 'denied' };
  state.plateOff = true;
  state.lastProgressAt = Date.now();
  return { ok: true, say: 'The coin bites the screw and turns it free. The crank socket is open.', sound: 'unlock' };
}

export function turnCrank(state) {
  if (!state.plateOff) return { ok: false, say: 'The screwed plate still covers the socket.', sound: 'denied' };
  if (!state.hasCrank) return { ok: false, say: 'The socket is open, but you have no crank to turn it.', sound: 'denied' };
  const digit = MERIDIAN_DIGITS[state.crankTurns % 4];
  state.crankTurns++;
  if (state.digitsSeen.length < 4) state.digitsSeen.push(digit);
  state.lastProgressAt = Date.now();
  const done = state.digitsSeen.length >= 4;
  return {
    ok: true,
    say: done
      ? `The meridian reads ${state.digitsSeen.join(' · ')}. Four digits — a door code.`
      : `The globe turns a quarter. At the marker: ${digit}.`,
    sound: 'crank',
  };
}

export function tryKeypad(state) {
  if (state.keypad === codeOf(state)) {
    state.won = true;
    state.lastProgressAt = Date.now();
    return { ok: true, say: 'The lock sighs open. Dawn pours in.', sound: 'door' };
  }
  state.keypad = '';
  return { ok: false, say: 'A flat buzz. The keypad clears itself.', sound: 'denied' };
}
