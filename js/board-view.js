// Draws the board as SVG. Discs sit behind the blue front, so they fall behind the holes.
// It draws "sides" ('a' or 'b'), which only decide colour. The AI never sees them.

import { COLS, ROWS } from './board.js';

const CELL = 100;
const EDGE = 20;
const TOP = 104; // room above the board for the waiting disc
const RADIUS = 35; // the holes
const DISC = 31; // a little smaller, so each disc stands clear of its hole
const WIDTH = COLS * CELL + 2 * EDGE;
const HEIGHT = ROWS * CELL + 2 * EDGE;
const NS = 'http://www.w3.org/2000/svg';

const centreX = (col) => EDGE + col * CELL + CELL / 2;
const centreY = (row) => TOP + EDGE + (ROWS - 1 - row) * CELL + CELL / 2;
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)');

function svg(tag, attributes = {}, parent) {
  const el = document.createElementNS(NS, tag);
  for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value);
  parent?.append(el);
  return el;
}

/** A disc. Each side has its own mark, so colour is never the only difference. */
function drawDisc(parent, side, x, y, r = DISC) {
  const place = svg('g', { transform: `translate(${x} ${y}) scale(${r / 45})` }, parent);
  const disc = svg('g', { class: `disc side-${side}` }, place);
  svg('circle', { r: 45, class: 'disc-face' }, disc);
  if (side === 'a') svg('circle', { r: 15, class: 'ring' }, disc);
  else svg('path', { d: 'M0-21 5.5-5.5 21 0 5.5 5.5 0 21-5.5 5.5-21 0-5.5-5.5Z', class: 'star' }, disc);
  return disc;
}

function frontPath(cols, rows, x0, y0, width, height, corner) {
  const c = corner;
  let d = `M${x0 + c} ${y0}h${width - 2 * c}a${c} ${c} 0 0 1 ${c} ${c}v${height - 2 * c}a${c} ${c} 0 0 1-${c} ${c}h-${width - 2 * c}a${c} ${c} 0 0 1-${c}-${c}v-${height - 2 * c}a${c} ${c} 0 0 1 ${c}-${c}z`;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = x0 + EDGE + col * CELL + CELL / 2;
      const y = y0 + EDGE + row * CELL + CELL / 2;
      d += `M${x - RADIUS} ${y}a${RADIUS} ${RADIUS} 0 1 0 ${2 * RADIUS} 0a${RADIUS} ${RADIUS} 0 1 0-${2 * RADIUS} 0z`;
    }
  }
  return d;
}

export class BoardView {
  constructor(container) {
    this.root = svg('svg', {
      viewBox: `0 0 ${WIDTH} ${TOP + HEIGHT + 4}`,
      class: 'board',
      'aria-hidden': 'true',
    });
    container.prepend(this.root);
    const { root } = this;
    svg('rect', { class: 'back', x: 6, y: TOP + 6, width: WIDTH - 12, height: HEIGHT - 12, rx: 30 }, root);
    // Back wall, shaded holes, discs, front and then the marks on top.
    const shade = svg('linearGradient', { id: 'hole', x1: 0, y1: 0, x2: 0, y2: 1 }, svg('defs', {}, root));
    svg('stop', { offset: 0, class: 'hole-top' }, shade);
    svg('stop', { offset: 0.55, class: 'hole-low' }, shade);
    this.#holes({ fill: 'url(#hole)' }, RADIUS + 1);
    this.discs = svg('g', { class: 'discs' }, root);
    const front = frontPath(COLS, ROWS, 0, TOP, WIDTH, HEIGHT, 34);
    svg('path', { class: 'front', 'fill-rule': 'evenodd', d: front }, root);
    this.#holes({ class: 'rims' }, RADIUS);
    this.marks = svg('g', {}, root);
    this.waiting = svg('g', {}, root);
    this.byCell = new Map();
  }

