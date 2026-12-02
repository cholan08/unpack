import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);

/**
 * The Playground's React runtime. Learner code runs in a sandboxed iframe with no access to this
 * page, so it can't share our bundled React: it loads React's own browser builds instead, served
 * from our origin at /vendor/*.js (in dev from node_modules, in the build as plain files).
 * The development builds, on purpose: their warnings ("each child needs a key") are the lesson.
 */
function playgroundVendor(): Plugin {
  const pkg = (name: string) => dirname(require.resolve(`${name}/package.json`));
  const files: Record<string, string> = {
    'vendor/react.js': join(pkg('react'), 'umd/react.development.js'),
    'vendor/react-dom.js': join(pkg('react-dom'), 'umd/react-dom.development.js'),
  };
  return {
    name: 'playground-vendor',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const file = files[(req.url ?? '').split('?')[0].replace(/^\//, '')];
        if (!file) return next();
        res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        res.end(readFileSync(file));
      });
    },
    generateBundle() {
      for (const [fileName, file] of Object.entries(files)) this.emitFile({ type: 'asset', fileName, source: readFileSync(file) });
    },
  };
}

export default defineConfig({
  plugins: [react(), playgroundVendor()],
  // /api/tutor is served by `npm run dev:server`; set TUTOR_API if it runs on another port
  server: { port: 5280, strictPort: true, proxy: { '/api': process.env.TUTOR_API ?? 'http://localhost:3001' } },
  preview: { port: 5281, strictPort: true },
  build: {
    rollupOptions: {
      output: {
        // vendor code changes rarely: separate chunks stay cached between content updates
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          // the two tools' heavy parts: only fetched when the Playground or the Planner opens
          // (checked first: "@xyflow/react/" would otherwise match the react rule below)
          if (id.includes('sucrase')) return 'sucrase';
          if (id.includes('@xyflow')) return 'xyflow';
          if (/[\\/](react|react-dom|react-router|scheduler)[\\/]/.test(id)) return 'react';
          if (id.includes('motion') || id.includes('framer')) return 'motion';
          if (id.includes('prism-react-renderer')) return 'prism';
          if (id.includes('lucide-react')) return 'icons';
        },
      },
    },
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
});
