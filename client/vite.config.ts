import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // '/api': "http://localhost:5000"
      '/api':
      {
        target: process.env.VITE_DEV_API_PROXY ?? 'http://localhost:3001',
        changeOrigin: true,
        // headers: {
        //   'Access-Control-Allow-Origin': '*',
        //   'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        //   'Access-Control-Allow-Headers': 'Content-Type, Accept',
        // },
      },
    },
  },
});