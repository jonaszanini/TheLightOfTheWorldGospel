import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build as viteBuild } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const appSrcDir = path.join(rootDir, 'app-src');
const appDistDir = path.join(rootDir, 'app-dist');
const publicDir = path.join(rootDir, 'public');
const sharedSrcDir = path.join(publicDir, 'assets', 'shared');
const gamesSrcDir = path.join(publicDir, 'assets', 'games');
const playLearnSrcDir = path.join(publicDir, 'assets', 'play-learn');
const staticSrcDir = path.join(appSrcDir, 'public-static');

const GAME_SLUGS = ['good-shepherd', 'boat-of-peace', 'follow-the-star'];

const BRAND_FILES = [
    { src: path.join(publicDir, 'android-chrome-192x192.png'), destName: 'android-chrome-192x192.png' },
    { src: path.join(publicDir, 'android-chrome-512x512.png'), destName: 'android-chrome-512x512.png' },
    { src: path.join(publicDir, 'apple-touch-icon.png'), destName: 'apple-touch-icon.png' },
    { src: path.join(publicDir, 'favicon-32x32.png'), destName: 'favicon-32x32.png' },
    { src: path.join(publicDir, 'images', 'logo.svg'), destName: 'logo.svg' },
    { src: path.join(publicDir, 'images', 'logo-badge.svg'), destName: 'logo-badge.svg' },
    { src: path.join(publicDir, 'images', 'logo-square-1024.png'), destName: 'logo-square-1024.png' },
];

function ensureExists(targetPath, label) {
    if (!fs.existsSync(targetPath)) {
        throw new Error(`Missing required ${label}: ${path.relative(rootDir, targetPath)}`);
    }
}

function copyDirRecursive(srcDir, destDir) {
    fs.mkdirSync(destDir, { recursive: true });
    for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
        const srcPath = path.join(srcDir, entry.name);
        const destPath = path.join(destDir, entry.name);
        if (entry.isDirectory()) {
            copyDirRecursive(srcPath, destPath);
        } else if (entry.isFile()) {
            fs.copyFileSync(srcPath, destPath);
        }
    }
}

function rewriteCopiedGameAssetPaths(gamesDestDir) {
    let rewrittenFiles = 0;
    let rewrittenMatches = 0;

    for (const slug of GAME_SLUGS) {
        const slugDir = path.join(gamesDestDir, slug);
        for (const entry of fs.readdirSync(slugDir, { withFileTypes: true })) {
            if (!entry.isFile() || !entry.name.endsWith('.js')) {
                continue;
            }
            const filePath = path.join(slugDir, entry.name);
            const original = fs.readFileSync(filePath, 'utf8');
            let fileMatches = 0;
            // Rewrite only string-literal leading '/assets/games/ (or "/assets/games/ or `/assets/games/)
            // inside the COPIED app-dist JS files so MP3s and sprites resolve relatively in Capacitor & static hosts.
            const updated = original.replace(/(['"`])\/assets\/games\//g, (match, quote) => {
                fileMatches += 1;
                return `${quote}./assets/games/`;
            });

            if (fileMatches > 0 && updated !== original) {
                fs.writeFileSync(filePath, updated, 'utf8');
                rewrittenFiles += 1;
                rewrittenMatches += fileMatches;
            }
        }
    }

    return { rewrittenFiles, rewrittenMatches };
}

function collectBundleStats(dir) {
    let fileCount = 0;
    let totalBytes = 0;

    function walk(currentDir) {
        for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
            const fullPath = path.join(currentDir, entry.name);
            if (entry.isDirectory()) {
                walk(fullPath);
            } else if (entry.isFile()) {
                fileCount += 1;
                totalBytes += fs.statSync(fullPath).size;
            }
        }
    }

    walk(dir);
    return { fileCount, totalBytes };
}

