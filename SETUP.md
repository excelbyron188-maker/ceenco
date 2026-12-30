# Run on your laptop
1. Install Node.js LTS from nodejs.org.
2. Unzip, open the folder in VS Code, then Terminal > New Terminal.
3. Type: npm install
4. Create a free database at neon.com and copy the connection string.
5. Copy .env.example to .env.local and fill all four values.
6. Type: npm run dev   (this also creates the tables)
7. Open http://localhost:3000/setup, create the account, then log in.

## Photo upload (Stage 7)
1. Create an account at cloudinary.com and open Settings > API keys.
2. Copy the cloud name, API key and API secret into the three CLOUDINARY lines in .env.local (and into your host's environment variables).
3. Restart the app. Upload buttons now appear in admin.
