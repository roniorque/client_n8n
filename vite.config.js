import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: [
      'staging-ai-publisher.myshorefamily.com',      
      'staging-ai-publisher-be.myshorefamily.com'    
    ],
  },
})
