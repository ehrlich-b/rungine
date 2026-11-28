import { defineConfig, searchForWorkspaceRoot } from 'vite';
import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  plugins: [svelte()],
  server: {
    // Tournament replay uses the same standalone viewer in dev and in the build.
    fs: {
      allow: [
        searchForWorkspaceRoot(process.cwd()),
        fileURLToPath(new URL('../web/viewer/rungine-viewer.js', import.meta.url)),
      ],
    },
  },
  build: {
    outDir: 'dist/build',
    emptyOutDir: true,
    target: 'esnext',
  },
});
