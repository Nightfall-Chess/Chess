import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

test("Supabase clients reject closed realtime channels and clean up failed subscriptions", async () => {
  const [classroom, online] = await Promise.all([
    readFile(new URL("../classroom-supabase.js", import.meta.url), "utf8"),
    readFile(new URL("../online-supabase.js", import.meta.url), "utf8")
  ]);
  assert.match(classroom, /status === "CHANNEL_ERROR" \|\| status === "TIMED_OUT" \|\| status === "CLOSED"/);
  assert.match(classroom, /catch\(async error => \{\s*await supabase\.removeChannel\(channel\)/);
  assert.match(online, /status === "CHANNEL_ERROR" \|\| status === "TIMED_OUT" \|\| status === "CLOSED"/);
  assert.match(online, /catch\(async err => \{\s*await supabase\.removeChannel\(channel\)/);
});

test("failed Online and Classroom realtime connections are retried and recover authoritative snapshots", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /status==="CHANNEL_ERROR"\|\|status==="TIMED_OUT"\|\|status==="CLOSED"/);
  assert.match(html, /classroomRetryTimer=window\.setTimeout/);
  assert.match(html, /onlineRetryTimer=window\.setTimeout/);
  assert.match(html, /if\(onlineRoomId===roomId\)void syncOnlineRoom\(true\)/);
});