function formatBytes(bytes) {
    if (bytes < 1024) {
        return `${bytes} B`;
    }
    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function verifyOutput() {
    const requiredPaths = [
        'index.html',
        'manifest.webmanifest',
        'sw.js',
        'assets/shared/api-client.js',
        'assets/shared/entitlements.js',
        'assets/shared/platform-bridge.js',
        'assets/shared/play-learn-catalog.js',
        ...BRAND_FILES.map((item) => path.posix.join('assets/brand', item.destName)),
        // Good Shepherd
        'assets/games/good-shepherd/ui.js',
        'assets/games/good-shepherd/engine.js',
        'assets/games/good-shepherd/renderer.js',
        'assets/games/good-shepherd/levels.js',
        'assets/games/good-shepherd/minimap.js',
        'assets/games/good-shepherd/audio.js',
        'assets/games/good-shepherd/game.css',
        'assets/games/good-shepherd/cover.jpg',
        'assets/games/good-shepherd/intro.mp3',
        'assets/games/good-shepherd/bgm-1.mp3',
        'assets/games/good-shepherd/bgm-2.mp3',
        // Boat of Peace
        'assets/games/boat-of-peace/ui.js',
        'assets/games/boat-of-peace/engine.js',
        'assets/games/boat-of-peace/renderer.js',
        'assets/games/boat-of-peace/levels.js',
        'assets/games/boat-of-peace/audio.js',
        'assets/games/boat-of-peace/game.css',
        'assets/games/boat-of-peace/cover.jpg',
        'assets/games/boat-of-peace/intro.mp3',
        'assets/games/boat-of-peace/bgm-1.mp3',
        'assets/games/boat-of-peace/bgm-2.mp3',
        'assets/games/boat-of-peace/bgm-3.mp3',
        'assets/games/boat-of-peace/bgm-4.mp3',
        // Follow the Star
        'assets/games/follow-the-star/ui.js',
        'assets/games/follow-the-star/engine.js',
        'assets/games/follow-the-star/renderer.js',
        'assets/games/follow-the-star/levels.js',
        'assets/games/follow-the-star/audio.js',
        'assets/games/follow-the-star/game.css',
        'assets/games/follow-the-star/cover.jpg',
        'assets/games/follow-the-star/intro.mp3',
        'assets/games/follow-the-star/bgm-1.mp3',
        'assets/games/follow-the-star/bgm-2.mp3',
        'assets/games/follow-the-star/bgm-3.mp3',
        'assets/games/follow-the-star/bgm-4.mp3',
    ];

    const missing = requiredPaths.filter((relPath) => !fs.existsSync(path.join(appDistDir, relPath)));
    if (missing.length > 0) {
        throw new Error(`Bundle verification failed. Missing files in app-dist/:\n  - ${missing.join('\n  - ')}`);
    }

    // Verify no copied game JS file still has absolute '/assets/games/ paths
    for (const slug of GAME_SLUGS) {
        const audioPath = path.join(appDistDir, 'assets', 'games', slug, 'audio.js');
        const content = fs.readFileSync(audioPath, 'utf8');
        if (/['"`]\/assets\/games\//.test(content)) {
            throw new Error(`Unrewritten absolute /assets/games/ path remained in app-dist/assets/games/${slug}/audio.js`);
        }
        if (!content.includes(`./assets/games/${slug}/intro.mp3`)) {
            throw new Error(`Expected relative ./assets/games/${slug}/intro.mp3 path in app-dist/assets/games/${slug}/audio.js`);
        }
    }

    // Verify Play & Learn production asset count (124), transparent PNG coloring sheets (10), and ZERO _answer spoiler files in app-dist/
    const playLearnDistDir = path.join(appDistDir, 'assets', 'play-learn');
    ensureExists(playLearnDistDir, 'Play & Learn assets directory in app-dist');
    const playLearnStats = collectBundleStats(playLearnDistDir);
    if (playLearnStats.fileCount !== 124) {
        throw new Error(`Expected 124 Play & Learn production files in app-dist/assets/play-learn/, found ${playLearnStats.fileCount}`);
    }

    const coloringDistDir = path.join(playLearnDistDir, 'coloring-studio');
    const coloringFiles = fs.readdirSync(coloringDistDir);
    const pngSheets = coloringFiles.filter((name) => name.endsWith('_sheet.png'));
    const legacySvgSheets = coloringFiles.filter((name) => name.endsWith('_sheet.svg'));
    if (pngSheets.length !== 10) {
        throw new Error(`Expected 10 transparent PNG coloring sheets in app-dist/assets/play-learn/coloring-studio/, found ${pngSheets.length}`);
    }
    if (legacySvgSheets.length > 0) {
        throw new Error(`Legacy SVG coloring sheets should not be bundled in app-dist/: ${legacySvgSheets.join(', ')}`);
    }

    function assertNoAnswerSpoilers(dir) {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const fullPath = path.join(dir, entry.name);
            if (entry.isDirectory()) {
                assertNoAnswerSpoilers(fullPath);
            } else if (/_answer\b/i.test(entry.name)) {
                throw new Error(`Spoiler answer image leaked into app-dist/: ${path.relative(appDistDir, fullPath)}`);
            }
        }
    }
    assertNoAnswerSpoilers(appDistDir);
}

async function main() {
    const startTime = Date.now();

    ensureExists(path.join(appSrcDir, 'index.html'), 'app entry HTML');
    ensureExists(sharedSrcDir, 'shared core directory');
    ensureExists(staticSrcDir, 'app public-static directory');

    // 1. Clean app-dist/
    fs.rmSync(appDistDir, { recursive: true, force: true });
    fs.mkdirSync(appDistDir, { recursive: true });

    // 2. Run Vite build with vite.app.config.js into app-dist/
    console.log('[build:app] Building standalone SPA with vite.app.config.js...');
    await viteBuild({
        configFile: path.join(rootDir, 'vite.app.config.js'),
        logLevel: 'info',
    });

    // 3. Copy public/assets/shared/ -> app-dist/assets/shared/
    const sharedDestDir = path.join(appDistDir, 'assets', 'shared');
    copyDirRecursive(sharedSrcDir, sharedDestDir);
    console.log('[build:app] Copied public/assets/shared/ -> app-dist/assets/shared/');

    // 4. Copy all 3 games -> app-dist/assets/games/
    const gamesDestDir = path.join(appDistDir, 'assets', 'games');
    for (const slug of GAME_SLUGS) {
        const srcSlugDir = path.join(gamesSrcDir, slug);
        ensureExists(srcSlugDir, `game directory (${slug})`);
        copyDirRecursive(srcSlugDir, path.join(gamesDestDir, slug));
    }
    console.log(`[build:app] Copied ${GAME_SLUGS.length} games -> app-dist/assets/games/`);

    // 5. Rewrite leading '/assets/games/ -> './assets/games/ ONLY inside copied app-dist game JS files
    const { rewrittenFiles, rewrittenMatches } = rewriteCopiedGameAssetPaths(gamesDestDir);
    console.log(`[build:app] Rewrote ${rewrittenMatches} asset URLs across ${rewrittenFiles} copied game JS files (public/assets/games untouched)`);

    // 5b. Copy Play & Learn assets (120 optimized files; zero _answer sheets)
    ensureExists(playLearnSrcDir, 'Play & Learn source directory');
    copyDirRecursive(playLearnSrcDir, path.join(appDistDir, 'assets', 'play-learn'));
    console.log('[build:app] Copied public/assets/play-learn/ -> app-dist/assets/play-learn/');

    // 6. Copy brand icons -> app-dist/assets/brand/
    const brandDestDir = path.join(appDistDir, 'assets', 'brand');
    fs.mkdirSync(brandDestDir, { recursive: true });
    for (const item of BRAND_FILES) {
        ensureExists(item.src, `brand asset (${item.destName})`);
        fs.copyFileSync(item.src, path.join(brandDestDir, item.destName));
    }
    console.log(`[build:app] Copied ${BRAND_FILES.length} brand assets -> app-dist/assets/brand/`);

    // 7. Copy app-src/public-static/* -> app-dist/
    copyDirRecursive(staticSrcDir, appDistDir);
    console.log('[build:app] Copied app-src/public-static/ -> app-dist/');

    // 8. Verify all expected files exist and print summary
    verifyOutput();
    const { fileCount, totalBytes } = collectBundleStats(appDistDir);
    const elapsedSec = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log(`[build:app] Verified app-dist/ bundle: ${fileCount} files, ${formatBytes(totalBytes)} total (${elapsedSec}s)`);
}

main().catch((error) => {
    console.error('[build:app] Build failed:', error.message || error);
    process.exit(1);
});
