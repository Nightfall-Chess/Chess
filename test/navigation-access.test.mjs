import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

test("Classroom and achievements remain reachable through explicit navigation", async () => {
  const [html, css] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../nightfall-redesign.css", import.meta.url), "utf8")
  ]);

  assert.match(html, /id="classroomTop"[^>]*>(?:\s*<svg\b[^>]*>[\s\S]*?<\/svg>)?\s*Classroom/);
  assert.match(html, /classroomTop"\)\.addEventListener\("click",openClassroom\)/);
  assert.match(html, /data-lobby-page="achievements">(?:\s*<svg\b[^>]*>[\s\S]*?<\/svg>)?\s*Achievements<\/button>/);
  assert.match(html, /data-lobby-page="import">(?:\s*<svg\b[^>]*>[\s\S]*?<\/svg>)?\s*Import PGN<\/button>/);
  assert.match(html, /id="pgnImportSection"[^>]+hidden/);
  assert.match(html, /importPgnButton"\)\.addEventListener\("click",\(\)=>void importPgnGame\(\)\)/);
  assert.match(html, /viewImportedArchiveButton"\)\.addEventListener\("click",\(\)=>switchLobbyPage\("progress"\)\)/);
  assert.match(html, /id="showAchievementDetails"[^>]*>View all achievements<\/button>/);
  assert.match(html, /showAchievementDetails"\)\.addEventListener\("click",openAchievementDetails\)/);
  assert.match(html, /!?\["play","puzzles","progress","achievements","import"\]\.includes\(page\)/);
  assert.ok(css.includes('#lobby[data-page="achievements"] .lobby-dashboard > :not(.profile-stats):not(#journeyCard) { display: none;'));
});

test("the premium homepage exposes its original copy and working screen shortcuts", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /<h1 id="lobbyTitle">Your next move awaits\.<\/h1>/);
  assert.match(html, /id="heroAcademyButton"[^>]*>Explore Academy<\/button>/);
  for (const id of ["homeTop", "playTop", "onlineTop", "academyTop", "classroomTop", "settingsTop", "homePuzzlesButton", "homeOnlineButton"]) {
    assert.ok(html.includes(`id="${id}"`), `navigation is missing ${id}`);
  }
  assert.equal(html.includes('id="trainingTop"'), false, "Academy is the single top-level entry to lessons and training");
  assert.match(html, /homeTop"\)\.addEventListener\("click",\(\)=>openLobbyPage\("play"\)\)/);
  assert.match(html, /playTop"\)\.addEventListener\("click",\(\)=>openLobbyPage\("play",true\)\)/);
  assert.match(html, /homePuzzlesButton"\)\.addEventListener\("click",\(\)=>openLobbyPage\("puzzles"\)\)/);
  assert.match(html, /homeOnlineButton"\)\.addEventListener\("click",openOnline\)/);
  assert.match(html, /function openLobbyPage\(page,focusGameOptions=false\)[\s\S]*?if\(matchActive\)/);
});

test("application startup does not call an undefined audio-preferences loader", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.doesNotMatch(html, /loadAudioPreferencesFromArchive/);

  const startAt = html.indexOf("function startGame() {");
  const endAt = html.indexOf("function undo() {", startAt);
  const startGame = startAt >= 0 && endAt > startAt ? html.slice(startAt, endAt) : "";
  assert.ok(startGame, "Could not locate startGame");
  assert.doesNotMatch(startGame, /loadRecentGames|loadProfileStats|registerOfflineSupport|loadMusicSettings/);
  assert.match(startGame, /if\(mode==="ai"\)void ensureStockfish\(\)/);
  assert.match(startGame, /playEventSound\("gameStart"\)/);
});
