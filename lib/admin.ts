import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "ceenco_admin";
const SESSION_SECONDS = 60 * 60 * 24 * 7;

function configured() {
  return Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD);
}

function signature(expires: string) {
  return createHmac("sha256", process.env.ADMIN_PASSWORD || "")
    .update(`${process.env.ADMIN_EMAIL || ""}:${expires}`)
    .digest("hex");
}

export async function isAdminAuthenticated() {
  if (!configured()) return false;
  const value = (await cookies()).get(COOKIE)?.value || "";
  const [expires, supplied] = value.split(".");
  if (!expires || !supplied || Number(expires) < Math.floor(Date.now() / 1000)) return false;
  const expected = signature(expires);
  const a = Buffer.from(supplied);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function loginAdmin(email: string, password: string) {
  if (!configured()) return false;
  const digest = (value: string) => createHash("sha256").update(value).digest();
  const emailOk = timingSafeEqual(digest(email.trim().toLowerCase()), digest(process.env.ADMIN_EMAIL!.trim().toLowerCase()));
  const passwordOk = timingSafeEqual(digest(password), digest(process.env.ADMIN_PASSWORD!));
  if (!emailOk || !passwordOk) return false;
  const expires = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  (await cookies()).set(COOKIE, `${expires}.${signature(expires)}`, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax",
    path: "/", maxAge: SESSION_SECONDS,
  });
  return true;
}

export async function logoutAdmin() {
  (await cookies()).delete(COOKIE);
}

export async function guard() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
}

const keys = ["CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"] as const;
export const canUpload = () => keys.every((k) => process.env[k]);

/** Signed upload from the server. Returns "" when no file was chosen. */
export async function upload(file: FormDataEntryValue | null): Promise<{ url: string; error?: string }> {
  if (!(file instanceof File) || !file.size) return { url: "" };
  if (!canUpload()) return { url: "", error: "Photo upload is not set up. Add the Cloudinary keys." };
  if (!file.type.startsWith("image/") || file.size > 4_000_000) return { url: "", error: "Choose a photo under 4 MB." };
  const [cloud, key, secret] = keys.map((k) => process.env[k]!);
  const timestamp = String(Math.floor(Date.now() / 1000));
  const body = new FormData();
  body.set("file", file);
  body.set("api_key", key);
  body.set("timestamp", timestamp);
  body.set("folder", "ceenco");
  body.set("signature", createHash("sha1").update(`folder=ceenco&timestamp=${timestamp}${secret}`).digest("hex"));
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body }).catch(() => null);
  const json = res?.ok ? await res.json() : null;
  return json?.secure_url ? { url: json.secure_url } : { url: "", error: "Upload failed. Try again." };
}
