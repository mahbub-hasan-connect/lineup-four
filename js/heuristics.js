// The search cannot look to the end of the game, so it stops after a few moves and asks a
// heuristic "who is doing better here?". Above zero is good for P1, below zero is good for P2.

import { COLS, ROWS, LINES, P1, P2, EMPTY } from './board.js';

/** How many of the 69 winning lines pass through each cell: 3 in a corner, 13 in the centre. */
export const CELL_VALUE = new Int8Array(COLS * ROWS);
for (const line of LINES) for (const i of line) CELL_VALUE[i]++;

/** H1 Position: own the cells that belong to many winning lines. */
export function position(cells) {
  let score = 0;
  for (let i = 0; i < cells.length; i++) {
    if (cells[i] === P1) score += CELL_VALUE[i];
    else if (cells[i] === P2) score -= CELL_VALUE[i];
  }
  return score;
}

/** Value of a line with 0, 1, 2 or 3 discs of one player and nothing from the other. */
const LINE_SCORE = [0, 1, 10, 50, 0];

/** H2 Lines: unfinished lines that can still become four. */
export function lines(cells) {
  let score = 0;
  for (const line of LINES) {
    let p1 = 0;
    let p2 = 0;
    for (const i of line) {
      if (cells[i] === P1) p1++;
      else if (cells[i] === P2) p2++;
    }
    if (p2 === 0) score += LINE_SCORE[p1];
    else if (p1 === 0) score -= LINE_SCORE[p2];
  }
  return score;
}

/** Empty cells that would complete four, for each player. */
export function threatCells(cells) {
  const p1Threats = new Set();
  const p2Threats = new Set();
  for (const line of LINES) {
    let p1 = 0;
    let p2 = 0;
    let gap = -1;
    for (const i of line) {
      if (cells[i] === P1) p1++;
      else if (cells[i] === P2) p2++;
      else if (cells[i] === EMPTY) gap = i;
    }
    if (p1 === 3 && p2 === 0) p1Threats.add(gap);
    else if (p2 === 3 && p1 === 0) p2Threats.add(gap);
  }
  return [p1Threats, p2Threats];
}

/**
 * H3 Threats: winning cells, worth more on the row that suits the player.
 * As the board fills up, P1 tends to get the cells on rows 1, 3 and 5 and P2 the cells on
 * rows 2, 4 and 6, counted from the bottom. Low threats count more: they are reached sooner.
 */
export function threats(cells) {
  const [p1Threats, p2Threats] = threatCells(cells);
  const value = (i, goodParity) => {
    const row = Math.floor(i / COLS); // 0 is the bottom row
    return (row % 2 === goodParity ? 60 : 20) + 2 * (ROWS - row);
  };
  let score = 0;
  for (const i of p1Threats) score += value(i, 0);
  for (const i of p2Threats) score -= value(i, 1);
  return score;
}

/** H4 Combined: position + lines + threats. */
export const combined = (cells) => position(cells) + lines(cells) + threats(cells);

export const HEURISTICS = { H1: position, H2: lines, H3: threats, H4: combined };
