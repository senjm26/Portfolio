import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { siteConfig } from "@/data/site";

// Share card for the site: the About section's portrait beside who I am and what I'm
// looking for. Without it, link previews pick the first large photo on the page.
export const alt = `${siteConfig.name}, ${siteConfig.discipline} at ${siteConfig.school}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const portrait = await readFile(join(process.cwd(), "public/images/portrait1.jpg"));
  const src = `data:image/jpeg;base64,${portrait.toString("base64")}`;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#f3f4f6", fontFamily: "sans-serif" }}>
        {/* 3:4 portrait at full height */}
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={src} width={472} height={630} style={{ objectFit: "cover" }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flex: 1, padding: "0 64px", borderLeft: "10px solid #ff7a2e" }}>
          <div style={{ display: "flex", fontSize: 96, fontWeight: 700, color: "#15171a", lineHeight: 1 }}>{siteConfig.name}</div>
          <div style={{ display: "flex", fontSize: 44, color: "#15171a", marginTop: 28, lineHeight: 1.2 }}>{siteConfig.discipline}</div>
          <div style={{ display: "flex", fontSize: 40, color: "#3c3f44", marginTop: 8, lineHeight: 1.2 }}>{siteConfig.school}</div>
          <div style={{ display: "flex", fontSize: 36, color: "#1f5fae", fontWeight: 700, marginTop: 40, lineHeight: 1.25 }}>
            {siteConfig.seeking}
          </div>
        </div>
      </div>
    ),
    size
  );
}
