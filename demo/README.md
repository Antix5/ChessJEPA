# Chapter one browser model

Frozen encoder and shared mate probe, selected by validation total loss at update 1,750 of an interrupted run. The matching predictor is discussed in the journal but is not used by this browser policy.

Input `boards` is float32 `[2, 64, 8]`. Squares run a1 through h8. For Black to move, ranks are mirrored. The channels are empty, pawn, knight, bishop, rook, queen, king, and ownership relative to the side to move. Empty squares have ownership zero.

Output `scores` is float32 `[2, 2]`, raw readings for the side to move and the opponent. The browser scores candidates two at a time and pads a final singleton. The graph includes both encodings and the learned opponent-turn flag. Browser move selection floors both readings at one. The attack policy maximizes minus the opponent reading of the successor. Difference maximizes successor side-to-move reading minus its opponent reading. The chess rules handle immediate wins. Other terminal successors are excluded when live alternatives exist, matching the measured policy.

This is a small, weak experimental model with unreliable mate-distance calibration. It makes no search beyond enumerating legal successors. Its local handicap-ladder result is documented in chapter one. No browser game result should be treated as a calibrated public rating.

The ONNX conversion uses frozen FP32 parameters. CPU parity is checked across candidate lists of different lengths. Browser parity uses supplied fixed reference fixtures. Model SHA256 and conversion details are recorded in `evidence/manifest.json`.
