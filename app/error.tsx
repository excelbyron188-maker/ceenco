"use client";
import { useText } from "@/components/Text";
export default function Error({ reset }: { reset: () => void }) {
  const t = useText();
  return (<><h1>{t.gn_error_title}</h1><p>{t.gn_error_text}</p><button className="btn" onClick={reset}>{t.gn_retry}</button></>);
}
