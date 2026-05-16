# DOCKER COMPOSE Skill

## What This Is
docker-compose is part of the platform engineering and DevOps operating model. Use this skill to reason about design, delivery, troubleshooting, reliability, and production safety for docker-compose.

## Why Teams Use It
Teams use docker-compose to standardize operations, automate delivery, reduce manual toil, improve reliability, and make systems easier to understand and recover.

## Best Practices
- Start with read-only discovery.
- Prefer version-controlled configuration.
- Use least privilege access.
- Validate changes before production.
- Make rollback and observability part of the design.

## Common Mistakes
- Changing production directly without approval.
- Ignoring environment context.
- Treating passing commands as proof of user-facing health.
- Missing alerts, dashboards, or ownership.
- Storing secrets in plain text.

## Production Risks
- Misconfiguration can cause downtime.
- Poor access control can expose sensitive systems.
- Missing rollback plans can prolong incidents.
- Manual drift can break GitOps or IaC guarantees.

## Operating Checklist
- [ ] Context verified
- [ ] Scope understood
- [ ] Risk reviewed
- [ ] Rollback known
- [ ] Observability checked
- [ ] Secrets protected
- [ ] Changes documented

## Troubleshooting Method
1. Gather symptoms and timeline.
2. Inspect configuration and recent changes.
3. Check logs, metrics, events, and dependency health.
4. Identify root cause from evidence.
5. Apply the least risky fix.
6. Document prevention.

## Rollback Strategy
Rollback through the same controlled path used for deployment. Confirm compatibility with data, dependencies, caches, secrets, and clients before reverting.

## Escalation Guidance
Escalate when production impact, security risk, data integrity risk, or unclear ownership is present.
