# SONARQUBE FAILURE

## Scenario
Use this runbook when handling SonarQube analysis or quality gate failure.

## Severity And Impact
Define customer impact, affected services, environments, and urgency. Escalate quickly when production availability, data integrity, security, or deployment safety is at risk.

## Architecture Context
Identify the components involved, upstream and downstream dependencies, persistence layers, network paths, and failure domains.

`mermaid
flowchart TD
    Alert[Alert or Report] --> Triage[Triage]
    Triage --> Mitigate[Mitigate]
    Mitigate --> Recover[Recover]
    Recover --> Review[Post Incident Review]
`

## Initial Triage
1. Confirm environment and scope.
2. Check recent deployments, infrastructure changes, and alerts.
3. Inspect logs, metrics, traces, and events.
4. Identify whether the issue is application, platform, network, data, or dependency related.

## Diagnostic Commands
Use read-only commands first. Replace placeholders before use and verify context before touching production.

`ash
# examples only
kubectl config current-context
kubectl get pods -A
kubectl get events -A --sort-by=.lastTimestamp
`

## Mitigation Steps
1. Reduce customer impact.
2. Preserve evidence.
3. Avoid risky changes without approval.
4. Communicate status and next update time.

## Rollback Procedure
1. Identify the last known good release, image, chart, playbook, or configuration.
2. Execute rollback through the approved automation path.
3. Validate readiness, logs, metrics, and user journeys.
4. Keep stakeholders updated until stable.

## Recovery Validation
- [ ] Service endpoints healthy
- [ ] Error rate normal
- [ ] Latency normal
- [ ] Resource saturation normal
- [ ] Data integrity checked
- [ ] Alerts resolved

## Observability Guidance
Use dashboards for golden signals, platform saturation, dependency health, and recent changes. Add missing alerts after the incident review.

## Operational Risks
- Acting before verifying context can worsen the incident.
- Restarting stateful systems can increase recovery time.
- Rollback may not fix database, queue, cache, or secret changes.
- Missing communication can create duplicate or conflicting response actions.

## Escalation
Escalate to the platform lead for shared infrastructure, the application owner for service defects, the DBA for data risk, and security for credential or access concerns.

## Post-Incident Review
Document timeline, root cause, contributing factors, detection gaps, remediation, owners, and due dates.
