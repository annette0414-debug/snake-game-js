/* Snake — rendering & input (vanilla JavaScript, Canvas API) */
(() => {
  "use strict";

  const { createGame, setDirection, step } = window.SnakeLogic;

  const canvas = document.getElementById("board");
  const ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("score");
  const bestEl = document.getElementById("best");
  const speedEl = document.getElementById("speed");
  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayText = document.getElementById("overlay-text");
  const startBtn = document.getElementById("start-btn");
  const pauseBtn = document.getElementById("pause-btn");
  const restartBtn = document.getElementById("restart-btn");

  let game = createGame(); // 20x20 grid on a 400x400 canvas
  let timer = null;
  let paused = false;
  let best = 0;
  try { best = Number(localStorage.getItem("snake-best") || 0) || 0; } catch { /* storage unavailable (e.g. sandboxed iframe) */ }
  bestEl.textContent = best;

  const CELL = canvas.width / game.cols;

  function draw() {
    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle checkerboard
    ctx.fillStyle = "rgba(148, 163, 184, 0.06)";
    for (let y = 0; y < game.rows; y++) {
      for (let x = 0; x < game.cols; x++) {
        if ((x + y) % 2 === 0) ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
      }
    }

    // Apple
    if (game.food) {
      ctx.font = `${CELL * 0.85}px serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🍎", game.food.x * CELL + CELL / 2, game.food.y * CELL + CELL / 2 + 1);
    }

    // Snake — head is brighter, body fades along its length
    game.snake.forEach((seg, i) => {
      const pad = i === 0 ? 1.5 : 2.5;
      ctx.fillStyle = i === 0 ? "#4ade80" : `rgb(${34 + i * 2}, ${197 - Math.min(i * 8, 90)}, 94)`;
      const x = seg.x * CELL + pad, y = seg.y * CELL + pad, w = CELL - pad * 2;
      if (typeof ctx.roundRect === "function") {
        ctx.beginPath();
        ctx.roundRect(x, y, w, w, 6);
        ctx.fill();
      } else {
        ctx.fillRect(x, y, w, w); // older browsers without roundRect
      }
    });
  }

  function updateHud() {
    scoreEl.textContent = game.score;
    if (game.score > best) {
      best = game.score;
      bestEl.textContent = best;
      try { localStorage.setItem("snake-best", String(best)); } catch { /* best score just won't persist */ }
    }
  }

  function showOverlay(title, text, btnLabel) {
    overlayTitle.textContent = title;
    overlayText.innerHTML = text;
    startBtn.textContent = btnLabel;
    overlay.hidden = false;
  }

  function stopTimer() {
    clearInterval(timer);
    timer = null;
  }

  function startTimer() {
    stopTimer();
    timer = setInterval(tick, Number(speedEl.value));
  }

  function startGame() {
    game = createGame();
    paused = false;
    overlay.hidden = true;
    pauseBtn.disabled = false;
    pauseBtn.textContent = "⏸ Pause";
    updateHud();
    draw();
    startTimer();
  }

  function endGame() {
    stopTimer();
    pauseBtn.disabled = true;
    const final = game.score;
    if (game.won) {
      showOverlay("🏆 You win!", `You filled the whole board with <strong>${final}</strong> points!`, "↺ Play again");
    } else {
      showOverlay("💥 Game over", `You scored <strong>${final}</strong> points.<br />${final >= best && final > 0 ? "New best score! 🎉" : ""}`, "↺ Play again");
    }
  }

  function tick() {
    step(game);
    draw();
    updateHud();
    if (!game.alive || game.won) endGame();
  }

  function togglePause() {
    if (!timer && !paused) return;
    if (paused) {
      paused = false;
      pauseBtn.textContent = "⏸ Pause";
      overlay.hidden = true;
      startTimer();
    } else {
      paused = true;
      pauseBtn.textContent = "▶ Resume";
      stopTimer();
      showOverlay("⏸ Paused", "Take a breath. The apples aren't going anywhere.", "▶ Resume");
    }
  }

  // --- Input: keyboard ---
  const KEYS = {
    ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
    w: "up", s: "down", a: "left", d: "right",
    W: "up", S: "down", A: "left", D: "right",
  };
  document.addEventListener("keydown", (e) => {
    if (e.code === "Space") {
      e.preventDefault();
      if (!overlay.hidden && paused) togglePause();
      else if (timer || paused) togglePause();
      else startGame();
      return;
    }
    const dir = KEYS[e.key];
    if (dir) {
      e.preventDefault();
      if (timer) setDirection(game, dir);
    }
  });

  // --- Input: on-screen D-pad ---
  document.querySelectorAll(".dpad button").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (timer) setDirection(game, btn.dataset.dir);
    });
  });

  // --- Input: touch swipe ---
  let touchStart = null;
  canvas.addEventListener("touchstart", (e) => {
    touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });
  canvas.addEventListener("touchmove", (e) => {
    if (!touchStart || !timer) return;
    const dx = e.touches[0].clientX - touchStart.x;
    const dy = e.touches[0].clientY - touchStart.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    setDirection(game, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
    touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });

  // --- Buttons ---
  startBtn.addEventListener("click", () => (paused ? togglePause() : startGame()));
  pauseBtn.addEventListener("click", togglePause);
  restartBtn.addEventListener("click", startGame);
  speedEl.addEventListener("change", () => { if (timer) startTimer(); });

  draw(); // idle board behind the overlay
})();
