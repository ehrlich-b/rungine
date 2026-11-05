import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { fileURLToPath } from 'node:url';

export default defineConfig(({ mode }) => {
  const controller = mode === 'controller';
  return {
    publicDir: false,
    resolve: { alias: { 'chess.js': fileURLToPath(new URL('./node_modules/chess.js/dist/esm/chess.js', import.meta.url)) } },
    // Content hashes keep the standalone asset identical across checkout paths.
    plugins: [
      svelte({ emitCss: false, compilerOptions: { discloseVersion: false, cssHash: ({ css, hash }) => `svelte-${hash(css)}` } }),
      {
        name: 'private-viewer-scope',
        // esbuild can prepend helpers outside Rollup's IIFE during renderChunk.
        // Wrap the final output so those helpers also stay private to the asset.
        generateBundle(_options, bundle) {
          if (controller) return;
          for (const chunk of Object.values(bundle)) {
            if (chunk.type === 'chunk') chunk.code = `(function(){\n${chunk.code}\n})();\n`;
          }
        },
      },
    ],
    // Escape PGN parser whitespace literals so generated code has no trailing whitespace.
    esbuild: { supported: { 'template-literal': false } },
    build: {
      minify: 'esbuild',
      outDir: controller ? '../web/embed' : '../web/viewer', emptyOutDir: false, target: 'es2020',
      lib: { entry: fileURLToPath(new URL(controller ? '../web/embed/controller.ts' : '../web/viewer/src/index.ts', import.meta.url)), name: 'RungineViewer', formats: [controller ? 'es' : 'iife'], fileName: () => controller ? 'controller.js' : 'rungine-viewer.js' },
      rollupOptions: { output: { inlineDynamicImports: true, banner: '/*! Third-party licenses: chess.js (BSD-2-Clause)\n\nCopyright (c) 2025, Jeff Hlywa (jhlywa@gmail.com)\nAll rights reserved.\n\nRedistribution and use in source and binary forms, with or without\nmodification, are permitted provided that the following conditions are met:\n\n1. Redistributions of source code must retain the above copyright notice,\n   this list of conditions and the following disclaimer.\n2. Redistributions in binary form must reproduce the above copyright notice,\n   this list of conditions and the following disclaimer in the documentation\n   and/or other materials provided with the distribution.\n\nTHIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"\nAND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE\nIMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE\nARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE\nLIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR\nCONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF\nSUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS\nINTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN\nCONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)\nARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE\nPOSSIBILITY OF SUCH DAMAGE.\n\n\nSvelte (MIT)\n\nCopyright (c) 2016-2025 [Svelte Contributors](https://github.com/sveltejs/svelte/graphs/contributors)\n\nPermission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.\n */' } },
    },
  };
});
