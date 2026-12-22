import test from 'node:test';
import assert from 'node:assert/strict';
import { Board, LINES, P1, P2, EMPTY, cellIndex } from '../js/board.js';

// Column numbers in these games are 1 to 7, as a player would say them.
const game = (text) => Board.fromMoves([...text].map((n) => Number(n) - 1));

test('there are 69 different winning lines', () => {
  assert.equal(LINES.length, 69);
  assert.equal(new Set(LINES.map((line) => [...line].sort().join())).size, 69);
});

test('P1 starts and turns alternate', () => {
  const board = new Board();
  assert.equal(board.turn, P1);
  board.drop(3);
  assert.equal(board.turn, P2);
  assert.equal(board.cells[cellIndex(3, 0)], P1);
});

test('discs stack from the bottom', () => {
  const board = new Board();
  assert.deepEqual([board.drop(2), board.drop(2), board.drop(2)], [0, 1, 2]);
});

for (const [name, moves, winner] of [
  ['vertical', '1212121', P1],
  ['horizontal', '1122334', P1],
  ['rising diagonal', '12233434464', P1],
  ['falling diagonal', '76655454424', P1],
  ['second player', '71212121', P2],
]) {
  test(`${name} win is found only on the last disc`, () => {
    const board = game(moves);
    assert.equal(board.winner(), winner);
    assert.equal(board.winningCells().length, 4);
    board.undo();
    assert.equal(board.winner(), EMPTY);
    assert.equal(board.winningCells().length, 0);
  });
}

test('a line of more than four is found in full', () => {
  const board = game('1122335566' + '4');
  assert.equal(board.winner(), P1);
  assert.equal(board.winningCells().length, 6);
});

test('a full or missing column is refused', () => {
  const board = game('444444');
  assert.equal(board.canDrop(3), false);
  assert.throws(() => board.drop(3));
  for (const col of [-1, 7, 1.5, NaN]) assert.equal(board.canDrop(col), false);
});

test('undo returns the board to empty', () => {
  const board = game('4445213');
  while (board.undo() !== undefined);
  assert.deepEqual(board.cells, new Board().cells);
  assert.deepEqual(board.heights, new Board().heights);
});

test('a full board with no line is a draw', () => {
  const board = new Board();
  // Fill in an order that never makes four.
  for (const col of [0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1]) board.drop(col);
  for (const col of [2, 3, 2, 3, 3, 2, 3, 2, 2, 3, 2, 3]) board.drop(col);
  for (const col of [4, 5, 4, 5, 5, 4, 5, 4, 4, 5, 4, 5]) board.drop(col);
  for (let i = 0; i < 6; i++) board.drop(6);
  assert.equal(board.isFull, true);
  assert.equal(board.winningCells().length, 0);
  assert.equal(board.winner(), EMPTY);
});

test('checking the last disc agrees with checking the whole board', () => {
  for (let i = 0; i < 500; i++) {
    const board = new Board();
    while (!board.isFull) {
      const open = [0, 1, 2, 3, 4, 5, 6].filter((col) => board.canDrop(col));
      board.drop(open[Math.floor(Math.random() * open.length)]);
      assert.equal(board.lastMoveWins(), board.winningCells().length > 0);
      if (board.lastMoveWins()) break;
    }
  }
});

test('a saved game with moves after the end is refused', () => {
  assert.throws(() => game('12121213'));
});
