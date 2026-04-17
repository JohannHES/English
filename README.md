# English Quest

A modern gamified English learning platform for teenagers.

## Stack

- Next.js 14 App Router
- TypeScript
- Tailwind CSS
- NextAuth.js for auth
- Prisma ORM
- SQLite locally
- Vercel-ready for production deployment

## What is included

- Teacher and student roles
- Student dashboard with XP, streak, and recent activity
- Teacher dashboard with student overview and submissions
- Mixed exercise types: multiple choice, free text, matching, conjugation, reading
- Submission storage and scoring
- Seeded demo content and accounts

## Local setup (Windows)

1. Install Node.js 20+ from https://nodejs.org/
2. Open PowerShell or Command Prompt and navigate to the project folder:

```powershell
cd "c:\Users\sharg\source\repos\English lessons\English"
```

3. Copy the example environment file:

```powershell
copy .env.example .env
```

4. Open `.env` and set a secure secret value for `NEXTAUTH_SECRET`.

5. Install dependencies:

```powershell
npm install --legacy-peer-deps
```

6. Generate Prisma client and push the schema:

```powershell
$env:DATABASE_URL = "file:./dev.db"
npx prisma generate
npx prisma db push
```

7. Seed the database:

```powershell
$env:DATABASE_URL = "file:./dev.db"
node prisma/seed.js
```

8. Start the app:

```powershell
npm run dev
```

9. Open the browser at `http://localhost:3000`.

## Demo accounts

- Teacher: `teacher@example.com` / `Teacher123!`
- Student: `student1@example.com` / `Student123!`

## Deployment to Vercel

1. Create a Vercel account at https://vercel.com/
2. Import this GitHub repository or connect the local project.
3. Add environment variables in Vercel:
   - `DATABASE_URL` → your production database URL (Vercel Postgres, Neon, Supabase, etc.)
   - `NEXTAUTH_URL` → `https://<your-project>.vercel.app`
   - `NEXTAUTH_SECRET` → a strong random string

> Note: Vercel cannot use SQLite in production. Do not deploy with `file:./dev.db`.

4. Set the Build Command to:

```bash
npm run build
```

5. Set the Output Directory to:

```text
.next
```

6. Deploy.

## Notes for production

- Locally the app uses SQLite, which is fine for development.
- For production, use a managed Postgres/MySQL database and update `DATABASE_URL`.
- The code is designed for future teacher-managed lesson content.

## Important files

- `app/` — UI pages and routes
- `app/api/auth/[...nextauth]/route.ts` — login/auth route
- `app/api/auth/register/route.ts` — student registration
- `app/api/exercises/[exerciseId]/submit/route.ts` — submission pipeline
- `lib/auth.ts` — NextAuth configuration
- `lib/prisma.ts` — Prisma client
- `prisma/schema.prisma` — database schema
- `prisma/seed.js` — initial demo data

## Verified

- `npm run build` succeeds
- Local database schema created successfully
- Seed script runs and provides demo accounts
