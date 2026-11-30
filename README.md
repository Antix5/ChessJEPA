# ChessJEPA

A research journal about teaching a small neural network to represent chess positions and predict what comes next.

![Low-poly knight on a wireframe plane](site/assets/knight-draft.png)

The cover is an AI-generated composition draft for a future Blender illustration.

The experiments begin with a playable model, follow an unexpected geometric pattern, and test whether removing mate supervision changes what the network learns. Each episode includes the question, method, measured result, interpretation, and next question. The writing assumes basic chess knowledge and introduces machine-learning terms as they appear.

## Read in order

1. [A first model you can play](episodes/01-a-first-model.md) — a shared board encoder, successor predictor, and linear mate probe. Includes a browser demo of the frozen model.
2. [Following a game through latent space](episodes/02-geometry.md) — castling, smaller directions, and a turn signal that made the path zigzag.
3. [Learning without a mate probe](episodes/03-jepa-only.md) — a short pilot, smoother paths, and an unexpectedly strong baseline.

## Open the journal and play

Install Node.js 22 or newer, then run these commands from this repository.

```sh
npm ci
npm run dev
```

Open the address printed by Vite. Choose **Play the model**. The first model loads into your browser and calculates its own moves on your device. The initial download includes an 5.8 MB frozen model and the WebAssembly runtime. Modern desktop browsers work best. No Python, GPU, external chess engine, API key, or original experiment checkout is needed.

```sh
npm run build
npm run preview
```

The build creates `dist/`, a standalone static site that can be served under a repository subdirectory. Publication is a separate choice. No deployment workflow is enabled.

## Evidence and scope

[Evidence guide](evidence/README.md) · [Model card](site/demo/MODEL.md) · [Editorial conventions](EDITORIAL.md)

The repository carries its own figures, frozen browser model, game, numerical results, and browser parity fixtures. Local handicap-ladder estimates describe this experiment's opponents and rules. They are separate from public chess ratings.

The first two representation runs were interrupted. Their inspected weights and benchmarked weights are identified separately. The JEPA-only pilot completed its time budget and used a fixed validation panel. The final test was unused during the pilot.

## Development checks

```sh
npm test
```

This builds the site and checks browser play, model parity fixtures, reset, undo, promotion, terminal positions, and a narrow-screen layout. Install the test browser once with `npx playwright install chromium`.

The frozen model is supplied for inspection and play. Changes to experiments and new training results should enter as new episodes, preserving the earlier measurements.
