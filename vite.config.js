import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),

    VitePWA({
      registerType: "prompt",

      injectRegister: "auto",

      includeAssets: ["logo.png", "retro-card.png", "apple-touch-icon.png"],

      manifest: {
        id: "/",

        name: "21 — Blackjack Trainer",

        short_name: "21",

        description:
          "Applicazione personale per lo studio del conteggio delle carte.",

        lang: "it",

        theme_color: "#000000",

        background_color: "#000000",

        display: "standalone",

        orientation: "portrait-primary",

        start_url: "/",

        scope: "/",

        icons: [
          {
            src: "/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
        ],
      },

      workbox: {
        cleanupOutdatedCaches: true,

        globPatterns: ["**/*.{js,css,html,svg,png,ico,webp,woff2}"],

        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,

        navigateFallback: "/index.html",
      },

      devOptions: {
        enabled: false,
      },
    }),
  ],
});
