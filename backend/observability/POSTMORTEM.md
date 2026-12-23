# Post-mortem: chat service outage (planned drill, 23 Dec 2026)

## Summary
I stopped the chat service on a local Docker setup to test alerting.

## Impact
Gateway requests to chat returned 5xx (error ratio 100%).
P95 latency rose from about 25 ms to about 5 s.

## Detection
Prometheus fired ServiceDown (critical) and HighErrorRate (warning).

## Timeline (IST, approximate, from Prometheus graphs)
- 10:56 chat stopped
- 10:57 ServiceDown and HighErrorRate firing
- 10:59 chat started
- 11:00 both alerts cleared

## Root cause
The service was stopped deliberately. The gateway has no short
timeout for it, so failing requests waited about 5 s.

## Action items
- Add a proxy timeout in the gateway and return a clear 503.
- Send alerts to email or chat with Alertmanager.