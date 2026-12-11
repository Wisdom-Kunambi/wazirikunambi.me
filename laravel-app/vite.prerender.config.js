import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// Build-time page rendering; see resources/js/prerender.jsx.
export default defineConfig({
    base: '/build/',
    publicDir: false,
    plugins: [react(), tailwindcss()],
    resolve: { alias: { '@': resolve(import.meta.dirname, 'resources/js') } },
    esbuild: { jsx: 'automatic' },
    ssr: { noExternal: [/^gsap/] },
    build: {
        ssr: 'resources/js/prerender.jsx',
        target: 'node20',
        outDir: 'node_modules/.prerender',
        emptyOutDir: true,
        rollupOptions: { output: { entryFileNames: 'prerender.mjs' } },
    },
});
