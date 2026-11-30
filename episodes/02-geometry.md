# Following a game through latent space

What changes in the model's representation when a real game advances by one move?

A second representation experiment added full castling-right and history features, a penalty against concentration in a few directions, more varied batches, and exact endgame examples. It retained joint mate supervision. The inspection here uses its stopped update-3,101 weights. This is a different model from the first episode's playable update-1,750 model.

## Drawing 128 numbers

Principal component analysis, or PCA, finds directions along which a set of representations varies most. Plotting the first two gives a view of the largest changes. It leaves out 126 other directions.

We sampled 384 held-out boards, one per eligible validation game, and encoded both players' views. The same PCA frame was fitted to all 768 representations. In that sample, the first two directions contained 93.55% of variation.

Castling rights explained nearly all variation within each of those two directions, 99.68% and 99.38%. Castling rights mean whether a player still has permission to castle. Moving a king or the relevant rook can remove that permission even if the player never castles.

## The probe reads smaller directions

The mate probe is a weighted sum, written as wᵀz. A direction can vary only slightly and still matter greatly if the probe gives it a large weight.

| PCA directions | Share of representation variation | Share of raw mate-probe variation |
| -------------- | --------------------------------: | --------------------------------: |
| First two      |                            93.55% |                            18.57% |
| Third          |                             5.70% |                            44.02% |
| Fourth         |                             0.55% |                            36.92% |

The third and fourth directions contain 92.17% of squared probe weight. The first two directions on the chart therefore do not show everything the probe reads. The signs of PCA axes are arbitrary.

![Paths in the plane read strongly by the mate probe](../site/assets/mate-plane-paths.png)

The figure follows fixed White and Black perspectives through games. It uses the reference sample's third and fourth directions. A drawn Stockfish selfplay game lasts 124 plies. A recorded held-out game ends in Black checkmating after 56 plies. A ply is one player's move.

![The shared mate probe projected onto the sampled latent directions](../site/assets/probe-vector.png)

## Why the old path zigzags

The encoder contains a learned vector added when it is the queried player's opponent's turn. The old vector's norm was 0.2135. We replayed the same 56-ply game and compared the direction of each latent step with the next. A negative dot product counts a reversal.

| Frozen encoder intervention | White reversals out of 55 | Black reversals out of 55 |
| --------------------------- | ------------------------: | ------------------------: |
| Ordinary turn signal        |                        54 |                        54 |
| Turn signal switched off    |                        23 |                        28 |

Changing this one input contribution removes much of the alternating motion. That identifies a mechanism for the jitter on this game. The idea that a shallow mate probe caused this behavior remains a hypothesis, because the mate losses and turn input were learned together.

## What castling tells us

Removing rights while holding pieces fixed changed the old model's raw mate estimate by 1.54 predicted plies on average across 161 sampled boards with rights. This measures sensitivity of the network. True distance to mate was not calculated for those altered positions.

Our next question was whether the representation would change if successor prediction and regularization learned the encoder on their own. A later deep mate probe could then be trained on frozen representations.

[Numerical inspection record](../evidence/geometry.json)
