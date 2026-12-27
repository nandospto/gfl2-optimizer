import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: true, // Faz o Vite escutar tanto em IPv4 (127.0.0.1) quanto em IPv6 (::1)
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8080',
        changeOrigin: true,
      },
    },
  },
});
