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
        server.middlewares.use('/api/cards', async (req, res) => {
          const { default: handler } = await server.ssrLoadModule('/api/cards.ts')
          await handler(req, res)
        })
      },
    },
  ],
}))
