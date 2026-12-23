import client from "prom-client"

export default function metrics(app, service) {
  if (process.env.METRICS_ENABLED !== "true") return

  client.register.setDefaultLabels({ service })
  client.collectDefaultMetrics()
  const duration = new client.Histogram({
    name: "http_request_duration_seconds",
    help: "HTTP request duration",
    labelNames: ["method", "route", "status"],
    buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
  })

  app.use((req, res, next) => {
    if (req.path === "/metrics") return next()
    const end = duration.startTimer()
    res.on("finish", () => {
      // fixed route names keep the number of time series small
      const api = req.originalUrl.match(/^\/api\/(auth|chat|agent|billing|me)\b/)
      end({ method: req.method, route: api ? api[0] : req.route?.path ?? "other", status: res.statusCode })
    })
    next()
  })

  app.get("/metrics", async (req, res) => {
    res.set("Content-Type", client.register.contentType)
    res.end(await client.register.metrics())
  })
}
