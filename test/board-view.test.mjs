import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

test("the 2D and 3D board controls update, persist, and render cinematic pieces", async () => {
  const [html, css] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../nightfall-3d-board.css", import.meta.url), "utf8")
  ]);

  assert.match(html, /id="boardView2dButton"[^>]*aria-pressed="true"/);
  assert.match(html, /id="boardView3dButton"[^>]*aria-pressed="false"/);
  assert.match(html, /setBoardView\("2d",true\)/);
  assert.match(html, /setBoardView\("3d",true\)/);
  assert.match(html, /nightfall-chess-board-view-v1/);
  assert.match(html, /use3dPieces\?"set-3d_staunton":pieceTheme/);
  assert.match(html, /appendPiece\(sq,p,"piece",boardView==="3d"\)/);
  assert.match(html, /nightfall-3d-board\.css\?v=1/);
  assert.match(css, /\.board-frame\[data-view="3d"\][\s\S]*perspective:/);
});

test("the mobile game layout fits the board and keeps the closed menu drawer clipped", async () => {
  const css = await readFile(new URL("../nightfall-premium.css", import.meta.url), "utf8");
  assert.match(css, /@media \(max-width: 900px\)[\s\S]*?html\[data-theme\] #gameScreen\.layout\s*\{\s*display:\s*block;/);
  assert.match(css, /html\[data-theme\] #gameScreen \.board-frame\s*\{\s*width:\s*min\(100%, var\(--board-size\)\);/);
  assert.match(css, /@media \(max-width: 820px\)[\s\S]*?html\[data-theme\] #gameScreen\.layout > \.side-panel\s*\{[^}]*clip-path:\s*inset\(0 0 0 100%\)/);
  assert.match(css, /html\[data-theme\] #gameScreen\.layout\.menu-open > \.side-panel\s*\{[^}]*clip-path:\s*inset\(0\)/);
});
