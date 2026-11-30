# A first model you can play

Can a small network learn a useful picture of a chess position by predicting the board after a strong move?

The starting idea is to turn a board into 128 numbers. Together, those numbers are its **latent representation**. Similarity between representations is something the network learns. No coordinate is assigned a meaning such as king safety or material.

## The model

A shared encoder reads the current board and the board after Stockfish's selected move. A small predictor tries to produce the successor's representation from the current representation. This is the Joint Embedding Predictive Architecture, or JEPA, part of the model.

The encoder applies two initial transformer blocks, then reuses the same three middle blocks three times, and ends with one final block. There are six distinct blocks and twelve block applications. The latent has 128 values. Encoder and mate probe together have 1,357,764 parameters. The predictor adds a 128 → 256 → 128 network with GELU activation.

Both board encodings receive gradients. The training uses no moving-average teacher or detached target. Representation regularization, called SVReg in these experiments, encourages variation across a batch so that predicting one constant vector is discouraged.

The first recipe also attaches one shared linear mate probe. It reads a representation using a weighted sum and estimates a distance to mate for each player. Training combines successor prediction with mate boundary, certified distance, and certified upper-bound losses. This extra supervision directly shapes the encoder.

## Making it play

For each legal move, encode the resulting board and ask the probe about both players. The **attack** rule prefers a short predicted distance for the moving player. The **difference** rule also prefers a long predicted distance for the opponent. Readings are floored at one during this comparison. Immediate checkmates are handled directly by the chess rules.

The browser demo uses the difference rule by default and offers the attack rule for comparison. It runs the actual frozen first-model encoder, selected at update 1,750 by validation loss, converted to ONNX. It examines one move ahead. The model's numbers are experimental scores and can be badly calibrated.

[Play the frozen model](../site/play.html)

## What happened

Training was stopped before the planned run finished. The selected checkpoint had validation total loss 0.320149. It was tested on eight fixed openings, both colors, and four local Stockfish handicaps, for 64 games per rule. Stockfish used 3,000 nodes, one thread, hash 16 MB, and its limited-strength Elo setting of 1,320. At each handicap, 15%, 35%, 65%, or 85% of opponent moves were replaced with random legal moves. These are deliberately weak local opponents.

| Playing rule         | Points out of 64 | Local calibrated estimate |
| -------------------- | ---------------: | ------------------------: |
| Attack               |             11.5 |                     276.9 |
| Difference           |               19 |                     453.1 |
| Successor prediction |               16 |                     386.7 |

The difference rule beat attack by an estimated 176.2 local Elo. Resampling the eight opening blocks gave an interval of 81.8 to 279.5 for that difference. These estimates use the experiment's fixed local calibration and are separate from public ratings. The successor-prediction rule chooses the legal successor closest to the predicted latent. It uses the same encoder and its matching predictor.

The network could play legal games, but the results raised a question. Had it learned chess structure, or found a convenient way to satisfy its losses? We looked inside its representation next.

[Benchmark summaries and conditions](../evidence/episode-one.json)
