import fs from "node:fs";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    mode === "ghpages" && {
      name: "copy-spa-404",
      closeBundle() {
        if (fs.existsSync("dist/index.html")) {
          fs.copyFileSync("dist/index.html", "dist/404.html");
        }
      },
    },
  ].filter(Boolean),
  base: "/Trang_Ca_Nhan/",
  ...(mode === "ghpages"
    ? {
        define: {
          "import.meta.env.VITE_MAPBOX_TOKEN": JSON.stringify(""),
        },
      }
    : {}),
}));
