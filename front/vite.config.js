import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite'
import path from 'path';
import fs from 'fs';

const reactHotToastPath = path.resolve(__dirname, 'node_modules/react-hot-toast');
const shouldUseToastFallback = !fs.existsSync(reactHotToastPath);

export default defineConfig({
  plugins: [react(),tailwindcss()],
  resolve: {
    alias: {
      '@i18n': path.resolve(__dirname, 'src/i18n.js'),
      ...(shouldUseToastFallback
        ? {
            'react-hot-toast': path.resolve(
              __dirname,
              'src/shims/react-hot-toast.js'
            ),
          }
        : {}),
    },
  },
  server: {
    
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.VITE_API_TARGET || 'http://localhost:3000',
        changeOrigin: true,
      },
      '/uploads': {
        target: process.env.VITE_API_TARGET || 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
