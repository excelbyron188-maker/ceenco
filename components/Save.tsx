"use client";
import { useFormStatus } from "react-dom";
export default function Save({ label = "Save changes" }: { label?: string }) {
  const { pending } = useFormStatus();
  return <div className="dock"><button className="btn primary" disabled={pending}>{pending ? "Saving…" : label}</button></div>;
}
