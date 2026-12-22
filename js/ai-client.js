// Talks to the Web Worker. If a browser cannot start it, the same search runs on the page.

import { Board } from './board.js';
import { findBestMoves } from './search.js';

let worker = null;
let nextId = 1;
const waiting = new Map();

const runHere = ({ moves, options, resolve }) =>
  setTimeout(() => resolve(findBestMoves(Board.fromMoves(moves), options)), 30);

function useFallback() {
  worker?.terminate();
  worker = null;
  for (const request of waiting.values()) runHere(request);
  waiting.clear();
}

try {
  worker = new Worker(new URL('./ai-worker.js', import.meta.url), { type: 'module' });
  worker.onerror = useFallback;
  worker.onmessage = ({ data }) => {
    if (data.ready) {
      document.documentElement.dataset.ai = 'worker';
      return;
    }
    waiting.get(data.id)?.resolve(data.result);
    waiting.delete(data.id);
  };
} catch {
  worker = null;
}

/** Ask for the best moves. Resolves to { moves, best }. */
export function askAI(moves, options) {
  return new Promise((resolve) => {
    const request = { moves: [...moves], options, resolve };
    if (!worker) return runHere(request);
    const id = nextId++;
    waiting.set(id, request);
    worker.postMessage({ id, moves: request.moves, options });
  });
}
