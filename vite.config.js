import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

const apiProxy = { '/api': 'http://127.0.0.1:8090' };

export default defineConfig({
  plugins: [react()],
  base: '/',
  server: {
    proxy: apiProxy,
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', resolve('backend/**')] },
  },
  preview: { proxy: apiProxy },
});
