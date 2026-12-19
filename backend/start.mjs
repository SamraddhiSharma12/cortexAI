import { spawn } from "node:child_process"
import fs from "node:fs"

const secret = "/etc/secrets/serviceAccountKey.json"
if (fs.existsSync(secret)) fs.copyFileSync(secret, "services/auth/serviceAccountKey.json")

const services = [
  ["gateway", process.env.PORT || 10000],
  ["services/auth", 8001, "AUTH_MONGODB_URI"],
  ["services/chat", 8002, "CHAT_MONGODB_URI"],
  ["services/agent", 8003, "AGENT_MONGODB_URI"],
  ["services/billing", 8004, "BILLING_MONGODB_URI"],
]

for (const [dir, port, mongo] of services) {
  spawn("node", ["index.js"], {
    cwd: dir,
    stdio: "inherit",
    env: {
      ...process.env,
      PORT: String(port),
      MONGODB_URI: process.env[mongo] || process.env.MONGODB_URI,
      AUTH_SERVICE: "http://localhost:8001",
      CHAT_SERVICE: "http://localhost:8002",
      AGENT_SERVICE: "http://localhost:8003",
      BILLING_SERVICE: "http://localhost:8004",
    },
  }).on("exit", (code) => process.exit(code || 1))
}