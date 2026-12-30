import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";
export const dynamic = "force-dynamic";
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { s } = await getContent();
  return {
    name: s.gn_company, short_name: s.gn_short, id: "/", start_url: "/", display: "standalone",
    background_color: "#FAF9F4", theme_color: "#0E2E1E",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
