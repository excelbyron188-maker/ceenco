# Launch checklist
1. Run `npm install`, `npm test`, `npm run typecheck`, and `npm run build`. Fix every error. Run `npm audit`. Keep package-lock.json with the project.
2. Put the code in a private GitHub repository (never upload `.env.local`).
3. In Vercel, import the repository. Choose a plan suitable for your commercial use.
4. Add `DATABASE_URL`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in Vercel Project Settings > Environment Variables. Use a separate live Neon database and a strong, unique admin password.
5. Buy a domain, add it under Project > Settings > Domains, and copy the DNS records shown to your domain seller.
6. Redeploy after setting the environment variables.
7. Open `/admin/login` and sign in with the admin credentials from the environment variables. There is no setup or customer account registration.
8. On a phone, check every tab, one WhatsApp link, install, offline page, admin save and photo upload.
9. Have the privacy notice (/privacy) checked against Nigeria's data protection rules.
10. Run `npm run backup` and test a restore on a spare database.
