
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';


const developmentCSP = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",

  // Allow Vite development scripts and React Fast Refresh.
  "script-src 'self' 'unsafe-inline'",

  // Allow CSS imported through Vite and development styles.
  "style-src 'self' 'unsafe-inline'",

  // Allow local images, embedded images and HTTPS images.
  "img-src 'self' data: https:",

  // Allow local fonts and embedded fonts.
  "font-src 'self' data:",

  // Allow Vite's WebSocket connection for hot reload.
  "connect-src 'self' ws: wss:",

  "worker-src 'self'"
].join('; ');


export default defineConfig(({ command }) => {
  const config = {
    plugins: [react()]
  };

  if (command === 'serve') {
    const certificate = readFileSync(
      new URL('../cert/localhost.pem', import.meta.url)
    );

    const privateKey = readFileSync(
      new URL('../cert/localhost-key.pem', import.meta.url)
    );

    config.server = {
      host: 'localhost',
      port: 5173,
      strictPort: true,

      https: {
        cert: certificate,
        key: privateKey
      },

      headers: {
        'Content-Security-Policy': developmentCSP
      },

      proxy: {
        '/api': {
          target: 'https://localhost:5000',
          changeOrigin: true,
          secure: false
        }
      }
    };
  }

  return config;
});
