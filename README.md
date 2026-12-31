# CSE Hub

**Live demo:** [https://cse-hub-iota.vercel.app](https://cse-hub-iota.vercel.app)

An educational platform for computer science students. Browse and search Markdown notes across DBMS, Operating Systems, Neural Networks, Environmental Science and Web Technologies.

**Stack:** Next.js App Router, TypeScript, React, Tailwind CSS, MongoDB/Mongoose and NextAuth.

## Run locally

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Public study content does not require a database. For registration and login, configure a MongoDB connection URI, a cryptographically random NEXTAUTH_SECRET, and NEXTAUTH_URL. Do not commit credentials.

## Deploy

Use a Next.js host such as Vercel. Import this repository, keep the root directory as the repository root, and configure the same three environment variables (NEXTAUTH_URL should be the deployed HTTPS origin). Ensure the MongoDB database user and network access are configured. Test sign-up and login with a test account. Existing database records can only be restored from the original cluster or a backup.

## Content maintenance

Add Markdown files with title and description frontmatter under content/<course>/ and commit them to Git. The local editor is disabled by default; to use it in development, set ENABLE_LOCAL_CONTENT_EDITOR=true and CONTENT_ADMIN_EMAIL to the admin account, then log in. It never writes files in production deployments and refuses overwrites. Public pages can still display existing notes.

## Checks

```bash
npm run build
npx tsc --noEmit
```
