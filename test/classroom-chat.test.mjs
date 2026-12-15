import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

test("Classroom chat merges by stable ID, orders chronologically, and bounds the rendered timeline", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const merge = html.match(/function classroomMergeMessages\(messages,\{forceBottom=false\}=\{\}\) \{([\s\S]*?)\r?\n      \}\r?\n      async function classroomLoadMessages/);
  assert.ok(merge, "Could not locate the Classroom message merge logic");
  assert.match(merge[1], /new Map\(classroomChatMessages\.map\(message=>\[message\.id,message\]\)\)/);
  assert.match(merge[1], /combined\.set\(message\.id,\{\.\.\.previous,\.\.\.message,pending:Boolean\(message\.pending\)\}\)/);
  assert.match(merge[1], /Date\.parse\(a\.created_at\)-Date\.parse\(b\.created_at\)/);
  assert.match(merge[1], /\.slice\(-100\)/);
});

test("Classroom chat keeps readers in place and provides a new-message jump control", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const renderer = html.match(/function classroomRenderMessages\(\{addedMessages=0,forceBottom=false\}=\{\}\) \{([\s\S]*?)\r?\n      \}\r?\n      function classroomScrollChatToLatest/);
  assert.ok(renderer, "Could not locate the Classroom chat renderer");
  assert.match(renderer[1], /previousHeight=list\.scrollHeight,previousTop=list\.scrollTop/);
  assert.match(renderer[1], /previousHeight-previousTop-list\.clientHeight<=48/);
  assert.match(renderer[1], /list\.scrollTop=previousTop/);
  assert.match(renderer[1], /classroomChatUnread\+=addedMessages/);
  assert.match(html, /id="classroomChatNewMessages"/);
  assert.match(html, /classroomChatNewMessages"\)\.addEventListener\("click",classroomScrollChatToLatest\)/);
});

test("Classroom chat sends optimistically and reconciles or restores failed messages", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const send = html.match(/async function classroomSendChat\(event\) \{([\s\S]*?)\r?\n      \}\r?\n      async function classroomLoadGames/);
  assert.ok(send, "Could not locate Classroom chat submission");
  assert.match(send[1], /const requestId=crypto\.randomUUID\(\),roomId=classroomRoomId/);
  assert.match(send[1], /classroomMergeMessages\(\[optimistic\],\{forceBottom:true\}\)/);
  assert.match(send[1], /classroomMergeMessages\(\[\{\.\.\.result\.message,pending:false\}\]\)/);
  assert.match(send[1], /classroomChatMessages=classroomChatMessages\.filter\(message=>message\.id!==requestId\)/);
  assert.match(send[1], /if\(!input\.value\)input\.value=body/);
});

test("Classroom reconnect subscribes once per generation and catches up room state and chat", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /classroomRetryTimer=window\.setTimeout/);
  assert.match(html, /Math\.min\(30000,1000\*2\*\*Math\.min\(classroomRetryAttempt,5\)\)/);
  assert.match(html, /if\(generation!==classroomConnectionGeneration\|\|roomId!==classroomRoomId\)return/);
  assert.match(html, /classroomRealtimeConnected=true/);
  assert.match(html, /void classroomRefresh\(\);\s*void classroomLoadMessages\(\);/);
  assert.match(html, /classroomSubscribePending/);
  assert.match(html, /function classroomDisconnect\(\) \{[\s\S]*?classroomChatMessages=\[\];classroomChatUnread=0;\$\("classroomChatInput"\)\.value="";\s*classroomRenderMessages\(\{forceBottom:true\}\)/);
});
