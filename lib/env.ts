export const missing = ["DATABASE_URL", "ADMIN_EMAIL", "ADMIN_PASSWORD"]
  .filter((k) => !process.env[k]);
