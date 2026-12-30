/*
 * Optional zero-dependency Node server for local play.
 * The static site (index.html) also works on its own — e.g. on GitHub Pages.
 * Run: npm start  →  http://localhost:3000
 */
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const MIME = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript" };

const server = http.createServer((req, res) => {
  if (req.url === "/api/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ status: "ok" }));
  }
  let file;
  try {
    file = req.url === "/" ? "index.html" : decodeURIComponent(req.url.split("?")[0].replace(/^\//, ""));
  } catch {
    // Malformed percent-encoding must not crash the server.
    res.writeHead(400); return res.end("Bad request");
  }
  const root = path.resolve(__dirname);
  const full = path.resolve(root, file);
  // Reject escapes (including sibling prefixes like "snake-game-js-evil")
  // and dotfiles/dotfolders such as .git/config.
  const rel = path.relative(root, full);
  const isHidden = rel.split(path.sep).some((part) => part.startsWith("."));
  if (rel.startsWith("..") || path.isAbsolute(rel) || isHidden) { res.writeHead(403); return res.end("Forbidden"); }
  fs.readFile(full, (err, data) => {
    if (err) { res.writeHead(404); return res.end("Not found"); }
    res.writeHead(200, { "Content-Type": MIME[path.extname(full)] || "text/plain" });
    res.end(data);
  });
});

server.listen(PORT, () => console.log(`Snake running at http://localhost:${PORT}`));
