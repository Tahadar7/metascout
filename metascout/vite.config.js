import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// One offline HTML file: everything (code, fonts, data) is inlined.
export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile()],
  server: { fs: { allow: ['..'] } },
  build: { assetsInlineLimit: 100000000, chunkSizeWarningLimit: 4000 },
})
