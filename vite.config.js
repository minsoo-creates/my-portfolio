import { defineConfig, loadEnv } from "vite";
import process from "node:process";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import purchases from "./netlify/functions/purchases.mjs";
import { reportingWindow } from "./netlify/functions/website-views.mjs";

function websiteViewsPreview() {
  return {
    name: "website-views-preview",
    configureServer(server) {
      server.middlewares.use("/.netlify/functions/website-views", (request, response, next) => {
        if (request.method !== "GET" && request.method !== "POST") return next();
        const url = new URL(request.url, "http://localhost");
        if (request.method === "POST" && !url.searchParams.has("summary")) {
          response.writeHead(204).end();
          return;
        }

        const counts = [18, 28, 23, 37, 31, 54, 42];
        const { completedDates, nextUpdateAt } = reportingWindow();
        const days = completedDates.map((date, index) => ({ date, views: counts[index] }));
        response.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
        response.end(JSON.stringify({ days, nextUpdateAt, preview: true }));
      });
    },
  };
}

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
    plugins: [react(), tailwindcss(), purchasePreview(), websiteViewsPreview()],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes("/src/components/liquid-glass/")) return "liquid-glass";
          },
        },
      },
    },
    server: {
      port: 3000,
      open: true, // opens browser automatically
      proxy: {
        "/.netlify/functions/token-activity": {
          target: "https://minsooku.netlify.app",
          changeOrigin: true,
        },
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
