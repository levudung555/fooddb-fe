import path from "path";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:8090",
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on("proxyReq", (proxyReq) => {
            // Bỏ Origin cross-origin khi chuyển tiếp dev local để tránh Backend trả 403 Invalid CORS request.
            proxyReq.removeHeader("origin");
          });
        },
      },
      "/oauth2": {
        target: "http://localhost:8090",
        changeOrigin: true,
      },
      "/login/oauth2": {
        target: "http://localhost:8090",
        changeOrigin: true,
      },
    },
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
    css: true,
    fileParallelism: false,
  },
});
