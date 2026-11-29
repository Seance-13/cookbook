import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// During dev, the React app runs on 5173 and proxies API calls to the Express
// server on 3001. In production the Express server serves the built files.
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    allowedHosts: true,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
  preview: {
    host: true,
    port: 4173,
    allowedHosts: true,
  },
});
