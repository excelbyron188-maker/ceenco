"use client";
import { useState } from "react";
import { createAuthClient } from "better-auth/react";
const client = createAuthClient();

export default function Password() {
  const [message, setMessage] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = new FormData(form);
    const res = await client.changePassword({ currentPassword: String(d.get("old")), newPassword: String(d.get("new")), revokeOtherSessions: true });
    setMessage(res.error ? res.error.message ?? "Could not change password." : "Password changed.");
    if (!res.error) form.reset();
  }
  return (
    <form onSubmit={submit} className="grid gap-3">
      <input name="old" type="password" placeholder="Current password" required className="rounded-xl border p-3" />
      <input name="new" type="password" placeholder="New password (12+ characters)" required minLength={12} className="rounded-xl border p-3" />
      {message && <p role="status">{message}</p>}
      <button className="btn">Change password</button>
    </form>
  );
}
