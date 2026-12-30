"use client";
// Stops an oversized photo before it is sent, so the admin does not lose what they typed.
export default function PhotoInput({ name }: { name: string }) {
  return <input type="file" name={name} accept="image/*" onChange={(e) => {
    const input = e.currentTarget;
    input.setCustomValidity((input.files?.[0]?.size ?? 0) > 4_000_000 ? "Choose a photo under 4 MB." : "");
    input.reportValidity();
  }} />;
}
