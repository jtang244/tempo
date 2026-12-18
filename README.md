# Tempo

Open **dist/index.html** in Chrome or Edge. Keep using the same file path and browser profile to retain progress. No server, sign-in, or network connection is needed.

## Training

- Search Library by opening name, move or ECO code. All shows each distinct move order once with a suggested side. Choose White or Black to train that side. The 20 lines ending after White’s first move are available only as White.
- Learn shows the plan and move order. Click two squares or drag a piece. To castle, move the king two squares toward the rook.
- Select **Compare moves** to inspect any legal alternative. Select **Why** to see the opponent’s idea. Previous and Next step through annotations. After a miss, Compare opens with your chosen move selected. Stockfish estimates are from the moving side’s perspective. Short searches can miss tactics and long-term compensation.
- Practice hides upcoming moves. The hint draws an arrow. The arrow button beside it plays the current move for you.
- A legal move outside the lesson counts as a miss even if it is strong. Hints and automatic moves count as assistance. Finish a Practice line without any of these to earn a trophy.
- Use the arrow keys or the buttons under the board to review earlier positions. Return to the latest position to resume.
- Progress counts completed lines. A day counts toward your streak when you finish at least one line. Reloading restarts the current line.

## Development

The root index.html is the Vite source. Run npm ci and npm run dev for local development. Run npm run build to regenerate the standalone file. Run npm test to validate all 7,726 side and line combinations, build, check viewport sizes, test engine comparisons, and play through the original 12 lessons in Chrome using Playwright. The tests use the standard Windows Chrome path.

The 12 guided lines in lessons.js have authored learner notes. catalog.js merges these with the local openings tables. Other explanations are generated from board features, including attacks, defenses, open lines and center control. Keep the entry order stable to preserve saved progress IDs.

## Credits

The opening data is from [Lichess chess-openings](https://github.com/lichess-org/chess-openings) under CC0. See openings/COPYING.txt. The engine is [Stockfish.js](https://github.com/niklasf/stockfish.js) 10.0.2 under GPLv3. Its WebAssembly module runs locally in a worker.

Tempo uses Chessground by Lichess, the Cburnett chess pieces by Colin M.L. Burnett, chess.js, Lucide icons, and Inter and Manrope fonts via Fontsource. See the installed dependency packages for licenses. Tempo is licensed under GPL-3.0-or-later.
