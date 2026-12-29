import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Samvaad — AI Audio Studio & Voice Lab",
    short_name: "Samvaad",
    description:
      "Turn any topic, PDF, or news article into an interactive two-host podcast in 11 Indian languages.",
    start_url: "/studio",
    display: "standalone",
    background_color: "#F8F4EE",
    theme_color: "#C8552D",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
    share_target: {
      action: "/studio",
      method: "GET",
      params: {
        title: "title",
        text: "text",
        url: "url",
      },
    },
  };
}
