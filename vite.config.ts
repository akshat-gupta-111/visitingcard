import { execFile } from 'node:child_process'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    {
      name: 'local-directory',
      apply: 'serve',
      configureServer(server) {
        Object.assign(
          process.env,
          loadEnv(mode, process.cwd(), [
            'EDITOR_KEY',
            'ADMIN_PASSWORD',
            'SESSION_SECRET',
            'BLOB_READ_WRITE_TOKEN',
          ]),
        )
        server.middlewares.use('/api/team-pdf', async (req, res, next) => {
          if (req.method !== 'GET') return next()
          try {
            const { read } = await server.ssrLoadModule('/api/cards.ts')
            const snapshot = await read()
            const renderer = execFile(
              process.platform === 'win32' ? 'python' : 'python3',
              ['api/team-pdf.py'],
              { encoding: 'buffer', maxBuffer: 5 * 1024 * 1024 },
              (error, pdf) => {
                if (error) return next(error)
                res.setHeader('Content-Type', 'application/pdf')
                res.setHeader(
                  'Content-Disposition',
                  'attachment; filename="Daksh-Dynamics-Team.pdf"',
                )
                res.setHeader('Cache-Control', 'private, no-store')
                res.end(pdf)
              },
            )
            renderer.stdin?.on('error', next)
            renderer.stdin?.end(JSON.stringify(snapshot))
          } catch (error) {
            next(error)
          }
        })
        server.middlewares.use('/api/cards', async (req, res) => {
          const { default: handler } = await server.ssrLoadModule('/api/cards.ts')
          await handler(req, res)
        })
      },
    },
  ],
}))
