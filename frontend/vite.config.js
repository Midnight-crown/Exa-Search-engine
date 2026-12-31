import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const API_HOST = process.env.VITE_DEV_API_HOST || "127.0.0.1";
const API_PORT = process.env.VITE_DEV_API_PORT || "8000";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: `http://${API_HOST}:${API_PORT}`,
        changeOrigin: true,
      },
    },
  },
});
