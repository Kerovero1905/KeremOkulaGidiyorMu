import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  envPrefix: ['VITE_', 'NEXT_PUBLIC_SUPABASE_'],
  server: {
    host: true,
    allowedHosts: true,
  },
})