  #holes(attributes, r) {
    const group = svg('g', attributes, this.root);
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) svg('circle', { cx: centreX(col), cy: centreY(row), r }, group);
    }
  }

  /** Redraw every disc at once, for undo, restart and a saved game. */
  render(discs) {
    this.discs.replaceChildren();
    this.marks.replaceChildren();
    this.byCell.clear();
    this.root.classList.remove('has-win');
    for (const disc of discs) this.#place(disc);
    this.#markLast(discs.at(-1));
  }

  #place({ col, row, side }) {
    const disc = drawDisc(this.discs, side, centreX(col), centreY(row));
    this.byCell.set(row * COLS + col, disc);
    return disc;
  }

  #markLast(disc) {
    this.marks.querySelector('.last')?.remove();
    if (disc) {
      svg('circle', { class: 'last', cx: centreX(disc.col), cy: centreY(disc.row), r: RADIUS + 5 }, this.marks);
    }
  }

  /** Drop one disc from above the board. Resolves when it has landed. */
  async drop(disc) {
    this.showHint(null);
    this.showPreview(null);
    this.#markLast(null);
    const el = this.#place(disc);
    if (!calmMotion.matches) {
      const distance = centreY(disc.row) - (TOP - 52);
      const fall = 60 + 14 * Math.sqrt(distance);
      const total = fall * 1.4;
      const bounce = Math.min(26, distance * 0.05);
      const down = 'cubic-bezier(.5,0,1,.7)';
      const animation = el.animate(
        [
          { transform: `translateY(${-distance}px)`, easing: down },
          { transform: 'translateY(0)', offset: fall / total, easing: 'cubic-bezier(0,.4,.5,1)' },
          { transform: `translateY(${-bounce}px)`, offset: (fall / total + 1) / 2, easing: 'cubic-bezier(.5,0,1,.6)' },
          { transform: 'translateY(0)' },
        ],
        { duration: total },
      );
      // A hidden tab can pause animations, so never wait longer than the fall itself.
      await Promise.race([
        animation.finished.catch(() => {}),
        new Promise((resolve) => setTimeout(resolve, total + 80)),
      ]);
    }
    if (el.isConnected) this.#markLast(disc);
  }

  /** The waiting disc above the board and an outline where it would land. */
  showPreview(disc) {
    this.waiting.replaceChildren();
    if (!disc) return;
    drawDisc(this.waiting, disc.side, centreX(disc.col), 50);
    const landing = { cx: centreX(disc.col), cy: centreY(disc.row), r: DISC - 2 };
    svg('circle', { ...landing, class: `landing side-${disc.side}` }, this.waiting);
  }

  showHint(cell) {
    this.marks.querySelector('.hint-mark')?.remove();
    if (!cell) return;
    const g = svg('g', { class: 'hint-mark' }, this.marks);
    svg('rect', { x: EDGE + cell.col * CELL + 3, y: TOP + EDGE - 6, width: CELL - 6, height: ROWS * CELL + 12, rx: 47 }, g);
    svg('circle', { cx: centreX(cell.col), cy: centreY(cell.row), r: 18 }, g);
  }

  showWin(cells) {
    this.root.classList.add('has-win');
    this.marks.querySelector('.last')?.remove();
    for (const i of cells) {
      this.byCell.get(i)?.classList.add('won');
      svg('circle', { class: 'win-ring', cx: centreX(i % COLS), cy: centreY(Math.floor(i / COLS)), r: RADIUS + 1 }, this.marks);
    }
  }
}

/**
 * A small picture for "How to play".
 * rows: strings from top to bottom with a, b, . (empty) or * (an outlined place).
 */
export function drawPicture(rows, { win = [], falling } = {}) {
  const cols = rows[0].length;
  const width = cols * CELL + 2 * EDGE;
  const height = rows.length * CELL + 2 * EDGE;
  const top = falling === undefined ? 0 : TOP;
  const root = svg('svg', { viewBox: `0 0 ${width} ${height + top}`, class: 'picture', 'aria-hidden': 'true' });
  svg('rect', { class: 'back', x: 6, y: top + 6, width: width - 12, height: height - 12, rx: 30 }, root);
  const discs = svg('g', {}, root);
  svg('path', { class: 'front', 'fill-rule': 'evenodd', d: frontPath(cols, rows.length, 0, top, width, height, 34) }, root);
  rows.forEach((text, r) =>
    [...text].forEach((mark, c) => {
      const x = centreX(c);
      const y = top + EDGE + r * CELL + CELL / 2;
      if (mark === 'a' || mark === 'b') drawDisc(discs, mark, x, y);
      if (mark === '*') svg('circle', { class: 'landing side-a', cx: x, cy: y, r: DISC - 2 }, root);
      if (win.includes(`${c},${r}`)) svg('circle', { class: 'win-ring', cx: x, cy: y, r: RADIUS + 1 }, root);
    }),
  );
  if (falling !== undefined) {
    drawDisc(root, 'a', centreX(falling), 50);
  }
  return root;
}

/** One disc on its own, for the cards and buttons. */
export function drawToken(side) {
  const root = svg('svg', { viewBox: '-48 -48 96 96', class: 'token', 'aria-hidden': 'true' });
  drawDisc(root, side, 0, 0, 42);
  return root;
}
