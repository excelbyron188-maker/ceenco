"use client";
import { useText } from "@/components/Text";
import { useEffect, useState } from "react";
export default function Offline() {
  const t = useText();
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    if (process.env.NODE_ENV === "production") navigator.serviceWorker?.register("/sw.js").catch(() => {});
    const update = () => setOffline(!navigator.onLine);
    update();
    addEventListener("online", update);
    addEventListener("offline", update);
    return () => { removeEventListener("online", update); removeEventListener("offline", update); };
  }, []);
  return offline ? <div role="status" className="fixed inset-x-0 top-0 z-40 bg-[var(--ink)] p-2 pt-[max(8px,env(safe-area-inset-top))] text-center text-sm text-white">{t.gn_offline}</div> : null;
}
