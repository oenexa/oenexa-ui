# Operations Runbook: oenexa-ui

## Incident Escalation Matrix
- **Level 1:** SRE On-Call (PagerDuty)
- **Level 2:** oenexa-ui Domain Lead
- **Level 3:** Enterprise Architecture & Security Board

## Quick Diagnostic Commands
```bash
# Check pod status
kubectl get pods -n oenexa-production -l app=oenexa-ui

# Stream recent logs
kubectl logs -n oenexa-production -l app=oenexa-ui --tail=100 -f

# Check recent Prometheus alerts
curl -s http://prometheus.oenexa.internal/api/v1/alerts
```
