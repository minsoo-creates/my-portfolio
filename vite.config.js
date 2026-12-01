import { defineConfig, loadEnv } from "vite";
import process from "node:process";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import purchases from "./netlify/functions/purchases.mjs";

function purchasePreview() {
  return {
    name: "purchase-preview",
    configureServer(server) {
      server.middlewares.use("/.netlify/functions/purchases", async (request, response, next) => {
        if (request.method !== "GET" || request.url !== "/") return next();
        const result = await purchases();
        response.writeHead(result.status, Object.fromEntries(result.headers));
        response.end(await result.text());
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const { PURCHASES_FEED_URL } = loadEnv(mode, process.cwd(), "PURCHASES_FEED_URL");
  if (PURCHASES_FEED_URL) process.env.PURCHASES_FEED_URL ??= PURCHASES_FEED_URL;

  return {
    plugins: [react(), tailwindcss(), purchasePreview()],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    server: {
      port: 3000,
      open: true, // opens browser automatically
      proxy: {
        "/.netlify/functions/instagram": {
          target: "https://minsooku.netlify.app",
          changeOrigin: true,
        },
        "/.netlify/functions/playlist": {
          target: "https://minsooku.netlify.app",
          changeOrigin: true,
        },
      },
    },
  };
});
