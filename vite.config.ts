import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    watch: {
      // Chiedo a Vite di ignorare db.json perché il server lo riscrive a ogni salvataggio.
      ignored: ['**/db.json']
    }
  }
})