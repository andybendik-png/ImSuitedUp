import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const isSingleFile = process.env.SINGLEFILE === '1';

export default defineConfig({
  base: process.env.GITHUB_PAGES === '1' ? '/ImSuitedUp/' : '/',
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: true,
  },
  build: {
    cssCodeSplit: !isSingleFile,
    rollupOptions: {
      output: isSingleFile
        ? {
            inlineDynamicImports: true,
            format: 'iife',
            entryFileNames: 'assets/bundle.js',
            assetFileNames: 'assets/[name][extname]',
          }
        : {
            manualChunks: {
              three: ['three', '@react-three/fiber', '@react-three/drei'],
              firebase: ['firebase/app', 'firebase/auth', 'firebase/firestore'],
            },
          },
    },
  },
});
