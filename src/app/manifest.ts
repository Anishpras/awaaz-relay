import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/app",
    name: "Awaaz Relay",
    short_name: "Awaaz",
    start_url: "/app",
    scope: "/",
    display: "standalone",
    theme_color: "#22274b",
    background_color: "#fafaff",
    description:
      "Read captions, speak a typed reply or show large text offline. Your words. Your timing.",
    icons: [
      { src: "/awaaz-192.png", sizes: "192x192", type: "image/png" },
      { src: "/awaaz-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/awaaz-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
