import fs from "node:fs"
import { router } from "../graph/router.js"

const file = process.argv[2] || "eval/dev.json"
const cases = JSON.parse(fs.readFileSync(file))

const score = {}, times = []
let correct = 0, errors = 0

for (const c of cases) {
  try {
    const start = Date.now()
    const { agent } = await router({ prompt: c.prompt, agent: "auto" })
    times.push(Date.now() - start)
    score[c.expected] ??= { right: 0, total: 0 }
    score[c.expected].total++
    if (agent === c.expected) { correct++; score[c.expected].right++ }
    else console.log("WRONG:", c.expected, "->", agent, "|", c.prompt)
  } catch (e) { errors++; console.log("ERROR:", e.message) }
  await new Promise((r) => setTimeout(r, 2000))
}
times.sort((a, b) => a - b)
console.table(score)
console.log(`Accuracy ${correct}/${times.length}, median ${times[Math.floor(times.length / 2)]} ms, errors ${errors}`)
process.exit(0)