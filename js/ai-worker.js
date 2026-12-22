// Runs the search away from the page, so the page never freezes while the AI thinks.

import { Board } from './board.js';
import { findBestMoves } from './search.js';

self.onmessage = ({ data: { id, moves, options } }) => {
  self.postMessage({ id, result: findBestMoves(Board.fromMoves(moves), options) });
};
self.postMessage({ ready: true });
