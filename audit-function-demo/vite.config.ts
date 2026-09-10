import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { reactInspector } from './vite-plugin-react-inspector'

export default defineConfig({
  plugins: [react(), reactInspector()],
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
})
