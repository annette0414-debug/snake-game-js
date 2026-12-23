/* Smoke tests for Snake logic. Run: npm test  (or: node tests/test-game.js) */
const assert = require("assert");
const { createGame, setDirection, step } = require("../js/game-logic.js");

// Deterministic rng helpers
const noJitter = () => 0; // always picks the first free cell

function testInitialState() {
  const g = createGame({ rng: noJitter });
  assert.strictEqual(g.snake.length, 3);
  assert.strictEqual(g.direction, "right");
  assert.strictEqual(g.score, 0);
  assert.strictEqual(g.alive, true);
  assert.ok(g.food, "food should be placed");
  assert.ok(!g.snake.some((s) => s.x === g.food.x && s.y === g.food.y), "food must not spawn on the snake");
}

function testMovesRight() {
  const g = createGame({ rng: noJitter });
  const beforeX = g.snake[0].x;
  step(g);
  assert.strictEqual(g.snake[0].x, beforeX + 1);
  assert.strictEqual(g.snake.length, 3, "no growth without food");
}

function testCannotReverse() {
  const g = createGame({ rng: noJitter });
  setDirection(g, "left"); // opposite of "right" -> ignored
  step(g);
  assert.strictEqual(g.direction, "right");
}

function testEatingGrowsAndScores() {
  const g = createGame({ rng: noJitter });
  // Put food directly ahead of the head so the next step eats it.
  g.food = { x: g.snake[0].x + 1, y: g.snake[0].y };
  step(g);
  assert.strictEqual(g.snake.length, 4, "snake grows by 1");
  assert.strictEqual(g.score, 10);
  assert.ok(g.food, "new food should spawn");
}

function testWallCollision() {
  const g = createGame({ cols: 5, rows: 5, rng: noJitter });
  g.snake = [{ x: 4, y: 2 }, { x: 3, y: 2 }, { x: 2, y: 2 }];
  g.food = { x: 0, y: 0 };
  step(g); // next head x = 5 -> out of bounds
  assert.strictEqual(g.alive, false);
}

function testSelfCollision() {
  const g = createGame({ rng: noJitter });
  // U-shaped snake; moving down from the head runs into its own body.
  g.snake = [
    { x: 5, y: 5 }, { x: 4, y: 5 }, { x: 4, y: 6 }, { x: 5, y: 6 }, { x: 6, y: 6 },
  ];
  g.direction = "right";
  g.pendingDirection = "down";
  g.food = { x: 0, y: 0 };
  step(g);
  assert.strictEqual(g.alive, false);
}

testInitialState();
testMovesRight();
testCannotReverse();
testEatingGrowsAndScores();
testWallCollision();
testSelfCollision();

console.log("✅ All tests passed");
