# Reading the evidence

`episode-one.json` records the selected first-model update, local ladder summaries, and opponent settings. Each policy has 64 games. The uncertainty interval compares attack and difference using eight opening blocks. It does not describe the predictor policy.

`geometry.json` records the 384-board, 768-view PCA inspection of the second model at update 3,101. `game.pgn` is the legally replayable 56-ply held-out game used for path comparisons. The game originates from https://lichess.org/vcjk66t6. Its terminal result is Black checkmating.

`pilot.json` preserves all complete checks from the short JEPA-only pilot and the later CPU baseline measurements. The latter compare the frozen predictor with an unchanged board seen from the next player's perspective. Their numerical precision differs from the pilot's BF16 execution.

`browser-parity.json` contains FEN positions and all legal live successor scores produced by the frozen PyTorch model. The browser test checks its ONNX output against those values, including the two-player score order. Checkmate shortcuts are tested separately.

The charts are under `site/assets/`. The chart coordinates are projections and are not assigned chess meanings. The cover illustration is conceptual artwork.

SHA256 identities and artifact sizes are in `manifest.json`. This release includes measured results and the first model's inference artifact. It is not a training reproduction package. Training data, engine preparation and optimizer runs are outside this journal release.

## Full latent measurements

`geometry-latents.npz` carries NumPy arrays for the 768 reference vectors, mean, PCA basis, variance fractions, probe vector and its PCA coefficients. `game-latents.npz` carries White/Black paths, FENs and move labels for both games. Load these with `numpy.load(path, allow_pickle=False)`.

`pilot-initial.json` and `pilot-best.json` carry source, target, predicted and White/Black game vectors at initialization and update 200, plus the measured representation metrics. These are measurements from the frozen snapshots. They let a reader inspect the paths and recompute projections without running training.
