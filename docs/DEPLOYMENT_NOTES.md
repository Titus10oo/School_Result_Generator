# Deployment Notes

## Vercel

1. Create a managed PostgreSQL database.
2. Add environment variables:
   - `DATABASE_URL`
   - `AUTH_SECRET`
   - `AUTH_URL`
   - `NEXTAUTH_URL`
3. Set the build command:

```bash
npm run build
```

4. Run migrations from CI/CD or a trusted terminal:

```bash
npx prisma migrate deploy
```

## Render

1. Create a PostgreSQL service.
2. Create a Web Service connected to the GitHub repo.
3. Add the same environment variables listed above.
4. Build command:

```bash
npm install && npm run build
```

5. Start command:

```bash
npm run start
```

## Docker

```bash
docker build -t school-result-generator .
docker run -p 3000:3000 --env-file .env school-result-generator
```

## Production Checklist

- Use a strong `AUTH_SECRET`.
- Use managed PostgreSQL backups.
- Run `npm audit --audit-level=high` in CI.
- Run `npx prisma migrate deploy` before release.
- Schedule `npm run results:purge-versions`.
- Schedule `npm run db:backup` or provider-native backups.
- Keep `.env` out of Git.
- Use HTTPS only in production.
