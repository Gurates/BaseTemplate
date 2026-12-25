import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { applicationApi, conferenceMetadata } from './server/vite-plugins.ts';

export default defineConfig({
  plugins: [react(), conferenceMetadata(), applicationApi()],
  // Fontlar data: olarak gömülürse CSP engeller.
  build: { assetsInlineLimit: 0 },
  server: {
    port: 5173,
    cors: false,
    fs: { deny: ['**/.env*', '**/.git/**', '**/server/**', '**/scripts/**', '**/netlify/**', '**/tests/**', '**/*.{pem,key,crt,sql}'] },
  },
});
