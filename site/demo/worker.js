import { loadModel, chooseMove } from "./inference.js";
let chain = Promise.resolve();
self.onmessage = ({ data }) => {
  chain = chain.then(async () => {
    try {
      if (data.type === "load") {
        await loadModel();
        self.postMessage({ type: "ready" });
      } else
        self.postMessage({
          type: "move",
          id: data.id,
          move: await chooseMove(data.fen, data.policy),
        });
    } catch (error) {
      self.postMessage({ type: "error", id: data.id, message: String(error) });
    }
  });
};
