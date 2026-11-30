# Chapter 1 measurements

`chapter-one.json` contains the playable model’s results, opponent ratings and Elo calculation. Each playing rule has 64 games.

`geometry.json` describes the later mate-supervised model and its measured geometry. It uses different weights from the playable model.

`geometry-latents.npz` contains the reference representations, PCA frame and probe weights. `game-latents.npz` contains both player views after each move of the [recorded game](https://lichess.org/vcjk66t6). Its moves are in `game.pgn`.

`browser-parity.json` contains reference positions and scores used to check the browser conversion. `manifest.json` records model and file hashes.
