import { Chess } from "chess.js";
import * as ort from "onnxruntime-web/wasm";
import wasmUrl from "onnxruntime-web/ort-wasm-simd-threaded.wasm?url";
import wasmModuleUrl from "onnxruntime-web/ort-wasm-simd-threaded.mjs?url";
import modelUrl from "./episode-one.onnx?url";
ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = { wasm: wasmUrl, mjs: wasmModuleUrl };
let sessionPromise;
export function loadModel() {
  sessionPromise ??= ort.InferenceSession.create(modelUrl, {
    executionProviders: ["wasm"],
    graphOptimizationLevel: "all",
  });
  return sessionPromise;
}
const pieceIndex = { p: 1, n: 2, b: 3, r: 4, q: 5, k: 6 };
export function encodeFen(fen) {
  const board = new Chess(fen);
  const features = new Float32Array(64 * 8);
  for (let square = 0; square < 64; square++) features[square * 8] = 1;
  for (const row of board.board())
    for (const piece of row) {
      if (!piece) continue;
      const file = piece.square.charCodeAt(0) - 97;
      const rank = Number(piece.square[1]) - 1;
      const square = (board.turn() === "w" ? rank : 7 - rank) * 8 + file;
      features[square * 8] = 0;
      features[square * 8 + pieceIndex[piece.type]] = 1;
      features[square * 8 + 7] = Number(piece.color === board.turn());
    }
  return features;
}
export async function scoreFens(fens) {
  const session = await loadModel();
  const scores = [];
  for (let start = 0; start < fens.length; start += 2) {
    const chunk = fens.slice(start, start + 2);
    const input = new Float32Array(2 * 64 * 8);
    chunk.forEach((fen, i) => input.set(encodeFen(fen), i * 64 * 8));
    if (chunk.length === 1) input.set(input.subarray(0, 64 * 8), 64 * 8);
    const tensor = new ort.Tensor("float32", input, [2, 64, 8]);
    const result = await session.run({ boards: tensor });
    for (let i = 0; i < chunk.length; i++)
      scores.push([
        Number(result.scores.data[i * 2]),
        Number(result.scores.data[i * 2 + 1]),
      ]);
    tensor.dispose();
    result.scores.dispose();
  }
  return scores;
}
export async function chooseMove(fen, policy) {
  const board = new Chess(fen);
  if (board.isGameOver()) return null;
  const legal = board
    .moves({ verbose: true })
    .sort((a, b) => uci(a).localeCompare(uci(b)));
  const candidates = [];
  for (const move of legal) {
    board.move(move);
    if (board.isCheckmate()) {
      board.undo();
      return uci(move);
    }
    if (!board.isGameOver())
      candidates.push({ move: uci(move), fen: board.fen() });
    board.undo();
  }
  if (!candidates.length) return uci(legal[0]);
  const scores = await scoreFens(candidates.map((x) => x.fen));
  let best = 0,
    bestScore = -Infinity;
  scores.forEach(([own, other], i) => {
    const score =
      -Math.max(1, other) + (policy === "difference" ? Math.max(1, own) : 0);
    if (score > bestScore) {
      best = i;
      bestScore = score;
    }
  });
  return candidates[best].move;
}
function uci(move) {
  return move.from + move.to + (move.promotion ?? "");
}
