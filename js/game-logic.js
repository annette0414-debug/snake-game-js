/*
 * Snake — pure game logic (vanilla JavaScript, no DOM, no dependencies)
 *
 * Keeping the rules separate from rendering/input means the whole game can
 * be unit-tested in Node (see tests/test-game.js) and reused anywhere.
 * Works in the browser (window.SnakeLogic) and in Node (module.exports).
 */
(function (global) {
  "use strict";

  const DIRECTIONS = {
    up:    { x: 0,  y: -1 },
    down:  { x: 0,  y: 1 },
    left:  { x: -1, y: 0 },
    right: { x: 1,  y: 0 },
  };

  const OPPOSITE = { up: "down", down: "up", left: "right", right: "left" };

  /**
   * Create a fresh game.
   * @param {{cols?: number, rows?: number, rng?: () => number}} [options]
   *        rng is injectable so tests can be deterministic.
   */
  function createGame({ cols = 20, rows = 20, rng = Math.random } = {}) {
    // The starting snake is 3 cells long, centred horizontally, so a
    // narrower board would place its tail off-board.
    if (!Number.isInteger(cols) || !Number.isInteger(rows) || cols < 4 || rows < 3) {
      throw new RangeError(`Board must be at least 4x3, got ${cols}x${rows}`);
    }
    const midY = Math.floor(rows / 2);
    const midX = Math.floor(cols / 2);
    const game = {
      cols,
      rows,
      rng,
      snake: [
        { x: midX, y: midY },
        { x: midX - 1, y: midY },
        { x: midX - 2, y: midY },
      ],
      direction: "right",
      pendingDirection: "right",
      score: 0,
      food: null,
      alive: true,
      won: false,
    };
    game.food = placeFood(game);
    return game;
  }

  function isOnSnake(game, cell) {
    return game.snake.some((s) => s.x === cell.x && s.y === cell.y);
  }

  /** Pick a random empty cell for the next apple; null if the board is full. */
  function placeFood(game) {
    const free = [];
    for (let y = 0; y < game.rows; y++) {
      for (let x = 0; x < game.cols; x++) {
        if (!isOnSnake(game, { x, y })) free.push({ x, y });
      }
    }
    if (free.length === 0) return null;
    // Clamp guards against a misbehaving rng returning >= 1 (or < 0).
    const index = Math.min(free.length - 1, Math.max(0, Math.floor(game.rng() * free.length)));
    return free[index];
  }

  /**
   * Queue a direction change. Reversing into yourself is ignored, and
   * rapid double-turns within one tick are guarded against.
   */
  function setDirection(game, dir) {
    if (!DIRECTIONS[dir] || dir === OPPOSITE[game.direction]) return;
    // Moving right, pressing up then left quickly must not allow a 180°.
    if (dir === OPPOSITE[game.pendingDirection]) return;
    game.pendingDirection = dir;
  }

  /**
   * Advance the game one step. Returns the (mutated) game state.
   * Eating food grows the snake by 1 and adds 10 points.
   */
  function step(game) {
    if (!game.alive || game.won) return game;

    game.direction = game.pendingDirection;
    const head = game.snake[0];
    const d = DIRECTIONS[game.direction];
    const next = { x: head.x + d.x, y: head.y + d.y };

    // Wall collision
    if (next.x < 0 || next.y < 0 || next.x >= game.cols || next.y >= game.rows) {
      game.alive = false;
      return game;
    }

    const eating = game.food && next.x === game.food.x && next.y === game.food.y;
    // Self collision (the tail cell frees up this tick unless we're eating)
    const bodyToCheck = eating ? game.snake : game.snake.slice(0, -1);
    if (bodyToCheck.some((s) => s.x === next.x && s.y === next.y)) {
      game.alive = false;
      return game;
    }

    game.snake.unshift(next);
    if (eating) {
      game.score += 10;
      game.food = placeFood(game);
      if (!game.food) game.won = true; // filled the whole board!
    } else {
      game.snake.pop();
    }
    return game;
  }

  const SnakeLogic = { DIRECTIONS, OPPOSITE, createGame, setDirection, step, placeFood };

  global.SnakeLogic = SnakeLogic;
  if (typeof module !== "undefined" && module.exports) module.exports = SnakeLogic;
})(typeof window !== "undefined" ? window : globalThis);
