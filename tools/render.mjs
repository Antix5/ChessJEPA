import { readFileSync, writeFileSync, mkdirSync, cpSync } from "node:fs";
import { marked } from "marked";
const episodes = ["01-a-first-model", "02-geometry", "03-jepa-only"];
const titles = [
  "A first model you can play",
  "Following a game through latent space",
  "Learning without a mate probe",
];
function shell(title, body) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · ChessJEPA</title><link rel="stylesheet" href="./style.css"></head><body><header><a class="brand" href="./index.html">ChessJEPA</a><nav aria-label="Main"><a href="./index.html#episodes">Journal</a><a href="./play.html">Play the model</a></nav></header>${body}<footer>ChessJEPA · A research journal · November 2026</footer></body></html>`;
}
for (let i = 0; i < episodes.length; i++) {
  let markdown = readFileSync(`episodes/${episodes[i]}.md`, "utf8")
    .replaceAll("../site/assets/", "./assets/")
    .replaceAll("../site/play.html", "./play.html")
    .replaceAll("../evidence/", "./evidence/");
  writeFileSync(
    `site/episode-${i + 1}.html`,
    shell(
      titles[i],
      `<main class="article"><a class="back" href="./index.html#episodes">← All episodes</a><p class="eyebrow">Episode ${i + 1} · ${i === 0 ? "23" : "30"} November 2026</p>${marked(markdown)}<nav class="episode-nav">${i ? `<a href="./episode-${i}.html">← Previous episode</a>` : ""}${i < 2 ? `<a href="./episode-${i + 2}.html">Next episode →</a>` : ""}</nav></main>`,
    ),
  );
}
writeFileSync(
  "site/index.html",
  shell(
    "Research journal",
    `<main><section class="hero"><img src="./assets/knight-draft.png" alt="A low-poly chess knight on a wireframe plane"><div><p class="eyebrow">An experiment in representation learning</p><h1>What does a chess<br>model learn?</h1><p>A small neural network. A board described by 128 numbers.<br>A journal following the experiments, surprises, and open questions.</p><a class="button" href="./episode-1.html">Start with episode one ↗</a></div></section><section class="intro"><p>ChessJEPA learns to represent positions by predicting what comes next. Along the way, a playable model led to a stranger question. Why did castling dominate its picture of the game?</p><p>Follow the investigation from the first games to the paths hidden inside the network. Every result comes with the conditions needed to read it.</p></section><section id="episodes"><div class="section-title"><h2>The research journal</h2><span>Three experiments, in order</span></div>${titles.map((title, i) => `<a class="entry" href="./episode-${i + 1}.html"><span class="number">0${i + 1}</span><div><h3>${title}</h3><p>${["Build the shared encoder and predictor, then play the frozen first model.", "Follow White and Black through the representation and inspect the mate probe.", "Remove mate supervision, observe smoother paths, and test a stronger baseline."][i]}</p></div><span class="arrow">↗</span></a>`).join("")}</section><section class="demo-callout"><div><p class="eyebrow">Episode one · Frozen model</p><h2>Take a seat across the board.</h2><p>Play the actual small network in your browser. Try both move-selection rules and watch where it struggles.</p></div><a class="button" href="./play.html">Play the model ↗</a></section><p class="fine">Cover artwork is a generated composition draft for a future Blender render. Research charts show measured results.</p></main>`,
  ),
);
writeFileSync(
  "site/play.html",
  shell(
    "Play the first model",
    `<main class="play"><p class="eyebrow">Episode one · Update 1,750</p><h1>Play the first model</h1><p>Choose your side, then select a piece and a destination. The frozen network calculates moves on your device. It is an experimental, weak player.</p><div class="game-layout"><div><div id="board" role="group" aria-label="Chessboard"></div><p id="status" role="status" aria-live="polite">Loading the model…</p></div><aside><label for="side">Your side</label><select id="side"><option value="w">White</option><option value="b">Black</option></select><label for="policy">Model's move rule</label><select id="policy"><option value="difference">Difference — compare both players</option><option value="attack">Attack — its own mate estimate</option></select><label for="promotion">Promote pawn to</label><select id="promotion"><option value="q">Queen</option><option value="r">Rook</option><option value="b">Bishop</option><option value="n">Knight</option></select><div class="actions"><button id="new">New game</button><button id="undo">Undo turn</button></div><label for="fen">Load a position (FEN)</label><textarea id="fen" rows="3" spellcheck="false" placeholder="Paste a FEN position"></textarea><button id="load">Load position</button><p id="error" role="alert"></p><h2>Moves</h2><div id="moves" aria-live="polite">—</div><p class="fine">A rules library checks legality. The model scores live legal successors with its learned mate probe. Immediate checkmates are handled directly. No Stockfish runs here.</p><a href="./episode-1.html">Read the experiment →</a></aside></div></main><script type="module" src="./demo/game.js"></script>`,
  ),
);
mkdirSync("site/public/evidence", { recursive: true });
cpSync("evidence", "site/public/evidence", { recursive: true });
