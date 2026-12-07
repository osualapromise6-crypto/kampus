import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The hosted preview runs behind an HTTPS proxy (e2b.app) and needs the HMR
// socket pointed at :443/wss. On a normal machine that same setting breaks
// hot reload, so only apply it when the proxy env var is present.
const HOSTED = !!process.env.KAMPUS_HOSTED;

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    open: !HOSTED, // pop the browser open automatically when run locally
    ...(HOSTED
      ? { strictPort: true, allowedHosts: true, cors: true, hmr: { clientPort: 443, protocol: 'wss' } }
      : {}),
  },
  preview: {
    host: true,
    port: 4173,
    ...(HOSTED ? { allowedHosts: true } : {}),
  },
});
