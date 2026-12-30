import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { missing } from "@/lib/env";

export async function guard() {
  if (missing.length || !(await auth.api.getSession({ headers: await headers() }))) redirect("/admin/login");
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
