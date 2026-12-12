import test, { before, after } from "node:test"
import assert from "node:assert/strict"
import redis from "../shared/redis/redis.js"
import { checkAgentLimit } from "../services/agent/config/agentLimit.js"

const BASE = "http://localhost:8000"
const run = Date.now()
let chatId

const call = (path, who, body) => fetch(BASE + path, {
  method: body ? "POST" : "GET",
  headers: { "content-type": "application/json", ...(who && { cookie: `session=${who}-${run}` }) },
  body: body && JSON.stringify(body),
})

before(async () => {
  for (const u of ["a", "b"])
    await redis.set(`session-${u}-${run}`, JSON.stringify({ userId: `${u}-${run}` }), "EX", 300)
  chatId = (await (await call("/api/chat/create-conversation", "a")).json())._id
})
after(() => redis.quit())

test("internal auth routes are hidden", async () => {
  for (const p of ["update-plan", "deduct-credits"])
    assert.equal((await call(`/api/auth/${p}`, null, {})).status, 404)
})
test("login is required", async () => {
  assert.equal((await call("/api/chat/get-conversations")).status, 401)
})
test("owner can read own chat", async () => {
  assert.equal((await call(`/api/chat/get-messages/${chatId}`, "a")).status, 200)
})
test("other user cannot read, rename or write", async () => {
  assert.equal((await call(`/api/chat/get-messages/${chatId}`, "b")).status, 404)
  assert.equal((await call("/api/chat/update-conversation", "b", { id: chatId, title: "x" })).status, 404)
  assert.equal((await call("/api/chat/save-message", "b", { conversationId: chatId, role: "user", content: "x" })).status, 404)
})
test("coding agent allows 5 calls a minute", async () => {
  for (let i = 0; i < 5; i++) await checkAgentLimit(`r-${run}`, "coding")
  await assert.rejects(checkAgentLimit(`r-${run}`, "coding"), { status: 429 })
})