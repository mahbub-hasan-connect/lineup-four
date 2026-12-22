// Connects the rules, the AI and the screen.
//
// Words used here:
//   side    'a' or 'b'. Against the AI, 'a' is you and 'b' is the AI. Sides have names and colours.
//   player  P1 or P2 from board.js. P1 is whoever moves first. Only this reaches the AI.

import { Board, COLS, P1, P2 } from './board.js';
import { DEPTH, pickRandom } from './search.js';
import { askAI } from './ai-client.js';
import { BoardView, drawPicture, drawToken } from './board-view.js';
import { getLanguage, number, setLanguage, t, translatePage } from './i18n.js';
import { load, save } from './storage.js';
import * as sound from './sound.js';

const $ = (selector) => document.querySelector(selector);
const COLOURS = ['red', 'yellow', 'green', 'purple', 'orange', 'pink'];
const AI_PAUSE = 450; // milliseconds, so the AI move does not feel instant
const NO_SCORE = { ai: { a: 0, b: 0, draw: 0 }, two: { a: 0, b: 0, draw: 0 } };

const settings = {
  mode: 'ai',
  level: 'medium',
  heuristic: 'H4',
  first: 'a',
  nameA: '',
  nameB: '',
  colourA: 'red',
  colourB: 'yellow',
  muted: false,
  theme: null, // null follows the device
  language: 'en',
  ...load('settings', {}),
};
let scores = { ...structuredClone(NO_SCORE), ...load('scores', {}) };

let board = new Board();
let over = false;
let falling = false;
let thinking = false;
let message = null; // replaces the turn text until the next move: { key, values }
let hovered = null;
let gameId = 0; // goes up when a move is taken back, so late AI answers are ignored

const view = new BoardView($('#board'));

// ---------------------------------------------------------------- who is who

const sideOf = (player) => (player === P1 ? settings.first : settings.first === 'a' ? 'b' : 'a');
const isAI = (side) => settings.mode === 'ai' && side === 'b';
const colourOf = (side) => settings[side === 'a' ? 'colourA' : 'colourB'];

function nameOf(side) {
  if (settings.mode === 'ai') return t(side === 'a' ? 'you' : 'ai');
  const typed = side === 'a' ? settings.nameA : settings.nameB;
  return typed.trim() || t(side === 'a' ? 'player1' : 'player2');
}

function discs() {
  const heights = Array(COLS).fill(0);
  return board.moves.map((col, i) => ({ col, row: heights[col]++, side: sideOf(i % 2 ? P2 : P1) }));
}

const canPlay = () => !over && !falling && !isAI(sideOf(board.turn));
const dialogOpen = () => Boolean($('dialog[open]'));

// ---------------------------------------------------------------- playing

async function play(col) {
  if (!board.canDrop(col)) {
    say('columnFull', { column: number(col + 1) });
    return;
  }
  const id = gameId;
  const side = sideOf(board.turn);
  const row = board.drop(col);
  message = null;
  thinking = false;
  falling = true;
  const winner = board.winner();
  if (winner || board.isFull) finish(winner);
  saveGame();
  drawState();
  const landing = view.drop({ col, row, side });
  await landing;
  if (id !== gameId) return;
  falling = false;
  sound.play('drop');
  if (over) celebrate();
  drawState();
  if (!over && isAI(sideOf(board.turn))) moveAI();
}

async function moveAI() {
  const id = gameId;
  thinking = true;
  drawState();
  const options = { heuristic: settings.heuristic, depth: DEPTH[settings.level] };
  const pause = new Promise((resolve) => setTimeout(resolve, AI_PAUSE));
  const [{ moves }] = await Promise.all([askAI(board.moves, options), pause]);
  if (id === gameId) play(pickRandom(moves));
}

/** Count the result once. `over` stays on the result so that undo can take it back. */
function finish(winner) {
  over = winner ? sideOf(winner) : 'draw';
  scores[settings.mode][over]++;
  save('scores', scores);
}

