"use client";
import { useEffect } from "react";
// Shared behaviour for bottom sheets: tap outside to close, and close once a message is sent.
export default function Sheets() {
  useEffect(() => {
    let outside = false; // a text selection dragged out of the sheet must not close it
    const isOutside = (e: PointerEvent) => e.target instanceof HTMLDialogElement && e.clientY < e.target.getBoundingClientRect().top;
    const down = (e: PointerEvent) => { outside = isOutside(e); };
    const up = (e: PointerEvent) => { if (outside && isOutside(e)) (e.target as HTMLDialogElement).close(); };
    const sent = (e: Event) => (e.target as HTMLElement).closest<HTMLDialogElement>("dialog.sheet")?.close();
    document.addEventListener("pointerdown", down);
    document.addEventListener("pointerup", up);
    document.addEventListener("submit", sent);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("pointerup", up);
      document.removeEventListener("submit", sent);
    };
  }, []);
  return null;
}
