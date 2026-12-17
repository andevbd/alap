import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// npm run build → dist/ (minified bundle, view-source-এ শুধু
// /assets/index-[hash].js দেখা যাবে, Kaynat IT-এর সাইটের মতো)
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    proxy: {
      '/api': 'http://localhost:3000'
    }
  }
});