function celebrate() {
  if (over !== 'draw') view.showWin(board.winningCells());
  sound.play(over === 'draw' ? 'draw' : isAI(over) ? 'lose' : 'win');
}

function stopWaiting() {
  gameId++;
  falling = false;
  thinking = false;
  message = null;
}

function restart() {
  stopWaiting();
  board = new Board();
  over = false;
  redraw();
  if (isAI(sideOf(P1))) moveAI();
}

/** How many discs undo takes back: against the AI, back to your own last turn. */
function undoCount() {
  if (settings.mode === 'two') return Math.min(1, board.moves.length);
  for (let i = board.moves.length - 1, count = 1; i >= 0; i--, count++) {
    if (!isAI(sideOf(i % 2 ? P2 : P1))) return count;
  }
  return 0;
}

function undo() {
  const count = undoCount();
  if (!count) return;
  stopWaiting();
  if (over) {
    scores[settings.mode][over] = Math.max(0, scores[settings.mode][over] - 1);
    save('scores', scores);
    over = false;
  }
  for (let i = 0; i < count; i++) board.undo();
  redraw();
}

async function hint() {
  if (!canPlay()) return;
  const id = gameId;
  const moveCount = board.moves.length;
  say('hintThinking');
  const { moves } = await askAI(board.moves, { heuristic: 'H4', depth: DEPTH.hard });
  if (id !== gameId || moveCount !== board.moves.length) return;
  const col = moves[0];
  view.showHint({ col, row: board.heights[col] });
  sound.play('hint');
  say('hintReady', { column: number(col + 1) });
}

function saveGame() {
  save('game', { moves: board.moves });
}

function openSavedGame() {
  try {
    board = Board.fromMoves(load('game', { moves: [] }).moves);
  } catch {
    board = new Board();
  }
  const winner = board.winner();
  over = winner ? sideOf(winner) : board.isFull ? 'draw' : false; // already in the score
}

// ---------------------------------------------------------------- drawing

function say(key, values) {
  message = { key, values };
  drawStatus();
}

function redraw() {
  saveGame();
  view.render(discs());
  if (over && over !== 'draw') view.showWin(board.winningCells());
  drawState();
}

/** Everything around the board that can change after a move. */
function drawState() {
  drawColours();
  drawCards();
  drawStatus();
  drawColumns();
  drawPreview();
  drawScore();
  $('#undo').disabled = undoCount() === 0;
  $('#hint').disabled = !canPlay();
  $('#restart span').textContent = t(over ? 'playAgain' : 'restart');
  $('#restart').classList.toggle('primary', Boolean(over) && !falling);
}

function drawColours() {
  document.body.dataset.a = settings.colourA;
  document.body.dataset.b = settings.colourB;
}

function drawCards() {
  for (const side of ['a', 'b']) {
    const card = $(`#card-${side}`);
    if (!card.firstChild) {
      const button = document.createElement('button');
      button.type = 'button';
      button.append(drawToken(side));
      button.onclick = () => $('#colour-dialog').showModal();
      const label = document.createElement('p');
      label.className = 'who';
      const tag = document.createElement('p');
      tag.className = 'tag';
      card.append(button, label, tag);
    }
    const values = { name: nameOf(side), colour: t(colourOf(side)) };
    const button = card.querySelector('button');
    button.title = t('changeColour', values);
    button.setAttribute('aria-label', button.title);
    card.querySelector('.who').textContent = t('cardLabel', values);
    const settled = over && !falling;
    const lit = settled ? over === side : !over && sideOf(board.turn) === side;
    card.classList.toggle('lit', lit);
    card.setAttribute('aria-current', lit && !settled ? 'true' : 'false');
    card.querySelector('.tag').textContent = lit ? t(settled ? 'winnerTag' : 'toMove') : '';
  }
}

