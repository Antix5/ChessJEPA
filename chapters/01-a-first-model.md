# Chapter 1 — Building a model you can play

## Introduction

I became interested in JEPA through Yann LeCun's work, while generative models such as LLMs were receiving most of the attention. JEPA stands for joint embedding predictive architecture. It learns to predict a target representation without generating the complete observation.

Chess provides a constrained setting for exploring this idea. Its rules are known, but they produce a vast number of possible games. I wanted to understand how a model could organize these discrete positions in a continuous space of learned representations.

Inspecting that space could reveal which features of the game the model considers important.

**Can we learn a meaningful latent representation of chess space using JEPA?**

Can we use this latent representation to play to a competent level?

## The model

I chose mate distance largely on intuition. I wanted a target that depended less on an existing engine's decisions. Could a simple numerical objective organize a richer representation of the game?

In this first experiment, the mate-distance probe provides the main training signal.

The encoder turns a board into a representation of 128 numbers. A linear probe takes their weighted sum to estimate the distance to checkmate. The same encoder and probe handle both players, with the board oriented for the player being queried. Training the probe also updates the encoder, so this objective shapes the representation.

Here, distance means the number of individual moves, or plies, needed to *force* mate against every legal defence. A recorded checkmate only shows what happened along one line. It proposes an upper bound; a search must verify that the attacker can guarantee mate within that bound. Stockfish can also propose bounds. Training penalizes predictions that exceed a verified bound.

The mate losses also teach a zero reading for the winner at checkmate and a minimum of one on live boards. Exact endgame labels teach distances where available. Groups of solved alternatives teach the probe to order shorter and longer mates.

SVReg, a regularization method, encourages variation across representations. It measures their spread along random directions and penalizes insufficient spread. This discourages the encoder from mapping every position to the same point. I chose it following recent work on learning smooth latent maps.[^1]

A predictor learns alongside the mate probe. It takes the current representation and tries to match the representation of a target board. Here, Stockfish selects the target move. I chose strong moves because I wanted to explore using the predictor for play later.

Both boards pass through the same encoder, and training updates it through both branches. The prediction loss compares all 128 values. There is no separate target encoder or frozen branch. This first experiment is JEPA-like, with direct mate supervision alongside latent prediction.

The encoder starts with two transformer blocks. It then applies the same three middle blocks three times, followed by one final block. There are six distinct blocks and twelve block applications. Sharing the middle blocks reuses their weights across the three passes.

Each block lets board squares exchange information through attention, then transforms their features. Four residual streams carry information through the blocks, mixed by manifold-constrained hyper-connections (mHC). A summary token collects the board information and produces the final 128 values.

The encoder and probe together have 1,357,764 parameters. The predictor is a separate 128 → 256 → 128 network. Figure 1 shows how these parts connect.

![The shared encoder, mate probe and latent predictor](../figures/model.png)

*Figure 1. The shared encoder, mate probe and latent predictor. A, B and C each have one set of weights, reused across three passes.*

## Making it play

For each legal move, encode the resulting board and ask the probe about both players. The **attack** rule prefers a short predicted distance for the moving player. The **difference** rule also prefers a long predicted distance for the opponent. Readings are floored at one during this comparison. The chess rules handle immediate checkmates directly.

A third rule uses the predictor. It chooses the legal successor whose representation is closest to the predicted one. All three rules examine one move ahead.

## Playing results

The first run used 20,000 recorded Lichess games for training and 600 for validation. Each batch contained up to 24 recorded positions, together with their prepared alternatives and target boards.

I stopped the first run before it finished. Its best saved weights came from update 1,750, with validation total loss 0.320149. The benchmark and browser demo both use this version.

Each playing rule faced four Stockfish opponents over eight fixed openings, with both colors: 64 games per rule. Stockfish used 3,000 nodes per move and a limited-strength setting of 1,320 Elo. Depending on the opponent, random legal moves replaced 15%, 35%, 65%, or 85% of its moves.

| Playing rule | Points out of 64 | Local Elo estimate |
| --- | ---: | ---: |
| Attack | 11.5 | 276.9 |
| Difference | 19 | 453.1 |
| Successor prediction | 16 | 386.7 |

