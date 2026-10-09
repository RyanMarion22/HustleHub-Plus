import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'
import { Agent } from 'node:https'

export default defineConfig(({ command }) => {
  const config = {
    plugins: [react()],
  }

  // Local certificates are needed only when running the dev server.
  if (command === 'serve') {
    const certificate = readFileSync(
      new URL('../cert/localhost.pem', import.meta.url)
    )

    const privateKey = readFileSync(
      new URL('../cert/localhost-key.pem', import.meta.url)
    )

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
          secure: true,
          agent: new Agent({
            ca: certificate,
          }),
        },
      },
    }
  }

  return config
})