function statusText() {
  if (over && !falling) {
    if (over === 'draw') return t('draw');
    if (settings.mode === 'two') return t('playerWins', { name: nameOf(over) });
    return t(over === 'a' ? 'youWin' : 'aiWins');
  }
  if (message) return t(message.key, message.values);
  const side = sideOf(board.turn);
  if (over) return '';
  if (thinking || isAI(side)) return t('thinking');
  return settings.mode === 'ai' ? t('yourTurn') : t('playerTurn', { name: nameOf(side) });
}

function drawStatus() {
  const status = $('#status');
  const text = statusText();
  if (status.textContent !== text) status.textContent = text;
  status.classList.toggle('result', Boolean(over) && !falling);
}

function drawColumns() {
  [...$('#columns').children].forEach((button, col) => {
    button.setAttribute('aria-label', t('column', { column: number(col + 1), count: number(board.heights[col]) }));
    button.setAttribute('aria-disabled', String(!canPlay() || !board.canDrop(col)));
  });
}

function drawPreview() {
  const show = hovered !== null && canPlay() && board.canDrop(hovered);
  view.showPreview(show ? { col: hovered, row: board.heights[hovered], side: sideOf(board.turn) } : null);
}

function drawScore() {
  const { a, b, draw } = scores[settings.mode];
  const ai = settings.mode === 'ai';
  $('#score-note').textContent = ai
    ? `${t('scoreAI')} (${t('against', { heuristic: t(settings.heuristic), level: t(settings.level) })})`
    : t('scoreTwo');
  const rows = [
    [ai ? t('wins') : t('winsOf', { name: nameOf('a') }), a],
    [ai ? t('losses') : t('winsOf', { name: nameOf('b') }), b],
    [t('draws'), draw],
  ];
  $('#score').replaceChildren(
    ...rows.map(([label, value]) => {
      const group = document.createElement('div');
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = label;
      dd.textContent = number(value);
      group.append(dt, dd);
      return group;
    }),
  );
}

// ---------------------------------------------------------------- the board: touch, mouse, keyboard

function buildColumns() {
  const area = $('#columns');
  for (let col = 0; col < COLS; col++) {
    const button = document.createElement('button');
    button.type = 'button';
    button.tabIndex = col === 3 ? 0 : -1;
    button.addEventListener('focus', () => {
      if (button.matches(':focus-visible')) hover(col);
      for (const other of area.children) other.tabIndex = other === button ? 0 : -1;
    });
    button.addEventListener('blur', () => hover(null));
    // Pointers are handled below. This is for Enter, Space and screen readers.
    button.addEventListener('click', (event) => {
      if (event.detail === 0) choose(col);
    });
    area.append(button);
  }

  const columnAt = (event) => {
    const box = area.getBoundingClientRect();
    const inside =
      event.clientX >= box.left && event.clientX < box.right &&
      event.clientY >= box.top - 20 && event.clientY <= box.bottom + 20;
    return inside ? Math.floor(((event.clientX - box.left) / box.width) * COLS) : null;
  };
  let pressed = false;
  area.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    pressed = true;
    area.setPointerCapture(event.pointerId);
    hover(columnAt(event));
  });
  area.addEventListener('pointermove', (event) => {
    if (pressed || event.pointerType === 'mouse') hover(columnAt(event));
  });
  area.addEventListener('pointerup', (event) => {
    if (!pressed) return;
    pressed = false;
    const col = columnAt(event);
    if (event.pointerType !== 'mouse') hover(null);
    if (col !== null) choose(col);
  });
  area.addEventListener('pointercancel', () => {
    pressed = false;
    hover(null);
  });
  area.addEventListener('pointerleave', () => hover(null));
}

function hover(col) {
  if (hovered === col) return;
  hovered = col;
  drawPreview();
}

function choose(col) {
  if (canPlay()) play(col);
}

