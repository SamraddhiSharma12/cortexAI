import Redis from "ioredis"
const redis = new Redis(process.env.REDIS_URL)
await redis.set("session-demo", JSON.stringify({ userId: "demo" }), "EX", 3600)
redis.disconnect()
console.log("Sending traffic. Ctrl+C to stop.")
for (;;) {
  const r = await fetch("http://localhost:8000/api/chat/get-conversations", { headers: { cookie: "session=demo" } }).catch(() => null)
  await r?.arrayBuffer()
  await new Promise(ok => setTimeout(ok, 100))
}
