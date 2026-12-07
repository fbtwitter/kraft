import { SITE_URL } from "./site.config.mjs";
// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import react from "@astrojs/react";
import mdx from "@astrojs/mdx";
import vercel from "@astrojs/vercel";
import tailwindcss from "@tailwindcss/vite";
import icon from "astro-icon";

export default defineConfig({
  site: SITE_URL,
  integrations: [
    icon({
      include: {
        lucide: [
          "moon",
          "sun",
          "github",
          "globe",
          "arrow-left",
          "arrow-up-right",
          "arrow-right",
          "arrow-down",
          "mouse",
          "chevron-down",
        ],
      },
    }),
    mdx(),
    react(),
  ],
  adapter: vercel(),
  fonts: [
    {
      name: "Newsreader",
      cssVariable: "--font-display",
      provider: fontProviders.google(),
      weights: ["300 700"],
      styles: ["normal", "italic"],
      fallbacks: ["Georgia", "serif"],
      optimizedFallbacks: true,
    },
    {
      name: "Geist",
      cssVariable: "--font-body",
      provider: fontProviders.google(),
      weights: [300, 400, 500, 600],
      styles: ["normal"],
      fallbacks: ["system-ui", "sans-serif"],
      optimizedFallbacks: true,
    },
    {
      name: "Geist Mono",
      cssVariable: "--font-mono",
      provider: fontProviders.google(),
      weights: [400, 500],
      styles: ["normal"],
      fallbacks: ["ui-monospace", "monospace"],
      optimizedFallbacks: true,
    },
    {
      name: "Outfit",
      cssVariable: "--font-outfit",
      provider: fontProviders.google(),
      weights: [400, 700],
      styles: ["normal"],
      fallbacks: ["Arial", "sans-serif"],
      optimizedFallbacks: true,
    },
    {
      name: "Bricolage Grotesque",
      cssVariable: "--font-lab",
      provider: fontProviders.google(),
      weights: ["600 800"],
      styles: ["normal"],
      fallbacks: ["system-ui", "sans-serif"],
      optimizedFallbacks: true,
    },
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
