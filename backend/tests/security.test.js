
import test, { before, after } from "node:test"
import assert from "node:assert/strict"
import redis from "../shared/redis/redis.js"
import { checkAgentLimit } from "../services/agent/config/agentLimit.js"

const BASE = process.env.TEST_BASE_URL || "http://localhost:8000"
const run = Date.now()
let chatId

const call = (path, who, body) => fetch(BASE + path, {
  method: body ? "POST" : "GET",
  headers: {
    "content-type": "application/json",
    ...(who && { cookie: `session=${who}-${run}` })
  },
  body: body && JSON.stringify(body),
})

before(async () => {
  for (const u of ["a", "b"])
    await redis.set(
      `session-${u}-${run}`,
      JSON.stringify({ userId: `${u}-${run}` }),
      "EX",
      300
    )

  chatId = (
    await (
      await call("/api/chat/create-conversation", "a")
    ).json()
  )._id
})

after(() => redis.quit())

// Existing Test 1
test("internal auth routes are hidden", async () => {
  for (const p of ["update-plan", "deduct-credits"])
    assert.equal(
      (await call(`/api/auth/${p}`, null, {})).status,
      404
    )
})

// Existing Test 2
test("login is required", async () => {
  assert.equal(
    (await call("/api/chat/get-conversations")).status,
    401
  )
})

// Existing Test 3
test("owner can read own chat", async () => {
  assert.equal(
    (await call(`/api/chat/get-messages/${chatId}`, "a")).status,
    200
  )
})

// Existing Test 4
test("other user cannot read, rename or write", async () => {
  assert.equal(
    (await call(`/api/chat/get-messages/${chatId}`, "b")).status,
    404
  )

  assert.equal(
    (await call("/api/chat/update-conversation", "b", {
      id: chatId,
      title: "x"
    })).status,
    404
  )

  assert.equal(
    (await call("/api/chat/save-message", "b", {
      conversationId: chatId,
      role: "user",
      content: "x"
    })).status,
    404
  )
})

// NEW TEST 5: Verify unauthorized messages are not saved
test("unauthorized message must not be persisted", async () => {
  const content = `unauthorized-message-${run}`

  const beforeResponse = await call(
    `/api/chat/get-messages/${chatId}`, "a"
  )

  assert.equal(beforeResponse.status, 200)

  const beforeMessages = await beforeResponse.json()
  assert.ok(Array.isArray(beforeMessages))

  const response = await call("/api/chat/save-message", "b", {
    conversationId: chatId,
    role: "user",
    content
  })

  assert.equal(response.status, 404)

  const afterResponse = await call(
    `/api/chat/get-messages/${chatId}`, "a"
  )

  assert.equal(afterResponse.status, 200)

  const afterMessages = await afterResponse.json()
  assert.ok(Array.isArray(afterMessages))

  assert.equal(
    afterMessages.length,
    beforeMessages.length,
    "Unauthorized request changed the message count"
  )

  assert.ok(
    !afterMessages.some(message => message.content === content),
    "Unauthorized message was persisted"
  )
})

// NEW TEST 6: Verify authorized users can still save messages
test("owner can save a message successfully", async () => {
  const content = `authorized-message-${run}`

  const response = await call("/api/chat/save-message", "a", {
    conversationId: chatId,
    role: "user",
    content
  })

  assert.equal(response.status, 200)

  const messagesResponse = await call(
    `/api/chat/get-messages/${chatId}`, "a"
  )

  assert.equal(messagesResponse.status, 200)

  const messages = await messagesResponse.json()

  assert.ok(
    messages.some(message => message.content === content),
    "Authorized message was not persisted"
  )
})

// Existing Test (now Test 7)
test("coding agent allows 5 calls a minute", async () => {
  for (let i = 0; i < 5; i++)
    await checkAgentLimit(`r-${run}`, "coding")

  await assert.rejects(
    checkAgentLimit(`r-${run}`, "coding"),
    { status: 429 }
  )
})
