/// <reference types="vitest" />
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // 環境変数を読み込み
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [
      react(),
      {
        name: 'local-material-guides',
        apply: 'serve',
        configureServer(server): void {
          const base = server.config.base
          server.middlewares.use(async (req, res, next) => {
            const url = req.url?.split('?')[0]
            if (!url?.startsWith(base + 'learn/')) return next()
            try {
              const { renderGuides } = await server.ssrLoadModule(
                '/src/guides/render.tsx'
              )
              const pages = renderGuides(base + 'src/index.css?direct')
              const page = pages.get(
                url.slice(base.length).replace(/\/$/, '/index.html')
              )
              if (!page) return next()
              res.setHeader('Content-Type', 'text/html; charset=utf-8')
              res.end(page)
            } catch (err) {
              next(err)
            }
          })
        },
      },
    ],
    base: env.VITE_BASE_PATH || '/',
    server: {
      port: 5174,
      open: true,
    },
    build: {
      outDir: 'dist',
      assetsDir: 'assets',
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: './src/test/setup.ts',
    },
  }
})
