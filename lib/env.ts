export const missing = ["DATABASE_URL", "BETTER_AUTH_URL", "BETTER_AUTH_SECRET", "SETUP_TOKEN"]
  .filter((k) => !process.env[k]);
