// Minimax with alpha-beta pruning. P1 maximizes and P2 minimizes.

import { P1 } from './board.js';
import { HEURISTICS } from './heuristics.js';

/** Centre columns first: good moves found early let alpha-beta skip more of the tree. */
export const COLUMN_ORDER = [3, 2, 4, 1, 5, 0, 6];

/** Far above any heuristic value. The depth left is added, so quicker wins score higher. */
export const WIN_SCORE = 1_000_000;

export const DEPTH = { easy: 1, medium: 3, hard: 5 };

function minimax(board, depth, alpha, beta, evaluate) {
  if (board.lastMoveWins()) {
    // The player who just moved has won, so the player to move has lost.
    return board.turn === P1 ? -(WIN_SCORE + depth) : WIN_SCORE + depth;
  }
  if (board.isFull) return 0;
  if (depth === 0) return evaluate(board.cells);

  const maximizing = board.turn === P1;
  let best = maximizing ? -Infinity : Infinity;
  for (const col of COLUMN_ORDER) {
    if (!board.canDrop(col)) continue;
    board.drop(col);
    const score = minimax(board, depth - 1, alpha, beta, evaluate);
    board.undo();
    if (maximizing) {
      if (score > best) best = score;
      if (best > alpha) alpha = best;
    } else {
      if (score < best) best = score;
      if (best < beta) beta = best;
    }
    if (alpha >= beta) break;
  }
  return best;
}

/**
 * Find every equally best column for the player to move.
 * The window is 1 wider than the best score so far. Without that, pruning could make a worse
 * column look exactly as good as the best one.
 */
export function findBestMoves(board, { heuristic = 'H4', depth = DEPTH.hard } = {}) {
  const evaluate = HEURISTICS[heuristic];
  const maximizing = board.turn === P1;
  let best = maximizing ? -Infinity : Infinity;
  let moves = [];
  for (const col of COLUMN_ORDER) {
    if (!board.canDrop(col)) continue;
    board.drop(col);
    const score = maximizing
      ? minimax(board, depth - 1, best - 1, Infinity, evaluate)
      : minimax(board, depth - 1, -Infinity, best + 1, evaluate);
    board.undo();
    if (maximizing ? score > best : score < best) {
      best = score;
      moves = [col];
    } else if (score === best) {
      moves.push(col);
    }
  }
  return { moves, best };
}

/** Equal best moves are picked at random, so games do not repeat. */
export const pickRandom = (moves, random = Math.random) =>
  moves[Math.floor(random() * moves.length)];
