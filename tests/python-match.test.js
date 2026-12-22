// Compares this AI with the original Python AI. The file in fixtures/ was written by the Python
// version: for each position, the value of every heuristic and all equally best moves at depth 5.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Board } from '../js/board.js';
import { HEURISTICS } from '../js/heuristics.js';
import { findBestMoves } from '../js/search.js';

const file = new URL('./fixtures/python-depth5.json', import.meta.url);
const positions = JSON.parse(readFileSync(file, 'utf8'));

for (const [heuristic, evaluate] of Object.entries(HEURISTICS)) {
  test(`${heuristic} matches Python on ${positions.length} positions`, () => {
    for (const position of positions) {
      const board = Board.fromMoves([...position.moves].map(Number));
      const { value, best } = position[heuristic];
      assert.equal(evaluate(board.cells), value, `value after ${position.moves}`);
      const { moves } = findBestMoves(board, { heuristic, depth: 5 });
      assert.deepEqual(moves.sort(), best, `best moves after ${position.moves}`);
    }
  });
}
