# Security Checklist

- No public self-registration.
- Passwords are hashed with bcrypt.
- RBAC middleware protects dashboard routes.
- Sensitive writes use server actions or API routes.
- Parent result access is checked on the server.
- Audit logs record login, workflow, PDF, and edit events.
- Published result edits retain old versions for 21 days.
- Security headers are configured in `next.config.mjs`.
- `.env` is ignored and `.env.example` is safe to commit.
- Database backups are available through `scripts/backup-postgres.ps1`.
