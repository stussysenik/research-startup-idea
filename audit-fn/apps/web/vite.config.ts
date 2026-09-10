/// <reference types="vite/client" />
import { defineConfig } from 'vite'
import analog from '@analogjs/platform'
import unoCSS from 'unocss/vite'

export default defineConfig({
  plugins: [analog({ jit: true, ssr: false }), unoCSS()],
  server: {
    port: 4300,
  },
})