document.addEventListener('keydown', (event) => {
  if (dialogOpen() || event.ctrlKey || event.metaKey || event.altKey) return;
  const key = event.key.toLowerCase();
  if (/^[1-7]$/.test(key)) {
    choose(Number(key) - 1);
  } else if (key === 'arrowleft' || key === 'arrowright') {
    const buttons = [...$('#columns').children];
    const now = buttons.indexOf(document.activeElement);
    const step = key === 'arrowleft' ? -1 : 1;
    const next = now < 0 ? 3 : (now + step + COLS) % COLS;
    buttons[next].focus({ focusVisible: true });
    hover(next);
    event.preventDefault();
  } else if (key === 'arrowdown' && $('#columns').contains(document.activeElement)) {
    document.activeElement.click();
    event.preventDefault();
  } else if (!event.repeat) {
    ({ u: undo, h: hint, r: restart, m: toggleSound })[key]?.();
  }
});

// ---------------------------------------------------------------- dialogs

function buildPalettes() {
  document.querySelectorAll('.palettes').forEach((box, boxIndex) => {
    box.replaceChildren();
    for (const side of ['a', 'b']) {
      const row = document.createElement('div');
      row.className = 'palette';
      row.setAttribute('role', 'radiogroup');
      const name = document.createElement('span');
      name.className = 'palette-name';
      const swatches = document.createElement('div');
      swatches.className = 'swatches';
      for (const colour of COLOURS) {
        const label = document.createElement('label');
        label.className = 'swatch';
        label.dataset.colour = colour;
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = `palette-${boxIndex}-${side}`;
        input.value = colour;
        input.onchange = () => pickColour(side, colour);
        label.append(input);
        swatches.append(label);
      }
      row.append(name, swatches);
      row.dataset.side = side;
      box.append(row);
    }
  });
}

/** Two players never share a colour: picking the other player's colour swaps the two. */
function pickColour(side, colour) {
  const [mine, theirs] = side === 'a' ? ['colourA', 'colourB'] : ['colourB', 'colourA'];
  if (settings[theirs] === colour) settings[theirs] = settings[mine];
  settings[mine] = colour;
  save('settings', settings);
  drawPalettes();
  drawState();
}

function drawPalettes() {
  const twoInForm = $('#setup').elements.mode.value === 'two';
  for (const row of document.querySelectorAll('.palette')) {
    const { side } = row.dataset;
    const inSetup = Boolean(row.closest('#setup'));
    const name = inSetup ? formName(side, twoInForm) : nameOf(side);
    row.querySelector('.palette-name').textContent = t('cardLabel', { name, colour: t(colourOf(side)) });
    row.setAttribute('aria-label', name);
    for (const input of row.querySelectorAll('input')) {
      input.checked = input.value === colourOf(side);
      input.setAttribute('aria-label', t(input.value));
      input.parentElement.title = t(input.value);
    }
  }
}

const form = $('#setup');

function formName(side, two) {
  if (!two) return t(side === 'a' ? 'you' : 'ai');
  const typed = form.elements[side === 'a' ? 'nameA' : 'nameB'].value;
  return typed.trim() || t(side === 'a' ? 'player1' : 'player2');
}

function openSetup() {
  for (const key of ['mode', 'level', 'heuristic', 'first', 'nameA', 'nameB']) {
    form.elements[key].value = settings[key];
  }
  drawForm();
  $('#setup-dialog').returnValue = '';
  $('#setup-dialog').showModal();
}

function drawForm() {
  const { mode, level, heuristic, nameA, nameB } = form.elements;
  const two = mode.value === 'two';
  for (const el of form.querySelectorAll('.only-ai')) el.hidden = two;
  for (const el of form.querySelectorAll('.only-two')) el.hidden = !two;
  if (level.value) $('#level-note').textContent = t(`${level.value}Note`);
  if (heuristic.value) $('#heuristic-note').textContent = t(`${heuristic.value}note`);
  nameA.placeholder = t('player1');
  nameB.placeholder = t('player2');
  $('#first-a').textContent = formName('a', two);
  $('#first-b').textContent = formName('b', two);
  drawPalettes();
}

