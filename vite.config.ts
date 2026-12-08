/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { offline } from './build/offline.ts'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), offline()],
  test: { environment: 'node' },
})
