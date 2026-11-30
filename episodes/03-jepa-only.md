# Learning without a mate probe

Would removing mate supervision make the representation follow a game more coherently?

We initialized a fresh encoder and predictor. The encoder architecture, 128-value representation, data stream, batch size 64, and seed 23 were retained from the second recipe. The encoder had no mate probe. Training used full-vector successor prediction, SVReg, and the same spectral concentration penalty.

## A deliberately short experiment

The pilot had two independent limits, 300 updates or 30 minutes including evaluation. Thirty seconds were reserved for safe saving. Every 50 updates, it checked exactly the same 256 held-out pairs, 224 recorded positions across games and 32 exact endgame examples.

It stopped cleanly at 250 updates after 29 minutes 31 seconds because the time budget expired. The update-250 check was interrupted. The last complete validation and selected best model are update 200. This panel is a small validation sample. The final test was unused.

| Panel loss            | Initial | Update 200 |
| --------------------- | ------: | ---------: |
| Total                 | 1.30539 |    0.43535 |
| Successor prediction  | 0.40451 |    0.13446 |
| SVReg                 | 0.48236 |    0.03661 |
| Concentration penalty | 0.41852 |    0.26428 |

![Component losses, prediction controls and concentration](../site/assets/dynamics.png)

The effective rank, a summary of how many directions carry substantial variation, rose from 2.42 to 3.68. The first two directions fell from 90.2% to 65.2% of variation. Five directions still held about 99.4%. Representation spread rose from 0.343 to 1.186. A change in scale affects raw distances, so these numbers need to be read together.

## Smoother paths

![The same held-out game's paths at initialization and update 200](../site/assets/game-path-dynamics.png)

The initial and update-200 paths are centered and aligned using an orthogonal rotation fitted on the fixed panel. Scale is preserved and the axes are shared. The chart shows two dimensions of the full representation.

In all 128 dimensions, the pilot produced 13 White reversals and 9 Black reversals on the same game, compared with 54 for each camp in the old joint model. Its turn vector remained exactly zero. The trajectories became smoother, although turn conditioning and mate supervision changed together.

Two large jumps occur at 9...O-O and 17.Kf1, when castling rights change. Keeping the post-move pieces but restoring the previous rights reduced their full-vector displacement from 19.2–21.7 to 0.007–0.029. The rights inputs account for almost the entire jump on those positions.

## A baseline that changed the interpretation

Prediction error was 0.13446. Shuffling target boards within matching castling-right categories produced 0.78750 error across 254 eligible pairs. Unrestricted shuffling produced 2.83327. Keeping the current latent unchanged produced 2.22358. At first this looked encouraging.

But every move also switches the player whose perspective is used for encoding. We tried a stronger baseline, leave the pieces in place and encode the current board from the next player's perspective.

| Actual successor | Positions | Predictor error | Switch-perspective error |
| ---------------- | --------: | --------------: | -----------------------: |
| Preserved rights |       241 |         0.04037 |                  0.00084 |
| Changed rights   |        15 |         1.64321 |                  2.12298 |

These later checks use CPU FP32 inference on the frozen best weights. Small numerical differences from BF16 pilot measurements are expected. The simple baseline was closer on 240 of 241 rights-preserving positions. Rights-changing moves accounted for 99.4% of its total squared error.

The representation often changes very little when an ordinary piece moves. That explains why separating unrelated positions can be easy while choosing between moves remains difficult. The predictor retrieved Stockfish's move on 2 of 32 boards, with 2.59 expected from uniform random legal choices. This small sample gives no evidence of improved move selection.

## The next question

A smoother representation is a measured change. Useful move sensitivity is still an open question. One proposed experiment would compare a clearly good move and a clearly inferior move from the same board while keeping their castling-right category the same. A larger fixed evaluation should measure how often the model prefers a good move, and how costly its mistakes are.

That experiment has not been run. A separate deep probe on frozen representations is also a proposal. This episode ends with the completed pilot and the question it exposed.

[Pilot measurements and controls](../evidence/pilot.json)
