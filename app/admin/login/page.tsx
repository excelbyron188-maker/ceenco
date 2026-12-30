"use client";
import { useState } from "react";
import { createAuthClient } from "better-auth/react";
const client = createAuthClient();

export default function Login() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const d = new FormData(e.currentTarget);
    setError("");
    const res = await client.signIn.email({ email: String(d.get("email")).trim().toLowerCase(), password: String(d.get("password")) })
      .catch(() => ({ error: { message: "Could not reach the authentication endpoint. Check the server and try again." } }));
    if (res.error) {
      const detail = res.error.message || ("code" in res.error && res.error.code) || ("status" in res.error && String(res.error.status)) || JSON.stringify(res.error);
      setError(detail || "The server rejected the login request without returning a reason. Check the server logs.");
      setBusy(false);
    } else {
      window.location.href = "/admin";
    }
  }
  return (
    <form onSubmit={submit} className="fields">
      <h1>Admin login</h1>
      <input name="email" type="email" placeholder="Email" autoComplete="username" required className="rounded-xl border p-3" />
      <input name="password" type="password" placeholder="Password" autoComplete="current-password" required className="rounded-xl border p-3" />
      {error && <p role="alert">{error}</p>}
      <button className="btn primary" disabled={busy}>{busy ? "Logging in…" : "Log in"}</button>
    </form>
  );
}
