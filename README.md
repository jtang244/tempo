# Tempo

[**Play Tempo on GitHub Pages**](https://jtang244.github.io/tempo/)

Every push to `main` builds Tempo from source and publishes it automatically. [View deployment status](https://github.com/jtang244/tempo/actions/workflows/pages.yml).

## Offline play

Open **dist/index.html** in Chrome or Edge. Keep using the same file path and browser profile to retain progress. No server, sign-in, or network connection is needed.

## Training

- In any of the 12 guided lessons, tap **Plan & pitfalls** to see the opening goal and play a deeper continuation or an off-theory response. The bold moves are illustrative continuations. Some deviations concede only time or space.
- Search Library by opening name, move or ECO code. All shows each distinct move order once with a suggested side. Choose White or Black to train that side. The 20 lines ending after White’s first move are available only as White.
- Select **Variations** beside the move sequence to explore continuations of your opening. Start at the branch point to drill the new moves, or clear the checkbox to play from move one. Return to the original line at the bottom of the picker.
- In Library, filter by Originals, Engine lines or Challenges. The 3,873 original move orders have 26,158 additional Stockfish practice lines. Challenges put you on the responding side after a move Stockfish rated at least 0.9 pawns below its first choice in a depth-eight search. These estimates can change with deeper analysis. The engine lines are practice material and may differ from established theory.
- Open **Traps** for 22 tactical examples. Punish starts after the mistake and Avoid lets you play the other side just before it. Use the arrow controls to review the setup. Each exercise teaches one illustrative continuation. Other defenses may work too.
- Learn shows what the opponent’s last move accomplished and why you should consider the suggested response. Tap the opponent’s note to compare alternatives, or open **Move guide** for an annotated walkthrough of both sides. Click two squares or drag a piece. To castle, move the king two squares toward the rook.
- Select **Compare moves** to inspect any legal alternative. Select **Why** to see the opponent’s idea. Previous and Next step through annotations. After a miss, Compare opens with your chosen move selected. Stockfish estimates are from the moving side’s perspective. Short searches can miss tactics and long-term compensation.
- Practice hides upcoming moves. The hint draws an arrow. The arrow button beside it plays the current move for you.
- A legal move outside the lesson counts as a miss even if it is strong. Hints and automatic moves count as assistance. Finish a full Practice line from move one without any of these to earn a trophy. Branch drills count toward your streak.
- Use the arrow keys or the buttons under the board to review earlier positions. Return to the latest position to resume.
- Progress counts completed lines. A day counts toward your streak when you finish at least one line. Reloading restarts the current line.

## After a lesson

- **Play on** keeps your color and the exact position. Stockfish takes the other side and moves automatically. Any legal move is allowed. Select **Suggest a move** for a hint with an explanation, or use the undo button to retry your turn. End game returns to the completed lesson. These games run locally and last until you leave or reload the page.
- **Continue this line** starts a guided continuation at the branch point when one is available. **Next lesson** starts a different line. When the position is already checkmate, you can move straight to another exercise.
- The 12 core openings include written notes for both sides and a plan for the middlegame. Other positions use shared opening notes and explanations derived from the position and upcoming moves. These describe likely ideas and tactical consequences. They cannot determine a player’s intent or guarantee a move is best.

## Interactive board

- Click a played move to review that position. The arrows step backward and forward. Return to training to pick up where you left off.
- Select Explore to try either side. Undo and play a different move to replace a continuation. Back to Learn or Back to Practice discards exploration and restores the lesson. Exploration does not count toward progress.
- The shield marks attacked pieces for the player to move. Red means undefended and amber means defended. These marks show attacks, not a prediction that a capture wins material.
- Right-drag to draw arrows or right-click a square to circle it. In Explore, select Draw for touch or mouse annotations. Select Done to move pieces again. Use Escape or the eraser to clear markings.

## Development

The root index.html is the Vite source. Run npm ci and npm run dev for local development. Run npm run build to regenerate the standalone file. Run npm test to validate all 30,031 distinct move orders, build, check viewport sizes, test engine comparisons, and play through the original 12 lessons in Chrome using Playwright. Tests use the standard Windows Chrome path or Playwright Chromium on other platforms. Set CHROME_PATH to use a specific browser executable.

The 12 guided lines in lessons.js have authored learner notes. catalog.js merges these with the local openings tables. Other explanations are generated from board features, including attacks, defenses, open lines and center control. Keep the entry order stable to preserve saved progress IDs.

The offline build includes openings/branches.json. Run npm run variations to regenerate the branch data using the bundled engine. The generator caches searches under .checks and skips checkmates. Changes to the source openings or engine settings require a fresh cache.

## Credits

The opening data is from [Lichess chess-openings](https://github.com/lichess-org/chess-openings) under CC0. See openings/COPYING.txt. The engine is [Stockfish.js](https://github.com/niklasf/stockfish.js) 10.0.2 under GPLv3. Its WebAssembly module runs locally in a worker.

Tempo uses Chessground by Lichess, the Cburnett chess pieces by Colin M.L. Burnett, chess.js, Lucide icons, and Inter and Manrope fonts via Fontsource. See the installed dependency packages for licenses. Tempo is licensed under GPL-3.0-or-later.
