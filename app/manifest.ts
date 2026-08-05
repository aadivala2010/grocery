import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Groceries",
    short_name: "Groceries",
    description: "A shared grocery list for the whole family — live on every phone.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f7f6",
    theme_color: "#f6f7f6",
    orientation: "portrait-primary",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
