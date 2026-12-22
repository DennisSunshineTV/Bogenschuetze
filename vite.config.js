import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Three.js allein ist größer als die Standard-Warngrenze von 500 kB.
  build: { chunkSizeWarningLimit: 1000 },
})
