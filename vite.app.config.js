import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const appSrcDir = path.resolve(__dirname, 'app-src');
const appDistDir = path.resolve(__dirname, 'app-dist');
const sharedAssetsDir = path.resolve(__dirname, 'public/assets/shared');
const playLearnComponentsDir = path.resolve(__dirname, 'resources/js/Components/PlayLearn');
const langDir = path.resolve(__dirname, 'lang');
const tailwindAppConfigPath = path.resolve(appSrcDir, 'tailwind.app.config.js');

export default defineConfig({
    root: appSrcDir,
    base: './',
    publicDir: false,
    plugins: [react()],
    resolve: {
        alias: {
            '@shared': sharedAssetsDir,
            '@playlearn': playLearnComponentsDir,
            '@app': appSrcDir,
            '@lang': langDir,
        },
    },
    css: {
        postcss: {
            plugins: [
                tailwindcss({ config: tailwindAppConfigPath }),
                autoprefixer(),
            ],
        },
    },
    build: {
        outDir: appDistDir,
        emptyOutDir: true,
        assetsDir: 'assets/app',
        sourcemap: false,
        target: 'es2020',
        rollupOptions: {
            input: path.resolve(appSrcDir, 'index.html'),
        },
    },
});
