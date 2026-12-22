// Rules of Connect Four. This file knows nothing about colours, screens or AI.
// Row 0 is the bottom row. A cell holds 0 (empty), 1 (P1) or 2 (P2).

export const COLS = 7;
export const ROWS = 6;
export const EMPTY = 0;
export const P1 = 1; // moves first, maximizes
export const P2 = 2; // minimizes

const DIRECTIONS = [
  [1, 0], // across
  [0, 1], // up
  [1, 1], // diagonal, rising
  [1, -1], // diagonal, falling
];

export const cellIndex = (col, row) => row * COLS + col;
export const other = (player) => (player === P1 ? P2 : P1);

/** All 69 ways to make four in a row, each as four cell indexes. */
export const LINES = buildLines();

function buildLines() {
  const lines = [];
  for (const [dc, dr] of DIRECTIONS) {
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const endCol = col + 3 * dc;
        const endRow = row + 3 * dr;
        if (endCol >= COLS || endRow >= ROWS || endRow < 0) continue;
        lines.push([0, 1, 2, 3].map((i) => cellIndex(col + i * dc, row + i * dr)));
      }
    }
  }
  return lines;
}

export class Board {
  constructor() {
    this.cells = new Int8Array(COLS * ROWS);
    this.heights = new Int8Array(COLS);
    this.moves = [];
  }

  /** Rebuild a board from a list of columns. Throws if a move is not legal. */
  static fromMoves(moves) {
    const board = new Board();
    for (const col of moves) {
      if (board.winner()) throw new Error('Move after the game ended');
      board.drop(col);
    }
    return board;
  }

  /** The player to move. P1 always starts, so this follows from the move count. */
  get turn() {
    return this.moves.length % 2 === 0 ? P1 : P2;
  }

  get isFull() {
    return this.moves.length === COLS * ROWS;
  }

  canDrop(col) {
    return Number.isInteger(col) && col >= 0 && col < COLS && this.heights[col] < ROWS;
  }

  /** Drop a disc for the player to move. Returns the row it lands in. */
  drop(col) {
    if (!this.canDrop(col)) throw new Error(`Column ${col} is not open`);
    const row = this.heights[col];
    this.cells[cellIndex(col, row)] = this.turn;
    this.heights[col]++;
    this.moves.push(col);
    return row;
  }

  /** Take back the last disc. Returns its column, or undefined on an empty board. */
  undo() {
    const col = this.moves.pop();
    if (col === undefined) return undefined;
    this.heights[col]--;
    this.cells[cellIndex(col, this.heights[col])] = EMPTY;
    return col;
  }

  /** True if the last disc made four in a row. Only checks lines through that disc. */
  lastMoveWins() {
    if (this.moves.length < 7) return false;
    const col = this.moves[this.moves.length - 1];
    const row = this.heights[col] - 1;
    const player = this.cells[cellIndex(col, row)];
    return DIRECTIONS.some(
      ([dc, dr]) =>
        1 + this.#run(col, row, dc, dr, player) + this.#run(col, row, -dc, -dr, player) >= 4,
    );
  }

  #run(col, row, dc, dr, player) {
    let length = 0;
    let c = col + dc;
    let r = row + dr;
    while (c >= 0 && c < COLS && r >= 0 && r < ROWS && this.cells[cellIndex(c, r)] === player) {
      length++;
      c += dc;
      r += dr;
    }
    return length;
  }

  /** The player with four in a row, or 0. */
  winner() {
    return this.lastMoveWins() ? other(this.turn) : EMPTY;
  }

  /** Every cell that is part of a winning line. One move can complete more than one line. */
  winningCells() {
    const { cells } = this;
    const found = new Set();
    for (const line of LINES) {
      const player = cells[line[0]];
      if (player && line.every((i) => cells[i] === player)) line.forEach((i) => found.add(i));
    }
    return [...found];
  }
}
