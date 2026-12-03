import { defineConfig } from "vite";
export default defineConfig({
  server: {
    proxy: {
      "/api/discord": {
        target: "http://localhost:8888",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/discord/, "/.netlify/functions/discord"),
      },
    },
  },
});
