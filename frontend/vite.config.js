import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const apiTarget = process.env.API_PROXY_TARGET || 'http://localhost:4000';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    watch: {
      usePolling: process.env.VITE_POLLING === 'true',
    },
    proxy: {
      '/api': apiTarget,
      '/uploads': apiTarget,
    },
  },
});
