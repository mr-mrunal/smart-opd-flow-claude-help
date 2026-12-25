import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// Forward API requests to the Express backend during local development.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: { '/api': 'http://localhost:3001' } }
});
