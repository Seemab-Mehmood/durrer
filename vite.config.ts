import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Zero-backend static export configuration for GitHub Pages (custom domain or subpath).
// Defaults to './' so assets resolve cleanly on both custom root domains (via public/CNAME)
// and https://<org>.github.io/<repo>/ preview URLs. Override with VITE_BASE_PATH if needed.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_');
  return {
    base: env.VITE_BASE_PATH || './',
    plugins: [react(), tailwindcss()],
    build: {
      outDir: 'dist',
      assetsDir: 'assets',
      sourcemap: false,
    },
  };
});
