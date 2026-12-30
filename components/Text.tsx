"use client";
import { createContext, useContext } from "react";
const Context = createContext<Record<string, string>>({});
export const useText = () => useContext(Context);
export default function TextProvider({ value, children }: { value: Record<string, string>; children: React.ReactNode }) {
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
