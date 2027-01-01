import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "English Learning App",
    short_name: "Belajar Inggris",
    lang: "id",
    start_url: "/dashboard",
    display: "standalone",
    theme_color: "#2446cc",
    background_color: "#f8f7f2",
    icons: [192, 512].map(size => ({
      src: `/icon-${size}.png`, sizes: `${size}x${size}`, type: "image/png",
    })),
  };
}
