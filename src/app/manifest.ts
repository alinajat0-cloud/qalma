import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Qalma",
    short_name: "Qalma",
    description: "Learn Islam clearly. Remember what you learn.",
    start_url: "/",
    display: "standalone",
    background_color: "#1F1F1D",
    theme_color: "#0F4D3C",
    icons: [
      {
        src: "/brand/qalma-app-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/brand/qalma-app-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
