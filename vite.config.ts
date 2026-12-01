import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// `--mode artifact` builds one self-contained preview: every image and font inlined, one JS chunk.
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  ...(mode === 'artifact' && {
    build: {
      outDir: 'dist-artifact',
      assetsInlineLimit: () => true,
      cssCodeSplit: false,
      modulePreload: false,
    },
  }),
}))