form.addEventListener('input', drawForm);
$('#setup-dialog').addEventListener('close', () => {
  if ($('#setup-dialog').returnValue !== 'start') return;
  for (const key of ['mode', 'level', 'heuristic', 'first', 'nameA', 'nameB']) {
    settings[key] = form.elements[key].value;
  }
  save('settings', settings);
  restart();
});

function buildHelp() {
  const pictures = [
    drawPicture(['....', '.*..', '.ba.', 'abb.'], { falling: 1 }),
    drawPicture(['...a', '..ab', '.abb', 'abba'], { win: ['3,0', '2,1', '1,2', '0,3'] }),
    drawPicture(['....', '....', 'aa..', 'bbb*']),
  ];
  const cards = document.createElement('div');
  cards.className = 'picture two-tokens';
  for (const side of ['a', 'b']) {
    const box = document.createElement('div');
    if (side === 'a') box.className = 'lit';
    box.append(drawToken(side), document.createElement('span'));
    cards.append(box);
  }
  [...pictures, cards].forEach((picture, i) => {
    const item = document.createElement('li');
    const title = document.createElement('h3');
    const text = document.createElement('p');
    title.dataset.t = `help${i + 1}`;
    text.dataset.t = `help${i + 1}text`;
    item.append(picture, title, text);
    $('#steps').append(item);
  });
}

function openHelp() {
  document.querySelectorAll('.two-tokens span').forEach((el, i) => {
    el.textContent = t(colourOf(i ? 'b' : 'a'));
  });
  $('#help-dialog').showModal();
  $('#help-dialog').scrollTop = 0;
}

$('#help-dialog').addEventListener('close', () => {
  if (load('seen-help', false)) return;
  save('seen-help', true);
  openSetup();
});

for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog && dialog.id !== 'setup-dialog') dialog.close();
  });
  dialog.querySelector('[data-close]')?.addEventListener('click', () => dialog.close());
}

// ---------------------------------------------------------------- language, theme, sound

const darkDevice = matchMedia('(prefers-color-scheme: dark)');
function isDark() {
  const shown = document.documentElement.dataset.theme;
  return shown ? shown === 'dark' : darkDevice.matches;
}

function drawHeader() {
  if (settings.theme) document.documentElement.dataset.theme = settings.theme;
  const label = (el, text) => {
    el.title = text;
    el.setAttribute('aria-label', text);
  };
  label($('#theme'), t(isDark() ? 'themeToLight' : 'themeToDark'));
  label($('#sound'), t(settings.muted ? 'soundOn' : 'soundOff'));
  label($('#language'), t('languageLabel'));
  $('#language').lang = getLanguage() === 'en' ? 'bn' : 'en';
  $('#sound').classList.toggle('muted', settings.muted);
  document.title = t('title');
}

function toggleSound() {
  settings.muted = !settings.muted;
  sound.setMuted(settings.muted);
  save('settings', settings);
  drawHeader();
}

function drawAll() {
  translatePage();
  drawHeader();
  drawForm();
  drawState();
}

$('#sound').onclick = toggleSound;
$('#theme').onclick = () => {
  settings.theme = isDark() ? 'light' : 'dark';
  save('settings', settings);
  drawHeader();
};
$('#language').onclick = () => {
  settings.language = getLanguage() === 'en' ? 'bn' : 'en';
  setLanguage(settings.language);
  save('settings', settings);
  message = null;
  drawAll();
};
darkDevice.addEventListener('change', drawHeader);
$('#help').onclick = openHelp;
$('#new-game').onclick = openSetup;
$('#undo').onclick = undo;
$('#hint').onclick = hint;
$('#restart').onclick = restart;
$('#reset-score').onclick = () => {
  scores[settings.mode] = { a: 0, b: 0, draw: 0 };
  save('scores', scores);
  drawScore();
};

// ---------------------------------------------------------------- start

setLanguage(settings.language);
sound.setMuted(settings.muted);
buildColumns();
buildPalettes();
buildHelp();
openSavedGame();
drawAll();
redraw();
if (!load('seen-help', false)) openHelp();
else if (!over && isAI(sideOf(board.turn))) moveAI();