*Table 1. One point for a win, half a point for a draw. All rules use the same frozen encoder; successor prediction also uses its matching predictor.*

The difference rule scored highest. Against the 85%-random opponent, it won four games, drew ten and lost two. It had useful playing behavior against this weak opponent, but the overall results do not establish competent human-level play.

The Elo estimate fits the model's score against four locally calibrated Stockfish opponents. Their fixed ratings are 974.0, 904.5, 591.2 and 253.2, respectively. On that scale, the difference rule reaches about 453 Elo.

## Looking inside the representation

Playing strength leaves another question: how does the model arrange positions inside its representation?

The following analysis uses a second mate-supervised model, stopped at update 3,101. It retains the shared blocks, predictor and linear mate probe. This version adds castling rights and history features, more varied batches, exact endgame examples, and a penalty against concentration in too few directions. Its plots describe different weights from the playable model above.

To draw the representation, I used principal component analysis (PCA), computed through singular value decomposition. PCA finds directions along which the sampled representations vary most. PC1 is the largest direction, PC2 the next, and so on. These are combinations of all 128 values, rather than individual network coordinates.

The reference sample contains 384 held-out boards, one per validation game, each encoded from both players' views. One shared PCA frame covers all 768 representations. PC1 and PC2 contain 93.55% of their variation. At first, that suggested an almost two-dimensional representation.

Figure 2 follows one held-out game after every move, keeping White and Black perspectives fixed. Both paths use the same axes. Black checkmates after 56 plies. Circles mark the start, crosses the end.

![White and Black paths in PC1 and PC2](../figures/game-pc12.png)

*Figure 2. White and Black paths in PC1 and PC2. The recorded game is [vcjk66t6](https://lichess.org/vcjk66t6). Squares mark the two moves that remove castling rights.*

The large jumps coincide with changes in castling rights. Black castles on move 9; White moves its king on move 17. Both actions remove that player's permission to castle. Grouping the reference sample by castling rights explains 99.68% of PC1 variation and 99.38% of PC2 variation.

The model also uses this information in its mate estimate. Removing castling rights while leaving pieces fixed changed its raw reading by 1.54 predicted plies on average across 161 sampled boards. That measures the model's sensitivity. It does not show how much castling changes the true distance to mate.

## The smaller directions

The largest visible movements do not tell us everything the mate probe reads. PC3 and PC4 contain only 6.25% of representation variation, yet explain 80.94% of the raw probe output's variation.

![Variation across the reference sample](../figures/probe-directions.png)

*Figure 3. Variation across the reference sample. A direction with little representation variation can still strongly affect the probe's output.*

The probe is a dot product: each direction contributes according to its variation and its weight. PC3 and PC4 contain 92.17% of the probe's squared weight. They describe the two main directions that this learned readout emphasizes. They are not separate White and Black vectors; the same probe reads both views.

![The same game in PC3 and PC4](../figures/game-pc34.png)

*Figure 4. The same game in PC3 and PC4. Consecutive moves trace jagged, alternating paths that the dominant plane largely hides.*

These paths expose movement that a PC1/PC2 plot misses. The representation is concentrated in a few directions, but the smaller ones carry much of the information used by the mate estimate.

## The next experiment

My hypothesis is that the linear probe helps shape this geometry. To make mate distance readable through one weighted sum, the encoder may organize positions around that constraint. The jagged paths could partly reflect this pressure.

This analysis does not isolate the cause. The model also receives a turn signal, and the predictor and regularization losses shape the same representation. A two-dimensional plot cannot establish that the full loss favors two dimensions.

Chapter 2 tests a different approach: train the encoder and latent predictor without mate supervision. A separate nonlinear probe could then learn from frozen representations. That would let us study what predictive learning organizes on its own.

## Try the model

The demo uses the first model's frozen update-1,750 weights, with the difference rule selected by default. Its mate readings are experimental scores and can be badly calibrated.

[Play the model](https://chessjepa-demo.onrender.com)

[^1]: Ren et al., *The Content–Geometry Tradeoff in World Models: When JEPA Learns Latent Maps*, 2026. <https://arxiv.org/abs/2611.35007>.
