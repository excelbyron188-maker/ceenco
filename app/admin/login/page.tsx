import { redirect } from "next/navigation";
import { loginAdmin, isAdminAuthenticated } from "@/lib/admin";

export const dynamic = "force-dynamic";

async function signIn(data: FormData) {
  "use server";
  const email = String(data.get("email") ?? "");
  const password = String(data.get("password") ?? "");
  if (await loginAdmin(email, password)) redirect("/admin");
  redirect("/admin/login?error=1");
}

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await isAdminAuthenticated()) redirect("/admin");
  const { error } = await searchParams;
  return (
    <form action={signIn} className="fields">
      <h1>Admin login</h1>
      <p>Sign in to manage the Ceenco website.</p>
      {error && <p role="alert">Email or password is incorrect. Please try again.</p>}
      <label htmlFor="email">Admin email</label>
      <input id="email" name="email" type="email" autoComplete="username" required className="rounded-xl border p-3" />
      <label htmlFor="password">Admin password</label>
      <input id="password" name="password" type="password" autoComplete="current-password" required className="rounded-xl border p-3" />
      <button className="btn primary">Log in</button>
    </form>
  );
}
