# 🐍 Snake — JavaScript Game

The classic arcade game rebuilt with **plain HTML, CSS, and JavaScript**.
No frameworks, no libraries, no build step, no Python — just open `index.html` and play.

- ✅ **Keyboard** (arrows / WASD), on-screen D-pad, and **touch swipe** controls
- ✅ Score + persistent best score (localStorage), 4 speed levels, pause/resume
- ✅ Clean separation: pure game logic (`js/game-logic.js`) vs. rendering/input (`js/app.js`)
- ✅ Unit tests for the game rules — run them with `npm test`
- ✅ Free to host on **GitHub Pages**

---

## 🚀 Play It

Just open **`index.html`** in your browser — or serve it locally:

```bash
node server.js        # then open http://localhost:3000
# or: npx serve .
```

| Control | Action |
|---|---|
| `← ↑ → ↓` or `W A S D` | Steer the snake |
| `Space` | Pause / resume |
| Swipe / D-pad (mobile) | Steer on touch screens |

Eat the 🍎 to grow and score 10 points each. Hit a wall or yourself and it's game over!

## 🧪 Run the Tests

```bash
npm test            # or simply: node tests/test-game.js
```

The tests cover movement, eating/growth/scoring, wall and self collisions,
and the "can't reverse into yourself" rule.

## 📁 Project Structure

```
snake-game-js/
├── index.html            # Page markup + HUD controls
├── css/
│   └── style.css         # Styling (dark theme, responsive)
├── js/
│   ├── game-logic.js     # 🧠 Pure rules: snake, food, collisions, scoring
│   └── app.js            # Canvas rendering, keyboard/touch input, timers
├── server.js             # Optional zero-dependency Node server
├── tests/
│   └── test-game.js      # Logic tests (Node assert)
├── package.json
├── .gitignore
├── LICENSE
└── README.md
```

## 🛠️ Ideas to extend it

- 🧱 Add walls/obstacles or a wrap-around (portal) mode
- ⭐ Add bonus food that disappears after a few seconds
- 🔊 Add sound effects with the Web Audio API
- 🏆 Add levels that speed up as you eat more apples

## 📤 Upload to GitHub

1. Create a new repo at <https://github.com/new> (e.g. `snake-game-js`)
2. Push this folder:

```bash
git init
git add .
git commit -m "Add Snake game (JavaScript)"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/snake-game-js.git
git push -u origin main
```

3. **(Optional, free hosting)** In your repo: **Settings → Pages** →
   Source: **Deploy from a branch** → Branch: `main` / `/ (root)` → Save.
   Your game goes live at `https://YOUR-USERNAME.github.io/snake-game-js/`

## 📄 License

MIT — free to use, copy, and modify. See [LICENSE](LICENSE).
