import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    commonjsOptions: {
      // Fix for react-leaflet-draw importing leaflet-draw
      transformMixedEsModules: true,
    }
  }
})
