# Launch checklist
1. Run `npm install`, `npm test`, `npm run typecheck`, `npm run build`. Fix every error. Run `npm audit`. Keep package-lock.json with the project.
2. Put the code in a private GitHub repository (never upload .env.local).
3. In Vercel, import the repository. Use a paid plan: Hobby is non-commercial only.
4. Add every variable from .env.example, using a separate live Neon database and new random secrets.
5. Buy a domain, add it under Project > Settings > Domains, and copy the DNS records shown to your domain seller.
6. Set BETTER_AUTH_URL to https://yourdomain, then redeploy.
7. Open /setup once, create the admin, then change SETUP_TOKEN.
8. On a phone, check every tab, one WhatsApp link, install, offline page, admin save and photo upload.
9. Have the privacy notice (/privacy) checked against Nigeria's data protection rules.
10. Run `npm run backup` and test a restore on a spare database.
