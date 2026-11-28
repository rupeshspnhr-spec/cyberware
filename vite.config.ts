import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  const isDesktop = process.env.ELECTRON_BUILD === 'true';
  return {
    base: isDesktop ? './' : '/cyberaware/',
    plugins: [
      react(),
      tailwindcss(),
      // Middleware that provides a local REST API for the website to read & write to
      // the shared user database (~/.cyberaware/shared_database.json)
      {
        name: 'cyberaware-shared-db-middleware',
        configureServer(server) {
          const dbDir = path.join(os.homedir(), '.cyberaware');
          const dbFile = path.join(dbDir, 'shared_database.json');

          function ensureDir() {
            if (!fs.existsSync(dbDir)) {
              try {
                fs.mkdirSync(dbDir, { recursive: true });
              } catch {}
            }
          }

          server.middlewares.use('/__cyberaware_api/db', (req, res) => {
            ensureDir();

            if (req.method === 'GET') {
              try {
                if (fs.existsSync(dbFile)) {
                  const content = fs.readFileSync(dbFile, 'utf8');
                  res.setHeader('Content-Type', 'application/json');
                  return res.end(content);
                }
              } catch (e) {
                console.warn('Error reading shared db in dev server:', e);
              }
              res.setHeader('Content-Type', 'application/json');
              return res.end(
                JSON.stringify({
                  users: [],
                  histories: {},
                  preferences: {},
                  learningProgress: {},
                  lastUpdated: new Date().toISOString(),
                })
              );
            }

            if (req.method === 'POST') {
              let body = '';
              req.on('data', (chunk) => {
                body += chunk;
              });
              req.on('end', () => {
                try {
                  fs.writeFileSync(dbFile, body, 'utf8');
                  res.setHeader('Content-Type', 'application/json');
                  return res.end(JSON.stringify({ success: true }));
                } catch (e) {
                  res.statusCode = 500;
                  res.setHeader('Content-Type', 'application/json');
                  return res.end(JSON.stringify({ error: String(e) }));
                }
              });
              return;
            }

            res.statusCode = 405;
            res.end();
          });
        },
      },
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
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
