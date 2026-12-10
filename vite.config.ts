import { defineConfig } from 'vite'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

type CatalogRequest = IncomingMessage & { query: Record<string, string> }
type CatalogResponse = Pick<ServerResponse, 'setHeader'> & {
  status: (code: number) => CatalogResponse
  json: (body: unknown) => CatalogResponse
}

const localCatalogApi = (): Plugin => ({
  name: 'local-catalog-api',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const url = new URL(req.url ?? '/', 'http://localhost')
      if (url.pathname !== '/api/catalog' || req.method !== 'GET') return next()

      try {
        const { default: handler } = await server.ssrLoadModule('/api/catalog.mjs') as {
          default: (request: CatalogRequest, response: CatalogResponse) => Promise<void>
        }
        const response: CatalogResponse = {
          setHeader: (name, value) => res.setHeader(name, value),
          status(code) {
            res.statusCode = code
            return this
          },
          json(body) {
            res.setHeader('Content-Type', 'application/json; charset=utf-8')
            res.end(JSON.stringify(body))
            return this
          },
        }
        await handler(Object.assign(req, { query: Object.fromEntries(url.searchParams) }), response)
      } catch (error) {
        next(error instanceof Error ? error : new Error(String(error)))
      }
    })
  },
})

// `--mode artifact` builds one self-contained preview: every image and font inlined, one JS chunk.
export default defineConfig(({ mode }) => ({
  plugins: [localCatalogApi(), react(), tailwindcss()],
  ...(mode === 'artifact' && {
    build: {
      outDir: 'dist-artifact',
      assetsInlineLimit: () => true,
      cssCodeSplit: false,
      modulePreload: false,
    },
  }),
}))
