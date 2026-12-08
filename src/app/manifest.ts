import type { MetadataRoute } from "next";

/** Lets customers "Add to Home Screen" today; a stepping stone to the native apps. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "King's Tech Haven",
    short_name: "KTH",
    description: "Genuine gadgets with warranty. Big Tech. Big Possibilities.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#00084F",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
