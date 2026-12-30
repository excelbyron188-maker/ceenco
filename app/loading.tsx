"use client";
import { useText } from "@/components/Text";
export default function Loading() { const t = useText(); return <p role="status" className="loading">{t.gn_loading}</p>; }
