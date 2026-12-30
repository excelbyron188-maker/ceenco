import { createHash, timingSafeEqual } from "node:crypto";
import { notFound, redirect } from "next/navigation";
import { auth, db } from "@/lib/auth";
import { eq } from "drizzle-orm";
import { user } from "@/db/schema";
import { missing } from "@/lib/env";

export const dynamic = "force-dynamic";
const locked = async () => (await db.select({ id: user.id }).from(user).limit(1)).length > 0;

const digest = (v: string) => createHash("sha256").update(v).digest();
const same = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));

async function create(data: FormData) {
  "use server";
  const get = (k: string) => String(data.get(k) ?? "");
  if (missing.length || (await locked())) notFound();
  if (!same(get("token"), process.env.SETUP_TOKEN!)) redirect("/setup?error=1");
  if (get("password").length < 12) notFound();
  const ctx = await auth.$context;
  const hash = await ctx.password.hash(get("password"));
  const u = await ctx.internalAdapter.createUser({ name: get("name"), email: get("email").toLowerCase(), emailVerified: true });
  try {
    await ctx.internalAdapter.linkAccount({ userId: u.id, providerId: "credential", accountId: u.id, password: hash });
  } catch (e) {
    await db.delete(user).where(eq(user.id, u.id)); // do not lock setup with a half-made account
    throw e;
  }
  redirect("/admin/login");
}

export default async function Setup({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  if (missing.length) return <p>Add these keys first: {missing.join(", ")}</p>;
  if (await locked()) notFound();
  return (
    <form action={create} className="fields">
      <h1>Create admin account</h1>
      {error && <p role="alert">Wrong setup token. Check .env.local.</p>}
      {[["name", "text", "Your name"], ["email", "email", "Email"], ["password", "password", "Password (12+ characters)"], ["token", "password", "Setup token"]].map(([n, t, l]) => (
        <input key={n} name={n} type={t} placeholder={l} required minLength={n === "password" ? 12 : undefined} className="rounded-xl border p-3" />
      ))}
      <button className="btn primary">Create account</button>
    </form>
  );
}
