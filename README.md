# School_Result_Generator

School Result Generator is a Next.js school result management app for teachers,
admins, proprietors, directors, and parents.

## Core Features

- Credentials-based login with pre-created accounts
- Role-based access control
- Teacher draft result entry
- Review and publish workflow
- Published result version history
- 21-day old-version cleanup script
- Automatic totals, averages, grades, and ranking
- Parent portal with strict ownership checks
- PDF report-card generation
- PostgreSQL and Prisma ORM
- Docker, Docker Compose, and GitHub Actions

## Local Setup

```powershell
copy .env.example .env
docker compose up -d postgres
npm.cmd install
npm.cmd run prisma:migrate -- --name init
npm.cmd run db:seed
npm.cmd run dev
```

Open:

```text
http://localhost:3000
```

## Test Accounts

```text
teacher@school.test / TeacherPass123!
admin@school.test / AdminPass123!
proprietor@school.test / ProprietorPass123!
director@school.test / DirectorPass123!
parent@school.test / ParentPass123!
```
