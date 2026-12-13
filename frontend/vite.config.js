import http from "node:http";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const ONE_DAY_MS = 24 * 60 * 60 * 1000; // 86,400,000 ms

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
        timeout: ONE_DAY_MS,
        proxyTimeout: ONE_DAY_MS,
        agent: new http.Agent({
          keepAlive: false,
        }),
        configure: (proxy) => {
          proxy.on("error", (err, _req, _res) => {
            console.log("[Vite Proxy Error]:", err.message);
          });
        },
      },
    },
  },
});
