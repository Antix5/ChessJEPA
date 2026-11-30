import { Chess } from "chess.js";
const board = new Chess();
const worker = new Worker(new URL("./worker.js", import.meta.url), {
  type: "module",
});
const elements = Object.fromEntries(
  [
    "board",
    "status",
    "side",
    "policy",
    "promotion",
    "new",
    "undo",
    "fen",
    "load",
    "error",
    "moves",
  ].map((id) => [id, document.getElementById(id)]),
);
const glyph = {
  w: { k: "♔", q: "♕", r: "♖", b: "♗", n: "♘", p: "♙" },
  b: { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" },
};
let selected = null,
  ready = false,
  busy = false,
  generation = 0;
function render() {
  const ranks =
    elements.side.value === "w"
      ? [8, 7, 6, 5, 4, 3, 2, 1]
      : [1, 2, 3, 4, 5, 6, 7, 8];
  const files = elements.side.value === "w" ? "abcdefgh" : "hgfedcba";
  const allowed = selected
    ? board.moves({ square: selected, verbose: true }).map((move) => move.to)
    : [];
  elements.board.replaceChildren();
  for (const rank of ranks)
    for (const file of files) {
      const square = file + rank;
      const piece = board.get(square);
      const button = document.createElement("button");
      button.type = "button";
      button.className =
        "square" +
        ((file.charCodeAt(0) - 97 + rank) % 2 ? " dark" : "") +
        (selected === square ? " selected" : "") +
        (allowed.includes(square) ? " legal" : "");
      button.dataset.square = square;
      button.setAttribute(
        "aria-label",
        `${square}${piece ? " " + (piece.color === "w" ? "White" : "Black") + " " + { k: "king", q: "queen", r: "rook", b: "bishop", n: "knight", p: "pawn" }[piece.type] : " empty"}`,
      );
      button.textContent = piece ? glyph[piece.color][piece.type] : "";
      const coordinate = document.createElement("small");
      coordinate.textContent = square;
      button.append(coordinate);
      button.onclick = () => click(square);
      elements.board.append(button);
    }
  elements.moves.textContent = board.history().length
    ? board
        .pgn()
        .replace(/\[[^\]]*\]\s*/g, "")
        .trim()
    : "—";
  elements.undo.disabled = busy || !board.history().length;
  elements.status.textContent = board.isCheckmate()
    ? `Checkmate. ${board.turn() === "w" ? "Black" : "White"} wins.`
    : board.isDraw()
      ? "Draw."
      : !ready
        ? "Loading the model…"
        : busy
          ? "Model is thinking…"
          : `${board.turn() === "w" ? "White" : "Black"} to move${board.isCheck() ? " · check" : ""}.`;
}
function click(square) {
  if (
    !ready ||
    busy ||
    board.isGameOver() ||
    board.turn() !== elements.side.value
  )
    return;
  if (selected) {
    try {
      board.move({
        from: selected,
        to: square,
        promotion: elements.promotion.value,
      });
      selected = null;
      render();
      think();
      return;
    } catch {
      /* A different friendly piece can be selected below. */
    }
  }
  selected = board.get(square)?.color === board.turn() ? square : null;
  render();
}
function think() {
  if (
    !ready ||
    busy ||
    board.isGameOver() ||
    board.turn() === elements.side.value
  )
    return;
  busy = true;
  render();
  worker.postMessage({
    type: "move",
    id: generation,
    fen: board.fen(),
    policy: elements.policy.value,
  });
}
function reset() {
  generation++;
  busy = false;
  selected = null;
  elements.error.textContent = "";
  board.reset();
  render();
  think();
}
worker.onmessage = ({ data }) => {
  if (data.type === "ready") {
    ready = true;
    render();
    think();
    return;
  }
  if (data.id !== undefined && data.id !== generation) return;
  busy = false;
  if (data.type === "error") {
    elements.error.textContent = `Model could not run. ${data.message}`;
    render();
    return;
  }
  if (data.move) {
    try {
      board.move({
        from: data.move.slice(0, 2),
        to: data.move.slice(2, 4),
        promotion: data.move[4],
      });
    } catch (error) {
      elements.error.textContent = String(error);
    }
  }
  render();
};
worker.onerror = (event) => {
  busy = false;
  elements.error.textContent = `Browser model error. ${event.message}`;
  render();
};
elements.new.onclick = reset;
elements.side.onchange = reset;
elements.policy.onchange = () => {
  generation++;
  busy = false;
  render();
  think();
};
elements.undo.onclick = () => {
  generation++;
  selected = null;
  board.undo();
  if (board.turn() !== elements.side.value && board.history().length)
    board.undo();
  render();
  think();
};
elements.load.onclick = () => {
  try {
    const candidate = new Chess(elements.fen.value.trim());
    generation++;
    board.load(candidate.fen());
    busy = false;
    selected = null;
    elements.error.textContent = "";
    render();
    think();
  } catch {
    elements.error.textContent =
      "This FEN is invalid. The current game is still in place.";
  }
};
render();
worker.postMessage({ type: "load" });
