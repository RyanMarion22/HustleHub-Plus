
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';

export default defineConfig(({ command }) => {
  const config = {
    plugins: [react()],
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
        key: privateKey,
      },

      proxy: {
        '/api': {
          target: 'https://localhost:5000',
          changeOrigin: true,

          // Local development only: allow the backend's
          // self-signed HTTPS certificate.
          secure: false,
        },
      },
    };
  }

  return config;
});
