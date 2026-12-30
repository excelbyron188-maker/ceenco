# Ceenco setup

## Run locally
1. Install Node.js 22.6 or newer.
2. Open the project folder in VS Code.
3. Run `npm install`.
4. Create a Neon database and copy its connection string.
5. Create `.env.local` using the example below.
6. Run `npm run dev` and open http://localhost:3000.

## Required environment variables

These are the only two admin login credentials. There is no account-registration or first-run setup page.

```env
DATABASE_URL="YOUR_NEON_CONNECTION_STRING"
ADMIN_EMAIL="you@example.com"
ADMIN_PASSWORD="choose-a-long-unique-password"
```

For Vercel, add the same three variables in Project Settings > Environment Variables. Use the same admin email and password there. Keep the password private and do not commit `.env.local`.

## Photo uploads (optional)
Add `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` when you are ready to enable image uploads.
