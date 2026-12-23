# LineUp Four

LineUp Four is a Connect Four game for phone, tablet and computer. Play against an AI that uses minimax search
with alpha-beta pruning, or with a friend on the same device. It is plain HTML, CSS and
JavaScript: no server and no libraries. It also works offline and can be installed like an app.

![The game on a computer](docs/screenshots/computer-light.png)

| Playing | How to play | New game |
| --- | --- | --- |
| ![Phone game](docs/screenshots/phone-game.png) | ![How to play](docs/screenshots/phone-help.png) | ![New game choices](docs/screenshots/phone-setup.png) |

![New game on a computer](docs/screenshots/computer-new-game.png)

![A win in dark mode](docs/screenshots/computer-dark-win.png)

## Features

- **Human vs AI**: four ways for the AI to think (H1 to H4), three difficulty levels, and a choice of who goes first
- **Two players** on one device, with names
- **Clear colours**: a card for each player always shows name and colour, and lights up on that player's turn. Each player's discs also have their own mark, so colour is not the only difference
- Six disc colours to pick from
- Falling discs, landing preview, last move marker and highlighted winning line
- Touch, mouse and keyboard
- Undo, restart, hint, and sound with a mute button
- Scoreboard and unfinished game saved on the device
- Calm, minimal look in light and dark mode
- **Offline app (PWA)**: after the first visit it opens and plays without internet, and it can be installed on a phone or computer
- The AI runs in a Web Worker, so the page stays smooth while it thinks

### Keyboard

| Key | Action |
| --- | --- |
| `1` to `7` | Drop a disc in that column |
| `←` `→` then `Enter` | Choose a column and drop |
| `U` `H` `R` `M` | Undo, hint, restart, sound |

## How the AI works

1. **Minimax.** The player who moves first (P1) wants a high score and the other player (P2) wants a low one. The AI tries its moves, the replies, the replies to those, and so on, and assumes both sides play their best.
2. **Alpha-beta pruning.** It skips branches that cannot change the answer. Centre columns are tried first (4, 3, 5, 2, 6, 1, 7), because good moves found early let it skip more.
3. **Wins.** A win is worth 1,000,000 plus the search depth left, so the AI prefers a quick win and delays a loss.
4. **Heuristic.** When the search reaches its depth limit, a heuristic scores the position.
5. **Ties.** Equally good moves are picked at random, so games differ.

| Heuristic | Idea |
| --- | --- |
| H1 Position | A disc is worth the number of winning lines through its cell, from 3 in a corner to 13 in the centre |
| H2 Lines | Lines not blocked by the other player: 1, 10 or 50 points for one, two or three discs |
| H3 Threats | Empty cells that would complete four: 60 points on a good row, 20 on another, plus up to 12 for a low row. Good rows are 1, 3, 5 for P1 and 2, 4, 6 for P2 |
| H4 Combined | H1 + H2 + H3 |

| Difficulty | Looks ahead |
| --- | --- |
| Easy | 1 move |
| Medium | 3 moves |
| Hard | 5 moves |

A hint always uses H4 at 5 moves. Disc colour is only for display and never reaches the AI.

### Which heuristic is strongest?

In the original Python version, every heuristic played 300 games against the others at depth 5:

| Heuristic | Wins | Losses | Draws |
| --- | --- | --- | --- |
| H1 Position | 102 | 184 | 14 |
| H2 Lines | 159 | 119 | 22 |
| H3 Threats | 114 | 169 | 17 |
| **H4 Combined** | **191** | **94** | **15** |

## Install it and play offline

Open the game once with internet. After that it also works without internet, in the browser or as an app:

- **Chrome or Edge on a computer**: use the install icon in the address bar.
- **Chrome on Android**: open the menu, choose **Install and create shortcut** (or **Add to Home screen**), then **Install**.
- **Safari on iPhone or iPad**: tap **Share**, then **Add to Home Screen**.

`sw.js` keeps a copy of the game on the device. With internet the newest files are always used, so a
new upload reaches everyone the next time they open the game online.

## Run it on your computer

Browsers do not load JavaScript modules from a double-clicked file, so use a small local server.
With Python installed, run this in the project folder:

```
python -m http.server 8000
```

Then open <http://localhost:8000>.

## Tests

You need Node.js 20 or newer. There is nothing to install.

```
npm test
```

The tests cover the rules, the search, the offline file list and the match with the original Python AI. For 504 positions
and all four heuristics, `tests/fixtures/python-depth5.json` holds the heuristic value and the
full set of equally best moves that Python found at depth 5. The JavaScript AI must give the same.

## Put it on GitHub Pages

1. On GitHub, create a new **public** repository, for example `lineup-four`. Do not add a README there.
2. On the empty repository page, choose **uploading an existing file**.
3. Drag in everything **inside** this folder, so that `index.html` is at the top level. Choose **Commit changes**.
4. Open **Settings**, then **Pages**.
5. Under **Build and deployment**, set **Source** to **Deploy from a branch**, pick `main` and `/ (root)`, and choose **Save**.
6. Wait a few minutes. The game will be at `https://YOUR-USERNAME.github.io/lineup-four/`.

## Files

```
index.html            the page
css/style.css         layout, colours, light and dark mode
js/board.js           the rules
js/heuristics.js      H1 to H4
js/search.js          minimax with alpha-beta pruning
js/ai-worker.js       runs the search in a Web Worker
js/ai-client.js       sends positions to the worker
js/board-view.js      draws the board and the discs
js/main.js            turns, buttons, dialogs and scores
js/text.js            words that change while you play
js/sound.js           sounds
js/storage.js         saves on the device
sw.js                 keeps a copy for offline play
manifest.webmanifest  name and icons for the installed app
icons/                app icons
fonts/                Anek Latin (SIL Open Font License, see fonts/OFL.txt)
tests/                rules, search, offline files and Python match
```
