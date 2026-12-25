import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

export default defineConfig(() => {
  const firebaseConfigPath = path.resolve(__dirname, 'firebase-applet-config.json');
  let localFirebaseConfig: Record<string, string> = {};
  if (fs.existsSync(firebaseConfigPath)) {
    try {
      localFirebaseConfig = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf-8')) as Record<string, string>;
    } catch {
      localFirebaseConfig = {};
    }
  }
  const resolvedFirebaseConfig = {
    projectId: process.env.VITE_FIREBASE_PROJECT_ID || localFirebaseConfig.projectId || '',
    appId: process.env.VITE_FIREBASE_APP_ID || localFirebaseConfig.appId || '',
    apiKey: process.env.VITE_FIREBASE_API_KEY || localFirebaseConfig.apiKey || '',
    authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN || localFirebaseConfig.authDomain || '',
    firestoreDatabaseId:
      process.env.VITE_FIREBASE_DATABASE_ID || localFirebaseConfig.firestoreDatabaseId || '',
    storageBucket:
      process.env.VITE_FIREBASE_STORAGE_BUCKET || localFirebaseConfig.storageBucket || '',
    messagingSenderId:
      process.env.VITE_FIREBASE_MESSAGING_SENDER_ID || localFirebaseConfig.messagingSenderId || '',
    measurementId:
      process.env.VITE_FIREBASE_MEASUREMENT_ID || localFirebaseConfig.measurementId || '',
  };

  return {
    define: {
      __TUMAINI_FIREBASE_CONFIG__: JSON.stringify(resolvedFirebaseConfig),
    },
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [
          'icon.svg',
          'icon-maskable.svg',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
        ],
        manifest: {
          id: '/',
          name: 'TUMAINI — Services de confiance RDC',
          short_name: 'TUMAINI',
          description:
            'Trouvez un fundi vérifié près de chez vous dans les 26 provinces de la RDC, en français, lingala, swahili, tshiluba et kikongo.',
          lang: 'fr',
          theme_color: '#0B7A3E',
          background_color: '#F4F7F5',
          display: 'standalone',
          orientation: 'portrait',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: 'pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: 'pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: 'pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2,jpg}'],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      fs: {
        deny: [
          '.env',
          '.env.*',
          'firebase-applet-config.json',
          'firestore.rules',
          'firebase-blueprint.json',
          'security_spec.md',
          'server.ts',
          'bun.lock',
          'package-lock.json',
          '.git',
        ],
      },
    },
  };
});
