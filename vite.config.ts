import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  
  return {
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        manifest: {
          name: env.PWA_NAME || 'SwipeX',
          short_name: env.PWA_SHORT_NAME || 'SwipeX',
          description: env.PWA_DESCRIPTION || 'Tinder-style swiping for Twitter/X posts',
          theme_color: env.PWA_THEME_COLOR || '#6366f1',
          background_color: env.PWA_BACKGROUND_COLOR || '#1f2937',
          start_url: env.PWA_START_URL || '/',
          display: (env.PWA_DISPLAY as any) || 'standalone',
          icons: [
            {
              src: 'icon-192x192.png',
              sizes: '192x192',
              type: 'image/png',
            },
            {
              src: 'icon-512x512.png',
              sizes: '512x512',
              type: 'image/png',
            },
          ],
        },
      }),
    ],
    build: {
      outDir: 'dist',
    },
  };
});