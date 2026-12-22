import test from 'node:test';
import assert from 'node:assert/strict';
import { Board, P1 } from '../js/board.js';
import { HEURISTICS, CELL_VALUE } from '../js/heuristics.js';
import { DEPTH, WIN_SCORE, findBestMoves, pickRandom } from '../js/search.js';

const game = (text) => Board.fromMoves([...text].map((n) => Number(n) - 1));

/** Minimax without pruning: slow, but simple enough to trust. */
function plain(board, depth, evaluate) {
  if (board.lastMoveWins()) return (board.turn === P1 ? -1 : 1) * (WIN_SCORE + depth);
  if (board.isFull) return 0;
  if (depth === 0) return evaluate(board.cells);
  const values = [];
  for (let col = 0; col < 7; col++) {
    if (!board.canDrop(col)) continue;
    board.drop(col);
    values.push(plain(board, depth - 1, evaluate));
    board.undo();
  }
  return board.turn === P1 ? Math.max(...values) : Math.min(...values);
}

test('cell values run from 3 in a corner to 13 in the centre', () => {
  assert.equal(CELL_VALUE[0], 3);
  assert.equal(Math.max(...CELL_VALUE), 13);
});

for (const heuristic of Object.keys(HEURISTICS)) {
  test(`${heuristic} takes a win and blocks a loss`, () => {
    for (const depth of [DEPTH.medium, DEPTH.hard]) {
      assert.deepEqual(findBestMoves(game('121212'), { heuristic, depth }).moves, [0]);
      assert.deepEqual(findBestMoves(game('12121'), { heuristic, depth }).moves, [0]);
      assert.deepEqual(findBestMoves(game('216171'), { heuristic, depth }).moves, [0]);
    }
  });

  test(`${heuristic}: pruning does not change the best moves`, () => {
    for (const start of ['', '4', '4453', '443526', '1726354', '44444432']) {
      const board = game(start);
      const values = new Map();
      for (let col = 0; col < 7; col++) {
        if (!board.canDrop(col)) continue;
        board.drop(col);
        values.set(col, plain(board, 3, HEURISTICS[heuristic]));
        board.undo();
      }
      const all = [...values.values()];
      const best = board.turn === P1 ? Math.max(...all) : Math.min(...all);
      const expected = [...values.keys()].filter((col) => values.get(col) === best);
      const found = findBestMoves(board, { heuristic, depth: 4 });
      assert.deepEqual(found.moves.sort(), expected);
      assert.equal(found.best, best);
    }
  });
}

test('the search leaves the board as it found it', () => {
  const board = game('4453');
  const before = [...board.cells];
  findBestMoves(board);
  assert.deepEqual([...board.cells], before);
  assert.deepEqual(board.moves, [3, 3, 4, 2]);
});

test('equal best moves are all reachable by the random pick', () => {
  assert.equal(pickRandom([3, 2, 4], () => 0), 3);
  assert.equal(pickRandom([3, 2, 4], () => 0.999), 4);
});
