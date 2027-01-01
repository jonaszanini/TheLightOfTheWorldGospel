/**
 * The Boat of Peace — 2D Storybook Gouache Watercolor Renderer
 *
 * Pure standalone ES module (zero external dependencies, zero CDN URLs).
 * Warm gouache watercolor aesthetic with crisp espresso ink outlines (#2B1D14).
 *
 * Export:
 *   createBoatRenderer(canvas) -> { resize(cssWidth, cssHeight), render(snapshot) }
 */

const LOGICAL_W = 1280;
const LOGICAL_H = 720;

const INK = '#2B1D14';
const CREAM = '#FAF5EA';
const PARCHMENT = '#FBF3E0';
const GOLD_BRIGHT = '#FFF6D6';
const GOLD_LIGHT = '#FFE599';
const GOLD = '#FFD166';
const GOLD_DEEP = '#E09F3E';
const TERRACOTTA = '#C96F4B';
const WOOD_LIGHT = '#B6763E';
const WOOD_MID = '#8C5832';
const WOOD_DARK = '#5E371C';
const OLIVE_LIGHT = '#8A9B64';
const OLIVE_DARK = '#5C6F42';

const TAU = Math.PI * 2;

const THEMES = {
    1: {
        id: 1,
        sky: ['#F7DC88', '#F0B954', '#E09F3E'],
        horizonHaze: 'rgba(255, 240, 194, 0.36)',
        celestial: 'sun',
        celestialX: 0.72,
        celestialY: 0.80,
        sunColor: '#FFF3C4',
        sunRim: '#F7C95C',
        sunGlow: 'rgba(255, 232, 160, 0.42)',
        sunRays: false,
        starCount: 0,
        cloudTop: '#FFF6E2',
        cloudBottom: '#F2CFA0',
        cloudInk: 'rgba(43, 29, 20, 0.22)',
        hillFar: '#9DA673',
        hillNear: '#738556',
        hillTuft: '#5A6B42',
        hillInk: 'rgba(43, 29, 20, 0.48)',
        water: ['#5D8AA8', '#4E7A97', '#426D89'],
        waveCrest: 'rgba(250, 245, 234, 0.25)',
        waveShadow: 'rgba(40, 68, 88, 0.22)',
        reflection: 'rgba(255, 232, 163, 0.50)',
        foregroundEdge: '#54663E',
        vignette: 'rgba(43, 29, 20, 0.14)',
        rainColor: 'rgba(230, 240, 250, 0.35)',
        ambientNight: 0,
        fishBody: '#8BC0C8',
        fishBelly: '#E3F3F4',
    },
    2: {
        id: 2,
        sky: ['#7B8FB2', '#4B6987', '#355570'],
        horizonHaze: 'rgba(173, 192, 214, 0.22)',
        celestial: 'moon',
        celestialX: 0.76,
        celestialY: 0.36,
        moonColor: '#F5EFE0',
        moonGlow: 'rgba(225, 234, 246, 0.28)',
        moonOpacity: 0.74,
        starCount: 16,
        cloudTop: '#A1B2C9',
        cloudBottom: '#5E728D',
        cloudInk: 'rgba(43, 29, 20, 0.24)',
        hillFar: '#5D7582',
        hillNear: '#3E5563',
        hillTuft: '#2E424F',
        hillInk: 'rgba(24, 34, 44, 0.52)',
        water: ['#3E6582', '#325672', '#294963'],
        waveCrest: 'rgba(218, 232, 246, 0.20)',
        waveShadow: 'rgba(20, 38, 54, 0.26)',
        reflection: 'rgba(225, 236, 250, 0.28)',
        foregroundEdge: '#2B3E4B',
        vignette: 'rgba(18, 28, 40, 0.24)',
        rainColor: 'rgba(214, 230, 248, 0.38)',
        ambientNight: 0.22,
        fishBody: '#6E9CB0',
        fishBelly: '#C7E0E8',
    },
    3: {
        id: 3,
        sky: ['#182A3E', '#263F59', '#355570'],
        horizonHaze: 'rgba(82, 114, 148, 0.20)',
        celestial: 'moon',
        celestialX: 0.78,
        celestialY: 0.32,
        moonColor: '#FFF3D1',
        moonGlow: 'rgba(255, 243, 209, 0.30)',
        moonOpacity: 1.0,
        starCount: 48,
        cloudTop: '#415973',
        cloudBottom: '#283C52',
        cloudInk: 'rgba(15, 23, 34, 0.36)',
        hillFar: '#2B4257',
        hillNear: '#1D3042',
        hillTuft: '#142433',
        hillInk: 'rgba(12, 20, 30, 0.62)',
        water: ['#1F3850', '#193046', '#14273A'],
        waveCrest: 'rgba(176, 205, 232, 0.16)',
        waveShadow: 'rgba(8, 18, 28, 0.34)',
        reflection: 'rgba(255, 243, 209, 0.28)',
        foregroundEdge: '#152333',
        vignette: 'rgba(10, 18, 28, 0.34)',
        rainColor: 'rgba(196, 222, 248, 0.36)',
        ambientNight: 0.46,
        fishBody: '#527B96',
        fishBelly: '#A9CBDC',
    },
    4: {
        id: 4,
        sky: ['#E8A2A2', '#F4D06F', '#FAF5EA'],
        horizonHaze: 'rgba(255, 248, 224, 0.46)',
        celestial: 'sun',
        celestialX: 0.74,
        celestialY: 0.88,
        sunColor: '#FFF8DE',
        sunRim: '#F9D37B',
        sunGlow: 'rgba(255, 236, 178, 0.50)',
        sunRays: true,
        starCount: 0,
        cloudTop: '#FFF7EF',
        cloudBottom: '#F2C2BA',
        cloudInk: 'rgba(43, 29, 20, 0.18)',
        hillFar: '#88AA84',
        hillNear: '#628562',
        hillTuft: '#4C6B4C',
        hillInk: 'rgba(43, 29, 20, 0.42)',
        water: ['#5BA8A6', '#4C9697', '#3D8386'],
        waveCrest: 'rgba(250, 245, 234, 0.28)',
        waveShadow: 'rgba(34, 80, 84, 0.20)',
        reflection: 'rgba(255, 243, 209, 0.54)',
        foregroundEdge: '#4A694B',
        vignette: 'rgba(66, 44, 30, 0.10)',
        rainColor: 'rgba(235, 246, 250, 0.32)',
        ambientNight: 0,
        fishBody: '#7DC3BE',
        fishBelly: '#EBF8F6',
    },
};

// Deterministic hash in [0, 1) for stars, clouds, rain, and hill props.
function hash01(seed) {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
}

function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
}

function easeOutCubic(t) {
    const inv = 1 - clamp(t, 0, 1);
    return 1 - inv * inv * inv;
}

function getTheme(chapterId) {
    return THEMES[chapterId] || THEMES[1];
}

// Precomputed deterministic sky stars.
const SKY_STARS = Array.from({ length: 48 }, (_, i) => ({
    x: hash01(i + 1.13),
    y: 0.06 + hash01(i + 17.7) * 0.72,
    size: 0.75 + hash01(i + 41.3) * 1.45,
    twinkleSpeed: 0.9 + hash01(i + 71.9) * 1.8,
    phase: hash01(i + 97.5) * TAU,
    sparkle: hash01(i + 131.2) > 0.78,
}));

// Precomputed deterministic drifting storybook clouds.
const CLOUD_DEFS = [
    { x: 0.08, y: 0.24, scale: 0.95, speed: 0.020, puffs: 4 },
    { x: 0.28, y: 0.44, scale: 0.72, speed: 0.015, puffs: 3 },
    { x: 0.47, y: 0.21, scale: 1.08, speed: 0.024, puffs: 5 },
    { x: 0.66, y: 0.40, scale: 0.80, speed: 0.018, puffs: 4 },
    { x: 0.84, y: 0.25, scale: 0.90, speed: 0.022, puffs: 4 },
    { x: 0.98, y: 0.46, scale: 0.66, speed: 0.014, puffs: 3 },
];

// Precomputed rain streak seeds.
const RAIN_SEEDS = Array.from({ length: 44 }, (_, i) => ({
    x: hash01(i * 3.1 + 5.7),
    y: hash01(i * 7.3 + 2.1),
    len: 14 + hash01(i * 11.7 + 9.2) * 18,
    speed: 0.68 + hash01(i * 5.9 + 14.3) * 0.36,
    alpha: 0.35 + hash01(i * 2.7 + 21.4) * 0.45,
}));

// Precomputed grand finale sparkles around harbor.
const FINALE_SPARKLES = Array.from({ length: 14 }, (_, i) => ({
    dx: -240 + hash01(i * 4.3 + 1.2) * 320,
    dy: -165 + hash01(i * 6.7 + 3.4) * 210,
    phase: hash01(i * 9.1 + 5.6) * TAU,
    size: 4 + hash01(i * 2.3 + 7.8) * 5,
}));

function drawRoundedRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
}

function drawFourPointSparkle(ctx, x, y, r, color, stroke = false) {
    ctx.beginPath();
    const inner = r * 0.28;
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + inner * 0.35, y - inner * 0.35, x + r, y);
    ctx.quadraticCurveTo(x + inner * 0.35, y + inner * 0.35, x, y + r);
    ctx.quadraticCurveTo(x - inner * 0.35, y + inner * 0.35, x - r, y);
    ctx.quadraticCurveTo(x - inner * 0.35, y - inner * 0.35, x, y - r);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (stroke) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(0.8, r * 0.14);
        ctx.stroke();
    }
}

function drawPlumpStarPath(ctx, outerR, innerR) {
    const points = 5;
    const step = Math.PI / points;
    const verts = [];
    for (let i = 0; i < points * 2; i++) {
        const angle = -Math.PI / 2 + i * step;
        const r = i % 2 === 0 ? outerR : innerR;
        verts.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r });
    }
    ctx.beginPath();
    const last = verts[verts.length - 1];
    ctx.moveTo((last.x + verts[0].x) * 0.5, (last.y + verts[0].y) * 0.5);
    for (let i = 0; i < verts.length; i++) {
        const curr = verts[i];
        const next = verts[(i + 1) % verts.length];
        const midX = (curr.x + next.x) * 0.5;
        const midY = (curr.y + next.y) * 0.5;
        ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
    }
    ctx.closePath();
}

export function createBoatRenderer(canvas, options = {}) {
    const ctx = canvas.getContext('2d');
    const resolveRibbonText = () => {
        if (typeof options?.peaceRibbonText === 'string' && options.peaceRibbonText.trim()) {
            return options.peaceRibbonText.trim();
        }
        if (typeof options?.t === 'function') {
            const key = 'adventures.boat_of_peace.canvas.peace_ribbon';
            const value = options.t(key);
            if (typeof value === 'string' && value.trim() && value !== key) {
                return value.trim();
            }
        }
        return 'Peace, be still!';
    };
    const peaceRibbonText = resolveRibbonText();

    let viewW = 1280;
    let viewH = 720;
    let dpr = 1;
    let waterTop = Math.round(viewH * 0.34);
    let waterBottom = Math.round(viewH * 0.90);
    let waterH = Math.max(1, waterBottom - waterTop);
    let entityScale = 1;

    // Optional offscreen canvases (browser only; gracefully skipped in Node mock tests).
    let maskCanvas = null;
    let maskCtx = null;
    let grainPattern = null;
    let grainReady = false;

    function ensureMaskCanvas() {
        if (typeof document === 'undefined') {
            return null;
        }
        if (!maskCanvas) {
            maskCanvas = document.createElement('canvas');
            maskCtx = maskCanvas.getContext ? maskCanvas.getContext('2d') : null;
        }
        if (!maskCtx) {
            return null;
        }
        const mw = Math.max(1, Math.round(viewW * 0.5));
        const mh = Math.max(1, Math.round(viewH * 0.5));
        if (maskCanvas.width !== mw || maskCanvas.height !== mh) {
            maskCanvas.width = mw;
            maskCanvas.height = mh;
        }
        return { canvas: maskCanvas, ctx: maskCtx, scaleX: mw / viewW, scaleY: mh / viewH };
    }

    function ensureGrainPattern() {
        if (grainReady) {
            return grainPattern;
        }
        grainReady = true;
        if (typeof document === 'undefined' || !ctx.createPattern) {
            return null;
        }
        try {
            const tile = document.createElement('canvas');
            tile.width = 96;
            tile.height = 96;
            const tctx = tile.getContext('2d');
            if (!tctx) {
                return null;
            }
            for (let i = 0; i < 420; i++) {
                const px = hash01(i * 1.9 + 3.1) * 96;
                const py = hash01(i * 4.7 + 8.3) * 96;
                const dark = hash01(i * 7.1 + 1.5) > 0.5;
                tctx.fillStyle = dark ? 'rgba(43, 29, 20, 0.025)' : 'rgba(255, 250, 238, 0.025)';
                tctx.fillRect(px, py, 2, 2);
            }
            grainPattern = ctx.createPattern(tile, 'repeat');
        } catch {
            grainPattern = null;
        }
        return grainPattern;
    }

    function sx(lx) {
        return (lx / LOGICAL_W) * viewW;
    }

    function sy(laneY) {
        return waterTop + laneY * waterH;
    }

    function resize(cssWidth, cssHeight) {
        const w = Math.max(1, Math.round(cssWidth || 1280));
        const h = Math.max(1, Math.round(cssHeight || 720));
        dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2);

        viewW = w;
        viewH = h;
        waterTop = Math.round(viewH * 0.34);
        waterBottom = Math.round(viewH * 0.90);
        waterH = Math.max(1, waterBottom - waterTop);
        entityScale = Math.max(0.58, Math.min(1.22, Math.min(viewW / 1020, viewH / 640)));

        canvas.width = Math.round(viewW * dpr);
        canvas.height = Math.round(viewH * dpr);
        if (canvas.style) {
            canvas.style.width = `${viewW}px`;
            canvas.style.height = `${viewH}px`;
        }
        if (ctx.setTransform) {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
    }

    function drawSky(theme, time) {
        const grad = ctx.createLinearGradient(0, 0, 0, waterTop + 6);
        grad.addColorStop(0, theme.sky[0]);
        grad.addColorStop(0.58, theme.sky[1]);
        grad.addColorStop(1, theme.sky[2]);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, viewW, waterTop + 8);

        // Twinkling deterministic stars for dusk/night skies.
        if (theme.starCount > 0) {
            const count = Math.min(theme.starCount, SKY_STARS.length);
            for (let i = 0; i < count; i++) {
                const st = SKY_STARS[i];
                const px = st.x * viewW;
                const py = st.y * waterTop;
                const twinkle = 0.55 + 0.45 * Math.sin(time * st.twinkleSpeed + st.phase);
                const baseAlpha = theme.id === 2 ? 0.52 : 0.92;
                ctx.save();
                ctx.globalAlpha = baseAlpha * twinkle;
                if (st.sparkle && theme.id === 3) {
                    drawFourPointSparkle(ctx, px, py, st.size * 2.4 * entityScale, GOLD_BRIGHT, false);
                } else {
                    ctx.fillStyle = st.size > 1.7 ? GOLD_LIGHT : '#FFFDF7';
                    ctx.beginPath();
                    ctx.arc(px, py, st.size * Math.max(0.85, entityScale * 0.95), 0, TAU);
                    ctx.fill();
                }
                ctx.restore();
            }
        }

        // Horizon atmospheric haze band.
        const haze = ctx.createLinearGradient(0, waterTop * 0.56, 0, waterTop + 6);
        haze.addColorStop(0, 'rgba(255, 255, 255, 0)');
        haze.addColorStop(1, theme.horizonHaze);
        ctx.fillStyle = haze;
        ctx.fillRect(0, waterTop * 0.56, viewW, waterTop * 0.44 + 6);

        // Celestial body: Sun (Ch1, Ch4) or Crescent Moon (Ch2, Ch3).
        const cx = viewW * theme.celestialX;
        const cy = waterTop * theme.celestialY;
        const baseR = Math.max(22, Math.min(viewW, viewH) * 0.068);

        if (theme.celestial === 'sun') {
            if (theme.sunRays) {
                ctx.save();
                ctx.translate(cx, cy);
                ctx.rotate(time * 0.025);
                const rayCount = 12;
                for (let i = 0; i < rayCount; i++) {
                    const a = (i / rayCount) * TAU;
                    ctx.fillStyle = 'rgba(255, 245, 206, 0.14)';
                    ctx.beginPath();
                    ctx.moveTo(0, 0);
                    ctx.arc(0, 0, baseR * 5.2, a - 0.075, a + 0.075);
                    ctx.closePath();
                    ctx.fill();
                }
                ctx.restore();
            }

            const halo = ctx.createRadialGradient(cx, cy, baseR * 0.4, cx, cy, baseR * 3.8);
            halo.addColorStop(0, theme.sunGlow);
            halo.addColorStop(0.5, 'rgba(255, 232, 160, 0.16)');
            halo.addColorStop(1, 'rgba(255, 232, 160, 0)');
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(cx, cy, baseR * 3.8, 0, TAU);
            ctx.fill();

            ctx.fillStyle = theme.sunColor;
            ctx.strokeStyle = theme.sunRim;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cx, cy, baseR * 0.92, 0, TAU);
            ctx.fill();
            ctx.stroke();
        } else {
            ctx.save();
            ctx.globalAlpha = theme.moonOpacity;
            const halo = ctx.createRadialGradient(cx, cy, baseR * 0.25, cx, cy, baseR * 2.9);
            halo.addColorStop(0, theme.moonGlow);
            halo.addColorStop(1, 'rgba(255, 243, 209, 0)');
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(cx, cy, baseR * 2.9, 0, TAU);
            ctx.fill();

            // Crisp storybook crescent using two intersecting arcs (no composite erase on main canvas).
            const mr = baseR * 0.72;
            ctx.fillStyle = theme.moonColor;
            ctx.beginPath();
            ctx.arc(cx, cy, mr, -Math.PI * 0.62, Math.PI * 0.88, false);
            ctx.quadraticCurveTo(cx + mr * 0.24, cy + mr * 0.16, cx + Math.cos(-Math.PI * 0.62) * mr, cy + Math.sin(-Math.PI * 0.62) * mr);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = 'rgba(43, 29, 20, 0.18)';
            ctx.lineWidth = 1.2;
            ctx.stroke();
            ctx.restore();
        }

        return { celestialX: cx };
    }

    function drawCloudShape(ctx, cx, cy, scale, theme) {
        const w = 112 * scale;
        const h = 34 * scale;
        ctx.save();
        ctx.translate(cx, cy);

        // Build soft puffy storybook silhouette with gentle flat base.
        ctx.beginPath();
        ctx.moveTo(-w * 0.48, h * 0.28);
        ctx.bezierCurveTo(-w * 0.56, h * 0.04, -w * 0.42, -h * 0.34, -w * 0.22, -h * 0.26);
        ctx.bezierCurveTo(-w * 0.16, -h * 0.78, w * 0.16, -h * 0.86, w * 0.22, -h * 0.32);
        ctx.bezierCurveTo(w * 0.42, -h * 0.38, w * 0.56, -h * 0.02, w * 0.48, h * 0.28);
        ctx.quadraticCurveTo(0, h * 0.38, -w * 0.48, h * 0.28);
        ctx.closePath();

        const cg = ctx.createLinearGradient(0, -h * 0.78, 0, h * 0.34);
        cg.addColorStop(0, theme.cloudTop);
        cg.addColorStop(0.68, theme.cloudTop);
        cg.addColorStop(1, theme.cloudBottom);
        ctx.fillStyle = cg;
        ctx.fill();

        ctx.strokeStyle = theme.cloudInk;
        ctx.lineWidth = Math.max(1.1, 1.4 * scale);
        ctx.stroke();

        // Warm top-edge highlight swoosh.
        ctx.beginPath();
        ctx.moveTo(-w * 0.16, -h * 0.34);
        ctx.quadraticCurveTo(0, -h * 0.62, w * 0.16, -h * 0.38);
        ctx.strokeStyle = theme.id === 3 ? 'rgba(205, 224, 244, 0.18)' : 'rgba(255, 255, 255, 0.52)';
        ctx.lineWidth = Math.max(1.5, 2.6 * scale);
        ctx.lineCap = 'round';
        ctx.stroke();

        ctx.restore();
    }

    function drawSkyClouds(theme, scrollOffset, time) {
        const cloudScale = Math.max(0.55, Math.min(1.12, entityScale * 0.96));
        const wrapSpan = viewW + 240 * cloudScale;
        for (let i = 0; i < CLOUD_DEFS.length; i++) {
            const c = CLOUD_DEFS[i];
            const drift = scrollOffset * c.speed + time * (4.5 + i * 0.6);
            const rawX = c.x * wrapSpan - (drift % wrapSpan);
            const px = ((rawX % wrapSpan) + wrapSpan) % wrapSpan - 120 * cloudScale;
            const py = waterTop * c.y + Math.sin(time * 0.35 + i * 1.4) * 3;
            drawCloudShape(ctx, px, py, c.scale * cloudScale, theme);
        }
    }

    function drawDove(ctx, x, y, wingPhase, scale, withOlive = false) {
        const flap = Math.sin(wingPhase);
        const wingLift = flap * 11 * scale;

        ctx.save();
        ctx.translate(x, y);

        // Back wing
        ctx.beginPath();
        ctx.moveTo(-2 * scale, -1 * scale);
        ctx.quadraticCurveTo(-8 * scale, -14 * scale - wingLift * 0.7, 8 * scale, -13 * scale - wingLift * 0.95);
        ctx.quadraticCurveTo(4 * scale, -3 * scale, 3 * scale, 0);
        ctx.closePath();
        ctx.fillStyle = '#EFE7D8';
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(0.9, 1.1 * scale);
        ctx.stroke();

        // Body & tail
        ctx.beginPath();
        ctx.moveTo(-13 * scale, 2 * scale);
        ctx.quadraticCurveTo(-6 * scale, -3 * scale, 6 * scale, -2 * scale);
        ctx.quadraticCurveTo(13 * scale, -2 * scale, 12 * scale, 1.5 * scale);
        ctx.quadraticCurveTo(5 * scale, 6 * scale, -6 * scale, 4 * scale);
        ctx.lineTo(-15 * scale, 6 * scale);
        ctx.closePath();
        ctx.fillStyle = CREAM;
        ctx.fill();
        ctx.stroke();

        // Tiny beak
        ctx.beginPath();
        ctx.moveTo(12 * scale, -0.5 * scale);
        ctx.lineTo(15.5 * scale, 0.8 * scale);
        ctx.lineTo(12 * scale, 2.2 * scale);
        ctx.closePath();
        ctx.fillStyle = GOLD_DEEP;
        ctx.fill();

        // Optional olive sprig (grand finale celebratory touch)
        if (withOlive) {
            ctx.beginPath();
            ctx.moveTo(14.5 * scale, 1.5 * scale);
            ctx.quadraticCurveTo(19 * scale, 4.5 * scale, 21 * scale, 7 * scale);
            ctx.strokeStyle = OLIVE_DARK;
            ctx.lineWidth = Math.max(1, 1.3 * scale);
            ctx.stroke();
            ctx.fillStyle = OLIVE_LIGHT;
            ctx.beginPath();
            ctx.ellipse(18 * scale, 5.2 * scale, 2.5 * scale, 1.2 * scale, -0.4, 0, TAU);
            ctx.fill();
        }

        // Front wing
        ctx.beginPath();
        ctx.moveTo(-3 * scale, 1 * scale);
        ctx.quadraticCurveTo(-11 * scale, -15 * scale + wingLift * 0.85, 6 * scale, -14 * scale + wingLift * 1.15);
        ctx.quadraticCurveTo(3 * scale, -1 * scale, 3 * scale, 2 * scale);
        ctx.closePath();
        ctx.fillStyle = CREAM;
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(0.9, 1.1 * scale);
        ctx.stroke();

        // Eye dot
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(8.8 * scale, -0.4 * scale, Math.max(0.9, 1.0 * scale), 0, TAU);
        ctx.fill();

        ctx.restore();
    }

    function drawAmbientDoves(ambientLife, time, isGrandFinale, harborProgress) {
        const doveScale = Math.max(0.62, entityScale * 0.92);
        if (Array.isArray(ambientLife)) {
            for (let i = 0; i < ambientLife.length; i++) {
                const a = ambientLife[i];
                if (!a || a.type !== 'dove') {
                    continue;
                }
                const px = sx(a.x);
                let py;
                if (typeof a.y === 'number') {
                    py = a.y <= 1.5
                        ? waterTop * (0.14 + a.y * 0.56)
                        : clamp((a.y / LOGICAL_H) * viewH, waterTop * 0.10, waterTop * 0.72);
                } else {
                    py = waterTop * 0.34;
                }
                const phase = typeof a.wingPhase === 'number' ? a.wingPhase : time * 5 + i;
                drawDove(ctx, px, py, phase, doveScale, Boolean(isGrandFinale));
            }
        }

        // Extra celebratory doves gliding near the harbor on Stage 20.
        if (isGrandFinale && harborProgress > 0.15) {
            const count = 3;
            for (let i = 0; i < count; i++) {
                const t = time * 0.5 + i * 2.1;
                const px = viewW * (0.60 + 0.12 * i) + Math.sin(t) * 28 * entityScale;
                const py = waterTop * (0.28 + 0.14 * (i % 2)) + Math.cos(t * 1.2) * 8 * entityScale;
                drawDove(ctx, px, py, time * 5.8 + i * 1.7, doveScale * 0.9, true);
            }
        }
    }

    function drawHillLayer(scrollPx, baseHeight, amp1, amp2, freq1, freq2, fill, stroke, drawTrees, tuftColor) {
        const step = Math.max(12, Math.round(viewW / 48));
        ctx.beginPath();
        ctx.moveTo(0, waterTop + 4);
        for (let x = 0; x <= viewW + step; x += step) {
            const u = x + scrollPx;
            const h = baseHeight + Math.sin(u * freq1) * amp1 + Math.sin(u * freq2 + 1.3) * amp2;
            ctx.lineTo(x, waterTop - Math.max(4, h));
        }
        ctx.lineTo(viewW + step, waterTop + 4);
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();

        // Crisp storybook ink hill contour along the top ridge only.
        ctx.beginPath();
        for (let x = 0; x <= viewW + step; x += step) {
            const u = x + scrollPx;
            const h = baseHeight + Math.sin(u * freq1) * amp1 + Math.sin(u * freq2 + 1.3) * amp2;
            if (x === 0) {
                ctx.moveTo(x, waterTop - Math.max(4, h));
            } else {
                ctx.lineTo(x, waterTop - Math.max(4, h));
            }
        }
        ctx.strokeStyle = stroke;
        ctx.lineWidth = Math.max(1.1, 1.45 * entityScale);
        ctx.stroke();

        // Subtle Galilean olive trees & cypress tufts on near hill.
        if (drawTrees) {
            const spacing = 110;
            const firstIdx = Math.floor(scrollPx / spacing) - 1;
            const lastIdx = firstIdx + Math.ceil(viewW / spacing) + 3;
            for (let idx = firstIdx; idx <= lastIdx; idx++) {
                const seed = hash01(idx * 3.7 + 4.9);
                if (seed < 0.36) {
                    continue;
                }
                const worldX = idx * spacing + (hash01(idx * 5.3 + 1.2) - 0.5) * 44;
                const px = worldX - scrollPx;
                if (px < -30 || px > viewW + 30) {
                    continue;
                }
                const h = baseHeight + Math.sin(worldX * freq1) * amp1 + Math.sin(worldX * freq2 + 1.3) * amp2;
                const py = waterTop - Math.max(4, h);
                const tScale = (0.72 + hash01(idx * 8.1) * 0.45) * entityScale;

                ctx.fillStyle = tuftColor;
                if (seed > 0.78) {
                    // Slender cypress silhouette
                    ctx.beginPath();
                    ctx.ellipse(px, py - 9 * tScale, 3.6 * tScale, 11 * tScale, 0, 0, TAU);
                    ctx.fill();
                } else {
                    // Soft rounded olive tree canopy
                    ctx.beginPath();
                    ctx.ellipse(px, py - 4 * tScale, 9.5 * tScale, 5.5 * tScale, 0, 0, TAU);
                    ctx.fill();
                }
            }
        }
    }

    function drawHills(theme, scrollOffset) {
        // Far hill (0.08x parallax)
        drawHillLayer(
            scrollOffset * 0.08,
            waterTop * 0.16,
            waterTop * 0.085,
            waterTop * 0.042,
            0.0046,
            0.0112,
            theme.hillFar,
            theme.hillInk,
            false,
            theme.hillTuft,
        );

        // Near hill (0.16x parallax)
        drawHillLayer(
            scrollOffset * 0.16,
            waterTop * 0.085,
            waterTop * 0.055,
            waterTop * 0.025,
            0.0074,
            0.0165,
            theme.hillNear,
            theme.hillInk,
            true,
            theme.hillTuft,
        );
    }

    function drawWater(theme, scrollOffset, time, celestialX) {
        // Base sea gradient covering water band through bottom edge of viewport.
        const seaH = viewH - waterTop;
        const grad = ctx.createLinearGradient(0, waterTop, 0, viewH);
        grad.addColorStop(0, theme.water[0]);
        grad.addColorStop(0.55, theme.water[1]);
        grad.addColorStop(1, theme.water[2]);
        ctx.fillStyle = grad;
        ctx.fillRect(0, waterTop, viewW, seaH);

        // Crisp subtle shoreline horizon rule.
        ctx.beginPath();
        ctx.moveTo(0, waterTop);
        ctx.lineTo(viewW, waterTop);
        ctx.strokeStyle = theme.id === 3 ? 'rgba(130, 165, 200, 0.25)' : 'rgba(255, 248, 224, 0.42)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Sparkling sun/moon reflection column on the water surface.
        const shimmerRows = 16;
        ctx.save();
        ctx.fillStyle = theme.reflection;
        for (let i = 0; i < shimmerRows; i++) {
            const frac = i / (shimmerRows - 1);
            const ry = waterTop + 6 + frac * frac * (seaH * 0.88);
            const spread = (18 + frac * 110) * Math.max(0.65, entityScale);
            const sway = Math.sin(time * 2.1 + i * 0.9) * (6 + frac * 14);
            const rw = spread * (0.62 + 0.38 * Math.sin(time * 1.6 + i * 1.7));
            const rh = Math.max(1.8, (1.8 + frac * 4.4) * entityScale);
            ctx.globalAlpha = (0.68 - frac * 0.36) * (0.72 + 0.28 * Math.sin(time * 2.8 + i * 1.3));
            ctx.beginPath();
            ctx.ellipse(celestialX + sway, ry, Math.max(8, rw * 0.5), rh, 0, 0, TAU);
            ctx.fill();
        }
        ctx.restore();

        // 4 layered undulating horizontal wave bands scrolling calmly.
        const bands = [
            { yFrac: 0.16, speed: 0.28, amp: 3.5, freq: 0.015, crestStep: 1.0 },
            { yFrac: 0.38, speed: 0.45, amp: 4.8, freq: 0.012, crestStep: 0.9 },
            { yFrac: 0.62, speed: 0.68, amp: 5.8, freq: 0.010, crestStep: 0.85 },
            { yFrac: 0.85, speed: 0.92, amp: 6.5, freq: 0.0085, crestStep: 0.78 },
        ];
        const seg = Math.max(16, Math.round(viewW / 38));

        for (let b = 0; b < bands.length; b++) {
            const band = bands[b];
            const baseY = waterTop + band.yFrac * waterH;
            const phaseShift = scrollOffset * band.speed + time * (10 + b * 4);

            // Soft trough band fill
            ctx.beginPath();
            ctx.moveTo(0, baseY + band.amp + 22);
            for (let x = 0; x <= viewW + seg; x += seg) {
                const wy = baseY + Math.sin((x + phaseShift) * band.freq + b * 1.8) * band.amp;
                ctx.lineTo(x, wy);
            }
            ctx.lineTo(viewW + seg, baseY + band.amp + 22);
            ctx.closePath();
            ctx.fillStyle = theme.waveShadow;
            ctx.fill();

            // Delicate crest ribbon line
            ctx.beginPath();
            for (let x = 0; x <= viewW + seg; x += seg) {
                const wy = baseY + Math.sin((x + phaseShift) * band.freq + b * 1.8) * band.amp;
                if (x === 0) {
                    ctx.moveTo(x, wy);
                } else {
                    ctx.lineTo(x, wy);
                }
            }
            ctx.strokeStyle = theme.waveCrest;
            ctx.lineWidth = Math.max(1.4, (1.6 + b * 0.45) * entityScale);
            ctx.stroke();
        }

        // Gentle bottom storybook shore framing strip below waterBottom (0.90..1.00).
        ctx.fillStyle = theme.waveShadow;
        ctx.fillRect(0, waterBottom + Math.round(viewH * 0.025), viewW, viewH - waterBottom);
        const edgeGrad = ctx.createLinearGradient(0, waterBottom + 6, 0, viewH);
        edgeGrad.addColorStop(0, 'rgba(0,0,0,0)');
        edgeGrad.addColorStop(1, theme.id === 3 ? 'rgba(10, 20, 30, 0.48)' : 'rgba(28, 46, 56, 0.30)');
        ctx.fillStyle = edgeGrad;
        ctx.fillRect(0, waterBottom + 6, viewW, viewH - waterBottom);
    }

    function drawAmbientFish(ambientLife, theme) {
        if (!Array.isArray(ambientLife)) {
            return;
        }
        for (let i = 0; i < ambientLife.length; i++) {
            const a = ambientLife[i];
            if (!a || a.type !== 'fish') {
                continue;
            }
            const maxAge = Math.max(0.01, a.maxAge || 1.1);
            const age = clamp(a.age || 0, 0, maxAge);
            const t = age / maxAge;
            if (t <= 0 || t >= 1) {
                continue;
            }
            const baseX = sx(a.x);
            const baseY = sy(typeof a.laneY === 'number' ? a.laneY : 0.25);
            const jumpH = (a.jumpHeight || 42) * entityScale;
            const arcY = Math.sin(t * Math.PI) * jumpH;
            const horizOffset = (t - 0.5) * 44 * entityScale;
            const px = baseX + horizOffset;
            const py = baseY - arcY;

            // Surface splash ripple ring
            ctx.save();
            const ringR = (8 + t * 24) * entityScale;
            ctx.globalAlpha = (1 - Math.abs(t - 0.5) * 1.4) * 0.55;
            ctx.strokeStyle = CREAM;
            ctx.lineWidth = Math.max(1, 1.5 * entityScale);
            ctx.beginPath();
            ctx.ellipse(baseX + (t > 0.5 ? 20 * entityScale : -20 * entityScale), baseY, ringR, ringR * 0.28, 0, 0, TAU);
            ctx.stroke();
            ctx.restore();

            // Cute little jumping fish body rotated along parabolic tangent.
            const slope = Math.cos(t * Math.PI) * jumpH * Math.PI;
            const angle = Math.atan2(-slope, 44 * entityScale);
            const s = Math.max(0.65, entityScale * 0.85);

            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(angle);

            // Tail fin
            ctx.beginPath();
            ctx.moveTo(-7 * s, 0);
            ctx.lineTo(-14 * s, -5 * s);
            ctx.lineTo(-14 * s, 5 * s);
            ctx.closePath();
            ctx.fillStyle = theme.fishBody;
            ctx.fill();
            ctx.strokeStyle = INK;
            ctx.lineWidth = Math.max(0.9, 1.1 * s);
            ctx.stroke();

            // Body
            ctx.beginPath();
            ctx.ellipse(0, 0, 9.5 * s, 4.8 * s, 0, 0, TAU);
            ctx.fillStyle = theme.fishBody;
            ctx.fill();
            ctx.stroke();

            // Belly gleam
            ctx.beginPath();
            ctx.ellipse(1 * s, 1.6 * s, 6 * s, 1.8 * s, 0, 0, Math.PI);
            ctx.fillStyle = theme.fishBelly;
            ctx.fill();

            // Eye
            ctx.fillStyle = INK;
            ctx.beginPath();
            ctx.arc(4.8 * s, -1.1 * s, 1.1 * s, 0, TAU);
            ctx.fill();

            ctx.restore();
        }
    }

    function drawLanternGlow(x, y, radius, intensity) {
        if (intensity <= 0.01) {
            return;
        }
        const g = ctx.createRadialGradient(x, y, 2, x, y, radius);
        g.addColorStop(0, `rgba(255, 244, 198, ${clamp(0.72 * intensity, 0, 0.88)})`);
        g.addColorStop(0.28, `rgba(255, 209, 102, ${clamp(0.42 * intensity, 0, 0.62)})`);
        g.addColorStop(0.65, `rgba(240, 175, 68, ${clamp(0.14 * intensity, 0, 0.28)})`);
        g.addColorStop(1, 'rgba(240, 175, 68, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, TAU);
        ctx.fill();
    }

    function drawHarbor(harborProgress, time, isGrandFinale, theme) {
        if (harborProgress <= 0.001) {
            return [];
        }
        const p = easeOutCubic(harborProgress);
        const s = entityScale;
        // Slide smoothly in from the right edge so the dock pier meets the boat gracefully on all widths.
        const shoreWidth = clamp(viewW * 0.28, 125, 360);
        const hs = Math.min(s, Math.max(0.46, shoreWidth / 250));
        const startOffset = viewW + 220 * s;
        const targetShoreX = viewW - shoreWidth * 0.86;
        const shoreX = startOffset + (targetShoreX - startOffset) * p;
        const pierY = sy(0.54);
        const pierLen = Math.max(66 * s, Math.min(195 * s, viewW * 0.20));
        const pierLeft = Math.max(viewW * 0.42, shoreX - pierLen);

        const lanternPosts = [];

        // Warm sandy beach curve
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(shoreX + 40 * hs, waterTop - 16 * hs);
        ctx.quadraticCurveTo(shoreX - 38 * hs, sy(0.24), shoreX - 18 * hs, sy(0.54));
        ctx.quadraticCurveTo(shoreX - 4 * hs, sy(0.84), shoreX + 42 * hs, viewH + 10);
        ctx.lineTo(viewW + 40, viewH + 10);
        ctx.lineTo(viewW + 40, waterTop - 16 * hs);
        ctx.closePath();

        const sandGrad = ctx.createLinearGradient(shoreX - 36 * hs, waterTop, shoreX + 120 * hs, viewH);
        sandGrad.addColorStop(0, theme.id === 3 ? '#7B6852' : '#EFE0BA');
        sandGrad.addColorStop(0.55, theme.id === 3 ? '#5E4E3D' : '#DEC189');
        sandGrad.addColorStop(1, theme.id === 3 ? '#473A2C' : '#C9A76A');
        ctx.fillStyle = sandGrad;
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(1.4, 2 * hs);
        ctx.stroke();

        // Soft shoreline lapping foam ribbon
        ctx.beginPath();
        const foamSway = Math.sin(time * 2.2) * 4 * hs;
        ctx.moveTo(shoreX + 34 * hs + foamSway, waterTop - 6 * hs);
        ctx.quadraticCurveTo(shoreX - 46 * hs + foamSway, sy(0.24), shoreX - 24 * hs + foamSway, sy(0.54));
        ctx.quadraticCurveTo(shoreX - 10 * hs + foamSway, sy(0.84), shoreX + 34 * hs + foamSway, viewH);
        ctx.strokeStyle = theme.id === 3 ? 'rgba(218, 232, 246, 0.25)' : 'rgba(250, 245, 234, 0.65)';
        ctx.lineWidth = Math.max(2, 4 * hs);
        ctx.stroke();

        // Sturdy wooden pier extending leftward into the water
        const deckH = 18 * s;
        const deckTop = pierY - deckH * 0.5;
        const deckW = Math.max(24 * s, shoreX + 24 * hs - pierLeft);

        // Pier water shadow & pilings
        ctx.fillStyle = 'rgba(18, 30, 42, 0.24)';
        ctx.beginPath();
        ctx.ellipse((pierLeft + shoreX) * 0.5, pierY + 26 * s, deckW * 0.52, 14 * s, 0, 0, TAU);
        ctx.fill();

        const pilingCount = 4;
        for (let i = 0; i < pilingCount; i++) {
            const px = pierLeft + 14 * s + (i / (pilingCount - 1)) * (deckW - 32 * s);
            // Ripple at piling base
            ctx.strokeStyle = theme.id === 3 ? 'rgba(218, 232, 246, 0.28)' : 'rgba(250, 245, 234, 0.55)';
            ctx.lineWidth = Math.max(1, 1.5 * s);
            ctx.beginPath();
            ctx.ellipse(px, pierY + 24 * s, 11 * s, 3.6 * s, 0, 0, TAU);
            ctx.stroke();

            // Vertical piling post
            ctx.fillStyle = WOOD_DARK;
            ctx.strokeStyle = INK;
            ctx.lineWidth = Math.max(1.2, 1.8 * s);
            drawRoundedRectPath(ctx, px - 5.5 * s, deckTop - 8 * s, 11 * s, 36 * s, 3 * s);
            ctx.fill();
            ctx.stroke();

            // Piling cap highlight
            ctx.fillStyle = WOOD_LIGHT;
            ctx.fillRect(px - 4 * s, deckTop - 6.5 * s, 8 * s, 3.5 * s);
        }

        // Pier plank deck
        ctx.fillStyle = WOOD_MID;
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(1.3, 2 * s);
        drawRoundedRectPath(ctx, pierLeft, deckTop, deckW, deckH, 4 * s);
        ctx.fill();
        ctx.stroke();

        // Vertical plank seams
        ctx.strokeStyle = 'rgba(43, 29, 20, 0.45)';
        ctx.lineWidth = Math.max(0.9, 1.2 * s);
        for (let px = pierLeft + 14 * s; px < pierLeft + deckW - 8 * s; px += 14 * s) {
            ctx.beginPath();
            ctx.moveTo(px, deckTop + 1.5 * s);
            ctx.lineTo(px, deckTop + deckH - 1.5 * s);
            ctx.stroke();
        }

        // Cozy Galilean flat-roof cottages along the shoreline
        const cottages = [
            { dx: 30, dy: -66, w: 72, h: 56, wall: theme.id === 3 ? '#B6A891' : '#F6EFE1', shade: theme.id === 3 ? '#8C7E68' : '#E0D0B4' },
            { dx: 84, dy: -16, w: 64, h: 50, wall: theme.id === 3 ? '#C2B49B' : '#FAF3E3', shade: theme.id === 3 ? '#93856E' : '#E3D3B6' },
            { dx: 38, dy: 52, w: 60, h: 46, wall: theme.id === 3 ? '#AD9E88' : '#F3E8D2', shade: theme.id === 3 ? '#817360' : '#D9C6A6' },
        ];
        for (let i = 0; i < cottages.length; i++) {
            const c = cottages[i];
            const cx = shoreX + c.dx * hs;
            const cy = pierY + c.dy * hs;
            const cw = c.w * hs;
            const ch = c.h * hs;

            // Main cream stone wall
            ctx.fillStyle = c.wall;
            ctx.strokeStyle = INK;
            ctx.lineWidth = Math.max(1.2, 1.9 * hs);
            drawRoundedRectPath(ctx, cx, cy, cw, ch, 4 * hs);
            ctx.fill();
            ctx.stroke();

            // Side shaded wall strip
            ctx.fillStyle = c.shade;
            ctx.fillRect(cx + cw * 0.72, cy + 2 * hs, cw * 0.26, ch - 4 * hs);

            // Flat terracotta-trimmed roof parapet
            ctx.fillStyle = theme.id === 3 ? '#7D5C46' : '#C98A5B';
            drawRoundedRectPath(ctx, cx - 3 * hs, cy - 6 * hs, cw + 6 * hs, 10 * hs, 3 * hs);
            ctx.fill();
            ctx.stroke();

            // Arched doorway
            ctx.fillStyle = WOOD_DARK;
            ctx.beginPath();
            ctx.moveTo(cx + cw * 0.20, cy + ch);
            ctx.lineTo(cx + cw * 0.20, cy + ch - 18 * hs);
            ctx.arc(cx + cw * 0.30, cy + ch - 18 * hs, cw * 0.10, Math.PI, 0);
            ctx.lineTo(cx + cw * 0.40, cy + ch);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Warm glowing amber window
            const wx = cx + cw * 0.56;
            const wy = cy + ch * 0.34;
            const ww = 13 * hs;
            const wh = 13 * hs;
            drawLanternGlow(wx + ww * 0.5, wy + wh * 0.5, 28 * hs, 0.58 + (theme.id === 3 ? 0.35 : 0));
            ctx.fillStyle = GOLD;
            ctx.strokeStyle = INK;
            ctx.lineWidth = Math.max(1, 1.4 * hs);
            drawRoundedRectPath(ctx, wx, wy, ww, wh, 3 * hs);
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(wx + ww * 0.5, wy);
            ctx.lineTo(wx + ww * 0.5, wy + wh);
            ctx.stroke();
        }

        // Friendly coastal olive tree on the beach above the pier
        const treeX = shoreX + 18 * hs;
        const treeY = pierY - 68 * hs;
        ctx.fillStyle = WOOD_MID;
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(1.2, 1.7 * hs);
        ctx.beginPath();
        ctx.moveTo(treeX - 4 * hs, treeY + 26 * hs);
        ctx.quadraticCurveTo(treeX - 1 * hs, treeY + 10 * hs, treeX + 2 * hs, treeY + 2 * hs);
        ctx.lineTo(treeX + 8 * hs, treeY + 2 * hs);
        ctx.quadraticCurveTo(treeX + 5 * hs, treeY + 14 * hs, treeX + 7 * hs, treeY + 26 * hs);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = theme.id === 3 ? '#3E5A47' : OLIVE_LIGHT;
        ctx.beginPath();
        ctx.ellipse(treeX + 3 * hs, treeY - 4 * hs, 22 * hs, 14 * hs, -0.08, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = theme.id === 3 ? '#2F4637' : OLIVE_DARK;
        ctx.beginPath();
        ctx.ellipse(treeX + 10 * hs, treeY + 1 * hs, 14 * hs, 9 * hs, 0.12, 0, TAU);
        ctx.fill();

        // Two welcoming glowing lantern posts on the pier!
        const postXs = [pierLeft + 14 * s, shoreX - 4 * hs];
        for (let i = 0; i < postXs.length; i++) {
            const px = postXs[i];
            const base = deckTop + 2 * s;
            const top = base - 50 * s;

            ctx.strokeStyle = INK;
            ctx.lineWidth = Math.max(2, 3.2 * s);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(px, base);
            ctx.lineTo(px, top);
            ctx.quadraticCurveTo(px, top - 10 * s, px - 12 * s, top - 6 * s);
            ctx.stroke();

            const lx = px - 12 * s;
            const ly = top + 3 * s;
            const pulse = 0.88 + 0.12 * Math.sin(time * 3.2 + i * 1.9);
            drawLanternGlow(lx, ly, (isGrandFinale ? 72 : 54) * s * pulse, (theme.id === 3 ? 1.0 : 0.72) * pulse);

            // Lantern glass
            ctx.fillStyle = GOLD_BRIGHT;
            ctx.strokeStyle = INK;
            ctx.lineWidth = Math.max(1.1, 1.5 * s);
            drawRoundedRectPath(ctx, lx - 5.5 * s, ly - 7 * s, 11 * s, 14 * s, 3 * s);
            ctx.fill();
            ctx.stroke();

            // Lantern cap
            ctx.fillStyle = WOOD_DARK;
            ctx.beginPath();
            ctx.moveTo(lx - 8 * s, ly - 7 * s);
            ctx.lineTo(lx, ly - 12 * s);
            ctx.lineTo(lx + 8 * s, ly - 7 * s);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            lanternPosts.push({ x: lx, y: ly, r: (isGrandFinale ? 115 : 88) * s });
        }

        // Grand Finale (Stage 20) golden harbor sparkles!
        if (isGrandFinale) {
            for (let i = 0; i < FINALE_SPARKLES.length; i++) {
                const sp = FINALE_SPARKLES[i];
                const tw = Math.sin(time * 2.8 + sp.phase);
                if (tw < -0.25) {
                    continue;
                }
                const gx = shoreX + sp.dx * s;
                const gy = pierY + sp.dy * s;
                ctx.save();
                ctx.globalAlpha = clamp((tw + 0.25) * 0.85, 0, 0.95);
                drawFourPointSparkle(ctx, gx, gy, sp.size * s * (0.7 + 0.35 * tw), GOLD_BRIGHT, false);
                ctx.restore();
            }
        }

        ctx.restore();
        return lanternPosts;
    }

    function drawGoldenStar(star, time, lanternGlow) {
        const s = entityScale * (star.bonus ? 1.18 : 1.0);
        const px = sx(star.x);
        const bob = Math.sin(time * 2.6 + (star.phase || 0)) * 5 * s;
        const py = sy(star.laneY) + bob;
        const rot = Math.sin(time * 1.9 + (star.phase || 0)) * 0.16;
        const pulse = 0.86 + 0.14 * Math.sin(time * 3.4 + (star.phase || 0));

        ctx.save();
        ctx.translate(px, py);

        // Water reflection shimmer right under the star
        ctx.fillStyle = star.bonus ? 'rgba(255, 240, 178, 0.38)' : 'rgba(255, 219, 120, 0.24)';
        ctx.beginPath();
        ctx.ellipse(0, 18 * s - bob * 0.45, 16 * s * pulse, 4.5 * s, 0, 0, TAU);
        ctx.fill();

        // Soft glowing outer halo
        const haloRadius = (star.bonus ? 44 : 30) * s * (0.9 + lanternGlow * 0.35) * pulse;
        const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, haloRadius);
        halo.addColorStop(0, star.bonus ? 'rgba(255, 248, 206, 0.78)' : 'rgba(255, 224, 128, 0.56)');
        halo.addColorStop(0.55, 'rgba(255, 209, 102, 0.20)');
        halo.addColorStop(1, 'rgba(255, 209, 102, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, haloRadius, 0, TAU);
        ctx.fill();

        // Plump 5-point storybook star
        ctx.rotate(rot);
        const outerR = 17.5 * s;
        const innerR = 9.2 * s;
        drawPlumpStarPath(ctx, outerR, innerR);

        const starGrad = ctx.createRadialGradient(-4 * s, -5 * s, 2 * s, 0, 0, outerR * 1.1);
        starGrad.addColorStop(0, GOLD_BRIGHT);
        starGrad.addColorStop(0.45, GOLD);
        starGrad.addColorStop(1, GOLD_DEEP);
        ctx.fillStyle = starGrad;
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(1.3, 2 * s);
        ctx.lineJoin = 'round';
        ctx.stroke();

        // Cute cream specular dot
        ctx.fillStyle = '#FFFDF5';
        ctx.beginPath();
        ctx.arc(-4.2 * s, -4.6 * s, 2.7 * s, 0, TAU);
        ctx.fill();

        // Extra little twinkle spark for bonus stars!
        if (star.bonus) {
            const tw = 0.7 + 0.3 * Math.sin(time * 5.2 + (star.phase || 0));
            drawFourPointSparkle(ctx, outerR * 0.82, -outerR * 0.72, 6.5 * s * tw, GOLD_BRIGHT, false);
        }

        ctx.restore();
        return { x: px, y: py, r: (star.bonus ? 66 : 48) * s };
    }

    function drawWaveObstacle(obs, time, theme) {
        const s = entityScale * clamp((obs.radius || 38) / 38, 0.78, 1.35);
        const px = sx(obs.x);
        const bob = Math.sin(time * 3.0 + (obs.phase || 0)) * 3.5 * s;
        const py = sy(obs.laneY) + bob;

        ctx.save();
        ctx.translate(px, py);
        if (obs.bumped) {
            ctx.globalAlpha = 0.65;
        }

        // Base foam oval shadow
        ctx.fillStyle = theme.id === 3 ? 'rgba(10, 24, 38, 0.45)' : 'rgba(28, 60, 82, 0.30)';
        ctx.beginPath();
        ctx.ellipse(2 * s, 18 * s, 38 * s, 10 * s, 0, 0, TAU);
        ctx.fill();

        // Main curled storybook wave body
        ctx.beginPath();
        ctx.moveTo(-36 * s, 16 * s);
        ctx.quadraticCurveTo(-28 * s, 4 * s, -22 * s, -12 * s);
        ctx.bezierCurveTo(-18 * s, -28 * s, 6 * s, -32 * s, 16 * s, -14 * s);
        ctx.bezierCurveTo(24 * s, 0, 34 * s, 8 * s, 38 * s, 16 * s);
        ctx.quadraticCurveTo(0, 24 * s, -36 * s, 16 * s);
        ctx.closePath();

        const wg = ctx.createLinearGradient(0, -26 * s, 0, 20 * s);
        wg.addColorStop(0, theme.id === 3 ? '#4C7DA6' : '#5EA4CC');
        wg.addColorStop(0.55, theme.id === 3 ? '#2B567D' : '#3C769B');
        wg.addColorStop(1, theme.id === 3 ? '#1C3C59' : '#2C5978');
        ctx.fillStyle = wg;
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(1.4, 2.1 * s);
        ctx.lineJoin = 'round';
        ctx.stroke();

        // Inner swirling crest highlight
        ctx.beginPath();
        ctx.moveTo(-14 * s, 10 * s);
        ctx.quadraticCurveTo(-12 * s, -10 * s, 2 * s, -10 * s);
        ctx.quadraticCurveTo(14 * s, -10 * s, 14 * s, 8 * s);
        ctx.strokeStyle = theme.id === 3 ? 'rgba(182, 214, 242, 0.45)' : 'rgba(224, 244, 255, 0.56)';
        ctx.lineWidth = Math.max(1.6, 2.8 * s);
        ctx.lineCap = 'round';
        ctx.stroke();

        // Scalloped cream foam crest curling forward (left toward boat)
        ctx.fillStyle = CREAM;
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(1.1, 1.6 * s);
        const puffs = [
            { x: -16, y: -16, r: 8.5 },
            { x: -4, y: -23, r: 10 },
            { x: 9, y: -20, r: 7.5 },
            { x: -24, y: -8, r: 5.5 },
        ];
        ctx.beginPath();
        for (let i = 0; i < puffs.length; i++) {
            const p = puffs[i];
            ctx.moveTo((p.x + p.r) * s, p.y * s);
            ctx.arc(p.x * s, p.y * s, p.r * s, 0, TAU);
        }
        ctx.fill();

        // Soft ink arc over foam top
        ctx.beginPath();
        ctx.arc(-4 * s, -22 * s, 11 * s, Math.PI * 1.05, Math.PI * 1.85);
        ctx.stroke();

        // Tiny splashing foam bead
        ctx.fillStyle = CREAM;
        ctx.beginPath();
        ctx.arc(-31 * s, -16 * s, 3 * s, 0, TAU);
        ctx.arc(-26 * s, -24 * s, 2.2 * s, 0, TAU);
        ctx.fill();

        ctx.restore();
    }

    function drawGustObstacle(obs, time, theme) {
        const s = entityScale * clamp((obs.radius || 38) / 38, 0.8, 1.35);
        const px = sx(obs.x);
        const bob = Math.sin(time * 2.4 + (obs.phase || 0)) * 5 * s;
        const py = sy(obs.laneY) + bob;
        const swirl = time * 1.4 + (obs.phase || 0);

        ctx.save();
        ctx.translate(px, py);
        if (obs.bumped) {
            ctx.globalAlpha = 0.55;
        }

        // Translucent pale breeze halo
        const glow = ctx.createRadialGradient(0, -4 * s, 4 * s, 0, -4 * s, 38 * s);
        glow.addColorStop(0, theme.id === 3 ? 'rgba(195, 224, 248, 0.25)' : 'rgba(250, 245, 234, 0.36)');
        glow.addColorStop(1, 'rgba(250, 245, 234, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, -4 * s, 38 * s, 0, TAU);
        ctx.fill();

        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Two gentle swirling wind ribbons
        const ribbonColor = theme.id === 3 ? 'rgba(218, 236, 252, 0.82)' : 'rgba(250, 245, 234, 0.88)';
        const outlineColor = theme.id === 3 ? 'rgba(20, 36, 52, 0.55)' : 'rgba(43, 29, 20, 0.32)';

        // Upper curled ribbon
        const drawUpper = (dx, dy) => {
            ctx.beginPath();
            ctx.moveTo((-30 + dx) * s, (-10 + dy) * s);
            ctx.bezierCurveTo((-10 + dx) * s, (-20 + dy) * s, (12 + dx) * s, (-20 + dy) * s, (22 + dx) * s, (-8 + dy) * s);
            ctx.bezierCurveTo(28 * s, 0, 16 * s, 8 * s, 8 * s, 2 * s);
            ctx.bezierCurveTo(4 * s, -2 * s, 9 * s, -8 * s, 14 * s, -5 * s);
        };
        drawUpper(Math.sin(swirl) * 2, Math.cos(swirl) * 1.5);
        ctx.strokeStyle = outlineColor;
        ctx.lineWidth = Math.max(4.5, 7 * s);
        ctx.stroke();
        ctx.strokeStyle = ribbonColor;
        ctx.lineWidth = Math.max(2.6, 4.4 * s);
        ctx.stroke();

        // Lower curled ribbon
        const drawLower = (dx, dy) => {
            ctx.beginPath();
            ctx.moveTo((-22 + dx) * s, (8 + dy) * s);
            ctx.bezierCurveTo((-4 + dx) * s, (18 + dy) * s, (14 + dx) * s, (16 + dy) * s, (24 + dx) * s, (6 + dy) * s);
            ctx.moveTo((-34 + dx) * s, (0 + dy) * s);
            ctx.quadraticCurveTo((-16 + dx) * s, (-5 + dy) * s, (-4 + dx) * s, (4 + dy) * s);
        };
        drawLower(-Math.sin(swirl) * 2, Math.sin(swirl * 1.2) * 1.2);
        ctx.strokeStyle = outlineColor;
        ctx.lineWidth = Math.max(3.6, 5.5 * s);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(218, 236, 252, 0.85)';
        ctx.lineWidth = Math.max(2, 3.3 * s);
        ctx.stroke();

        // Tiny drifting breeze flecks
        ctx.fillStyle = CREAM;
        ctx.beginPath();
        ctx.arc(-28 * s + Math.sin(swirl * 1.3) * 4 * s, -17 * s, 2.2 * s, 0, TAU);
        ctx.arc(28 * s + Math.cos(swirl * 1.1) * 3 * s, 12 * s, 1.9 * s, 0, TAU);
        ctx.fill();

        ctx.restore();
    }

    function drawReedObstacle(obs, time, theme) {
        const s = entityScale * clamp((obs.radius || 34) / 34, 0.78, 1.32);
        const px = sx(obs.x);
        const bob = Math.sin(time * 1.8 + (obs.phase || 0)) * 2.5 * s;
        const py = sy(obs.laneY) + bob;

        ctx.save();
        ctx.translate(px, py);
        if (obs.bumped) {
            ctx.globalAlpha = 0.78;
        }

        // Gentle water ripple hugging the solid log
        ctx.strokeStyle = theme.id === 3 ? 'rgba(205, 224, 244, 0.28)' : 'rgba(250, 245, 234, 0.56)';
        ctx.lineWidth = Math.max(1.2, 1.8 * s);
        ctx.beginPath();
        ctx.ellipse(0, 8 * s, 38 * s, 9.5 * s, 0, 0, TAU);
        ctx.stroke();

        // Solid wooden floating log body
        ctx.fillStyle = WOOD_MID;
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(1.5, 2.2 * s);
        drawRoundedRectPath(ctx, -31 * s, -8 * s, 62 * s, 18 * s, 8 * s);
        ctx.fill();
        ctx.stroke();

        // Top log highlight
        ctx.fillStyle = WOOD_LIGHT;
        drawRoundedRectPath(ctx, -26 * s, -6 * s, 48 * s, 5.5 * s, 3 * s);
        ctx.fill();

        // Dark bark grain streaks
        ctx.strokeStyle = WOOD_DARK;
        ctx.lineWidth = Math.max(1, 1.4 * s);
        ctx.beginPath();
        ctx.moveTo(-16 * s, 3 * s);
        ctx.lineTo(4 * s, 3 * s);
        ctx.moveTo(-6 * s, 6.5 * s);
        ctx.lineTo(14 * s, 6.5 * s);
        ctx.stroke();

        // Cut end-grain face on left end so log feels unmistakably solid!
        ctx.fillStyle = '#D7B385';
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(1.2, 1.8 * s);
        ctx.beginPath();
        ctx.ellipse(-25 * s, 1 * s, 6.5 * s, 8.8 * s, 0, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = WOOD_DARK;
        ctx.lineWidth = Math.max(0.9, 1.2 * s);
        ctx.beginPath();
        ctx.ellipse(-25 * s, 1 * s, 3.2 * s, 4.4 * s, 0, 0, TAU);
        ctx.stroke();

        // Small Galilean olive reed clump & two gentle cattails sprouting from log
        const sway = Math.sin(time * 2.2 + (obs.phase || 0)) * 3 * s;
        ctx.lineCap = 'round';
        const blades = [
            { x: 6, topX: 2, topY: -26, color: OLIVE_DARK },
            { x: 11, topX: 11, topY: -32, color: OLIVE_LIGHT },
            { x: 16, topX: 22, topY: -24, color: OLIVE_DARK },
            { x: 20, topX: 27, topY: -18, color: OLIVE_LIGHT },
        ];
        for (let i = 0; i < blades.length; i++) {
            const b = blades[i];
            ctx.beginPath();
            ctx.moveTo(b.x * s, -6 * s);
            ctx.quadraticCurveTo(((b.x + b.topX) * 0.5 + sway * 0.4) * s, (b.topY * 0.55) * s, (b.topX + sway) * s, b.topY * s);
            ctx.strokeStyle = INK;
            ctx.lineWidth = Math.max(3, 4.6 * s);
            ctx.stroke();
            ctx.strokeStyle = b.color;
            ctx.lineWidth = Math.max(1.6, 2.8 * s);
            ctx.stroke();
        }

        // Cute brown cattail tips
        ctx.fillStyle = '#5F3A22';
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(0.9, 1.1 * s);
        ctx.beginPath();
        ctx.ellipse((11 + sway * 0.92) * s, -29 * s, 3.1 * s, 6.2 * s, 0.08, 0, TAU);
        ctx.fill();
        ctx.stroke();

        ctx.restore();
    }

    function drawRockObstacle(obs, time, theme) {
        const s = entityScale * clamp((obs.radius || 38) / 38, 0.82, 1.28);
        const px = sx(obs.x);
        const py = sy(obs.laneY);

        ctx.save();
        ctx.translate(px, py);
        if (obs.bumped) {
            ctx.globalAlpha = 0.84;
        }

        // White surf foam collar hugging waterline
        const foam = 1 + Math.sin(time * 2.8 + (obs.phase || 0)) * 0.05;
        ctx.strokeStyle = theme.id === 3 ? 'rgba(210, 228, 245, 0.45)' : 'rgba(250, 245, 234, 0.78)';
        ctx.lineWidth = Math.max(2, 3.2 * s);
        ctx.beginPath();
        ctx.ellipse(0, 11 * s, 36 * s * foam, 11 * s * foam, 0, 0, TAU);
        ctx.stroke();

        // Faceted storybook sea boulder
        ctx.beginPath();
        ctx.moveTo(-30 * s, 10 * s);
        ctx.lineTo(-26 * s, -12 * s);
        ctx.lineTo(-10 * s, -26 * s);
        ctx.lineTo(12 * s, -24 * s);
        ctx.lineTo(27 * s, -9 * s);
        ctx.lineTo(31 * s, 10 * s);
        ctx.closePath();

        const rg = ctx.createLinearGradient(-16 * s, -26 * s, 18 * s, 12 * s);
        rg.addColorStop(0, '#A89F92');
        rg.addColorStop(0.55, '#82796C');
        rg.addColorStop(1, '#5F574D');
        ctx.fillStyle = rg;
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(1.8, 2.5 * s);
        ctx.lineJoin = 'round';
        ctx.stroke();

        // Sunlit top facet highlight
        ctx.fillStyle = 'rgba(250, 245, 234, 0.34)';
        ctx.beginPath();
        ctx.moveTo(-22 * s, -9 * s);
        ctx.lineTo(-9 * s, -23 * s);
        ctx.lineTo(8 * s, -20 * s);
        ctx.lineTo(-2 * s, -8 * s);
        ctx.closePath();
        ctx.fill();

        // Mossy olive tuft
        ctx.fillStyle = '#6B8058';
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(1, 1.3 * s);
        ctx.beginPath();
        ctx.ellipse(8 * s, -19 * s, 8 * s, 4.5 * s, 0.25, 0, TAU);
        ctx.fill();
        ctx.stroke();

        ctx.restore();
    }

    function drawWhirlpoolObstacle(obs, time, theme) {
        const s = entityScale * clamp((obs.radius || 46) / 46, 0.85, 1.28);
        const px = sx(obs.x);
        const py = sy(obs.laneY);

        ctx.save();
        ctx.translate(px, py);

        // Soft outer pull-zone ripple ring
        const pulse = 0.5 + 0.5 * Math.sin(time * 3.4 + (obs.phase || 0));
        ctx.strokeStyle = theme.id === 3
            ? `rgba(170, 212, 245, ${0.18 + pulse * 0.12})`
            : `rgba(250, 245, 234, ${0.22 + pulse * 0.14})`;
        ctx.lineWidth = Math.max(1.2, 1.8 * s);
        ctx.setLineDash([7 * s, 6 * s]);
        ctx.beginPath();
        ctx.ellipse(0, 0, 74 * s, 32 * s, 0, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);

        // Perspective-squashed spinning vortex
        ctx.scale(1, 0.44);
        ctx.rotate(-time * 3.8 + (obs.phase || 0));

        // Deep vortex funnel
        const vg = ctx.createRadialGradient(0, 0, 4 * s, 0, 0, 52 * s);
        vg.addColorStop(0, 'rgba(18, 36, 54, 0.9)');
        vg.addColorStop(0.45, 'rgba(42, 82, 112, 0.72)');
        vg.addColorStop(1, 'rgba(93, 138, 168, 0.08)');
        ctx.fillStyle = vg;
        ctx.beginPath();
        ctx.arc(0, 0, 52 * s, 0, TAU);
        ctx.fill();

        // 3 swirling cream-white foam spiral arms
        ctx.strokeStyle = 'rgba(250, 245, 234, 0.85)';
        ctx.lineCap = 'round';
        for (let arm = 0; arm < 3; arm++) {
            ctx.save();
            ctx.rotate((arm * TAU) / 3);
            ctx.lineWidth = Math.max(2, 3.8 * s);
            ctx.beginPath();
            for (let t = 0; t <= 16; t++) {
                const frac = t / 16;
                const ang = frac * Math.PI * 1.45;
                const r = (9 + frac * 41) * s;
                const vx = Math.cos(ang) * r;
                const vy = Math.sin(ang) * r;
                if (t === 0) {
                    ctx.moveTo(vx, vy);
                } else {
                    ctx.lineTo(vx, vy);
                }
            }
            ctx.stroke();
            ctx.restore();
        }

        // Crisp vortex eye
        ctx.fillStyle = '#0F2235';
        ctx.beginPath();
        ctx.arc(0, 0, 8 * s, 0, TAU);
        ctx.fill();

        ctx.restore();
    }

    function drawCloudObstacle(obs, time, theme) {
        const s = entityScale * clamp((obs.radius || 42) / 42, 0.8, 1.32);
        const px = sx(obs.x);
        const hover = Math.sin(time * 2.0 + (obs.phase || 0)) * 4 * s;
        const py = sy(obs.laneY) + hover;

        ctx.save();
        ctx.translate(px, py);
        if (obs.bumped) {
            ctx.globalAlpha = 0.62;
        }

        // Subtle dark water shadow directly below cloud
        ctx.fillStyle = 'rgba(16, 30, 44, 0.28)';
        ctx.beginPath();
        ctx.ellipse(0, 20 * s - hover * 0.5, 34 * s, 8.5 * s, 0, 0, TAU);
        ctx.fill();

        // Delicate calm rain threads falling cleanly to water surface
        ctx.strokeStyle = theme.id === 3 ? 'rgba(196, 224, 248, 0.52)' : 'rgba(165, 202, 226, 0.62)';
        ctx.lineWidth = Math.max(1.1, 1.5 * s);
        ctx.lineCap = 'round';
        for (let i = -2; i <= 2; i++) {
            const rx = i * 10 * s;
            const dropPhase = (time * 1.9 + i * 0.37 + (obs.phase || 0)) % 1;
            const rTop = -4 * s + dropPhase * 12 * s;
            ctx.beginPath();
            ctx.moveTo(rx, rTop);
            ctx.lineTo(rx - 3 * s, rTop + 11 * s);
            ctx.stroke();
        }

        // Soft puffy slate-blue rain cloud hovering above
        ctx.beginPath();
        ctx.moveTo(-34 * s, -4 * s);
        ctx.bezierCurveTo(-40 * s, -18 * s, -24 * s, -30 * s, -12 * s, -24 * s);
        ctx.bezierCurveTo(-6 * s, -40 * s, 16 * s, -40 * s, 20 * s, -22 * s);
        ctx.bezierCurveTo(36 * s, -24 * s, 40 * s, -8 * s, 32 * s, -4 * s);
        ctx.closePath();

        const cg = ctx.createLinearGradient(0, -38 * s, 0, -4 * s);
        cg.addColorStop(0, theme.id === 3 ? '#6A839E' : '#8FA4BE');
        cg.addColorStop(1, theme.id === 3 ? '#3A516B' : '#536A84');
        ctx.fillStyle = cg;
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(1.3, 1.9 * s);
        ctx.stroke();

        // Cozy rounded top highlight
        ctx.strokeStyle = 'rgba(235, 244, 255, 0.38)';
        ctx.lineWidth = Math.max(1.4, 2.2 * s);
        ctx.beginPath();
        ctx.arc(4 * s, -24 * s, 10 * s, Math.PI * 1.15, Math.PI * 1.75);
        ctx.stroke();

        ctx.restore();
    }

    function drawBoat(boat, stage, time, theme) {
        const s = entityScale * 1.06;
        const px = sx(boat.x);
        const py = sy(boat.laneY);
        const bobPhase = boat.bobPhase || 0;
        const bobY = Math.sin(bobPhase) * 3.8 * s;
        const rockWobble = boat.rockTimer > 0
            ? Math.sin(boat.rockTimer * 26) * 0.14 * clamp(boat.rockTimer / 0.8, 0, 1)
            : 0;
        const tilt = clamp((boat.pitch || 0) + Math.sin(bobPhase * 0.85) * 0.028 + rockWobble, -0.26, 0.26);

        // Warm 2D children's storybook palette matching cover.jpg
        const LINE = '#4A3525';
        const LINE_SOFT = 'rgba(74, 53, 37, 0.34)';
        const HULL_LIGHT = '#C48F5A';
        const HULL_MID = '#A87241';
        const HULL_DEEP = '#8C5A32';
        const TRIM = '#EBD0A4';
        const SAIL_BRIGHT = '#FAF5EA';
        const SAIL_SHADE = '#E5D8C0';
        const HAIR_DARK = '#5C3A21';
        const HAIR_HIGHLIGHT = '#7A5033';
        const SKIN_LIGHT = '#F6CBA5';
        const SKIN_MID = '#F3C299';
        const TUNIC = '#F5ECD8';
        const VEST = '#9C6B3B';
        const VEST_DEEP = '#7A5129';

        // Soft curved water wake ripples trailing behind the boat & steering oar
        ctx.save();
        ctx.lineCap = 'round';
        const wakeLen = 96 * s;
        const wakeWave = Math.sin(time * 4.8) * 3.2 * s;
        ctx.strokeStyle = theme.id === 3 ? 'rgba(218, 236, 252, 0.36)' : 'rgba(250, 245, 234, 0.66)';
        ctx.lineWidth = Math.max(1.6, 2.8 * s);
        ctx.beginPath();
        ctx.moveTo(px - 42 * s, py + 14 * s);
        ctx.bezierCurveTo(px - 66 * s, py + 15 * s + wakeWave, px - 92 * s, py + 24 * s - wakeWave * 0.5, px - 42 * s - wakeLen, py + 29 * s);
        ctx.moveTo(px - 42 * s, py + 9 * s);
        ctx.bezierCurveTo(px - 66 * s, py + 6 * s - wakeWave, px - 90 * s, py + 2 * s + wakeWave * 0.4, px - 38 * s - wakeLen * 0.85, py - 1 * s);
        ctx.stroke();

        // Soft curling bow ripple ahead & inner hull ripples
        ctx.strokeStyle = theme.id === 3 ? 'rgba(218, 236, 252, 0.28)' : 'rgba(250, 245, 234, 0.52)';
        ctx.lineWidth = Math.max(1.2, 2.0 * s);
        ctx.beginPath();
        ctx.ellipse(px - 22 * s, py + 15 * s, 30 * s, 6.2 * s, 0, 0, TAU);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(px + 28 * s, py + 17 * s);
        ctx.quadraticCurveTo(px + 48 * s, py + 13 * s + wakeWave * 0.4, px + 56 * s, py + 9 * s);
        ctx.stroke();
        ctx.restore();

        // Waterline shadow beneath keel
        ctx.fillStyle = theme.id === 3 ? 'rgba(10, 18, 30, 0.46)' : 'rgba(42, 62, 78, 0.26)';
        ctx.beginPath();
        ctx.ellipse(px, py + 18 * s, 50 * s, 9.5 * s, 0, 0, TAU);
        ctx.fill();

        ctx.save();
        ctx.translate(px, py + bobY);
        ctx.rotate(tilt);
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        const billow = Math.sin(time * 2.5) * 4.2 * s;
        const oarSwing = Math.sin(time * 2.1 + bobPhase * 0.4) * 0.08;

        // 1. Subtle rigging stays behind sail (delicate warm espresso rope lines)
        ctx.strokeStyle = 'rgba(74, 53, 37, 0.52)';
        ctx.lineWidth = Math.max(1.0, 1.35 * s);
        ctx.beginPath();
        ctx.moveTo(2 * s, -77 * s);
        ctx.lineTo(-42 * s, -4 * s); // back stay to stern
        ctx.moveTo(2 * s, -77 * s);
        ctx.lineTo(44 * s, -8 * s); // forestay to prow
        ctx.moveTo(24 * s, -65 * s);
        ctx.lineTo(39 * s, -7 * s); // forward yard brace
        ctx.stroke();

        // 2. Textured wooden mast & yardarms
        const mastGrad = ctx.createLinearGradient(-4 * s, 0, 4 * s, 0);
        mastGrad.addColorStop(0, HULL_DEEP);
        mastGrad.addColorStop(0.45, HULL_LIGHT);
        mastGrad.addColorStop(1, HULL_DEEP);

        ctx.fillStyle = mastGrad;
        ctx.strokeStyle = LINE;
        ctx.lineWidth = Math.max(1.4, 1.9 * s);
        ctx.beginPath();
        ctx.moveTo(-2.8 * s, 4 * s);
        ctx.lineTo(-2.0 * s, -81 * s);
        ctx.quadraticCurveTo(1.4 * s, -84 * s, 4.6 * s, -81 * s);
        ctx.lineTo(5.2 * s, 4 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Upper cross yardarm spar (slightly angled like cover.jpg)
        ctx.strokeStyle = LINE;
        ctx.lineWidth = Math.max(3.6, 5.4 * s);
        ctx.beginPath();
        ctx.moveTo(-14 * s, -67 * s);
        ctx.quadraticCurveTo(6 * s, -69 * s, 26 * s, -64 * s);
        ctx.stroke();
        ctx.strokeStyle = HULL_MID;
        ctx.lineWidth = Math.max(2.0, 3.0 * s);
        ctx.stroke();

        // Lower horizontal boom spar
        ctx.strokeStyle = LINE;
        ctx.lineWidth = Math.max(3.0, 4.6 * s);
        ctx.beginPath();
        ctx.moveTo(-10 * s, -17 * s);
        ctx.quadraticCurveTo(10 * s, -14 * s, 28 * s + billow * 0.45, -16 * s);
        ctx.stroke();
        ctx.strokeStyle = HULL_MID;
        ctx.lineWidth = Math.max(1.6, 2.4 * s);
        ctx.stroke();

        // 3. Fuller, gracefully billowing cream canvas sail (#FAF5EA -> #E5D8C0)
        const sailGrad = ctx.createLinearGradient(-12 * s, -66 * s, 36 * s, -15 * s);
        sailGrad.addColorStop(0, SAIL_BRIGHT);
        sailGrad.addColorStop(0.58, '#F6EEDF');
        sailGrad.addColorStop(1, SAIL_SHADE);

        ctx.fillStyle = sailGrad;
        ctx.strokeStyle = LINE;
        ctx.lineWidth = Math.max(1.4, 1.9 * s);
        ctx.beginPath();
        ctx.moveTo(-10 * s, -66 * s);
        ctx.quadraticCurveTo(8 * s, -68 * s, 22 * s, -63.5 * s);
        // Full graceful billowing leading edge
        ctx.bezierCurveTo(38 * s + billow, -48 * s, 40 * s + billow * 1.1, -30 * s, 26 * s + billow * 0.45, -16 * s);
        // Soft curved bottom foot along boom
        ctx.quadraticCurveTo(9 * s, -12.5 * s, -8 * s, -17 * s);
        // Back concave curve catching wind
        ctx.bezierCurveTo(4 * s + billow * 0.35, -34 * s, 1 * s + billow * 0.25, -52 * s, -10 * s, -66 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Soft curved fabric shading folds inside sail
        ctx.strokeStyle = 'rgba(182, 160, 128, 0.55)';
        ctx.lineWidth = Math.max(1.0, 1.6 * s);
        ctx.beginPath();
        ctx.moveTo(4 * s, -65 * s);
        ctx.bezierCurveTo(16 * s + billow * 0.6, -48 * s, 18 * s + billow * 0.65, -31 * s, 10 * s + billow * 0.2, -15.5 * s);
        ctx.moveTo(13 * s, -63.5 * s);
        ctx.bezierCurveTo(26 * s + billow * 0.85, -47 * s, 27 * s + billow * 0.85, -30 * s, 19 * s + billow * 0.3, -15.5 * s);
        ctx.stroke();

        // Rope lashings tying sail to mast & yardarm
        ctx.strokeStyle = '#B89566';
        ctx.lineWidth = Math.max(1.0, 1.4 * s);
        for (let r = 0; r < 3; r++) {
            const ry = (-56 + r * 16) * s;
            ctx.beginPath();
            ctx.moveTo(-2.5 * s, ry);
            ctx.lineTo(5 * s, ry + 1.5 * s);
            ctx.stroke();
        }

        // Tiny graceful warm pennant flag at masthead
        const flagWave = Math.sin(time * 5.2) * 3.0 * s;
        ctx.fillStyle = TERRACOTTA;
        ctx.strokeStyle = LINE;
        ctx.lineWidth = Math.max(1.1, 1.5 * s);
        ctx.beginPath();
        ctx.moveTo(-1 * s, -81 * s);
        ctx.quadraticCurveTo(-12 * s, -84 * s + flagWave, -22 * s, -77.5 * s + flagWave * 0.7);
        ctx.quadraticCurveTo(-11 * s, -74 * s + flagWave * 0.5, -1 * s, -72.5 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 4. Inner hull deck edge & wooden bow shelf behind sailor
        ctx.fillStyle = HULL_DEEP;
        ctx.strokeStyle = LINE;
        ctx.lineWidth = Math.max(1.2, 1.6 * s);
        ctx.beginPath();
        ctx.moveTo(-43 * s, -4 * s);
        ctx.quadraticCurveTo(0, -10 * s, 45 * s, -10 * s);
        ctx.lineTo(42 * s, 2 * s);
        ctx.lineTo(-40 * s, 2 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 5. Wooden steering oar / tiller trailing into the water at the stern
        ctx.save();
        ctx.translate(-22 * s, -11 * s);
        ctx.rotate(oarSwing);
        ctx.strokeStyle = LINE;
        ctx.lineWidth = Math.max(3.6, 5.2 * s);
        ctx.beginPath();
        ctx.moveTo(6 * s, -1 * s);
        ctx.lineTo(-34 * s, 14 * s);
        ctx.stroke();
        ctx.strokeStyle = HULL_LIGHT;
        ctx.lineWidth = Math.max(1.8, 2.8 * s);
        ctx.stroke();
        ctx.restore();

        // 6. Expressive Sailor Boy seated at stern facing forward (matches cover.jpg!)
        const sailorX = -19 * s;
        const sailorY = -8 * s;

        ctx.save();
        ctx.translate(sailorX, sailorY);

        // Cream tunic body (#F5ECD8)
        ctx.fillStyle = TUNIC;
        ctx.strokeStyle = LINE;
        ctx.lineWidth = Math.max(1.3, 1.8 * s);
        ctx.beginPath();
        ctx.moveTo(-8.8 * s, 11 * s);
        ctx.bezierCurveTo(-9.2 * s, 1 * s, -6.2 * s, -5 * s, 0, -5 * s);
        ctx.bezierCurveTo(6.2 * s, -5 * s, 9.2 * s, 1 * s, 8.8 * s, 11 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Warm brown open vest (#9C6B3B)
        const vestGrad = ctx.createLinearGradient(-8 * s, -5 * s, 8 * s, 10 * s);
        vestGrad.addColorStop(0, VEST);
        vestGrad.addColorStop(1, VEST_DEEP);
        ctx.fillStyle = vestGrad;
        ctx.beginPath();
        ctx.moveTo(-7.8 * s, 10.5 * s);
        ctx.bezierCurveTo(-8.5 * s, 1 * s, -5.8 * s, -4.6 * s, -1.6 * s, -4.8 * s);
        ctx.lineTo(-1.0 * s, 10.5 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(2.4 * s, -4.8 * s);
        ctx.bezierCurveTo(6.2 * s, -4.6 * s, 8.6 * s, 1 * s, 8.0 * s, 10.5 * s);
        ctx.lineTo(3.6 * s, 10.5 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Reaching cream sleeve & hand holding wooden tiller/oar
        ctx.fillStyle = TUNIC;
        ctx.beginPath();
        ctx.moveTo(-4.8 * s, -1.5 * s);
        ctx.quadraticCurveTo(-9.5 * s, 2.5 * s, -6.5 * s, 6.2 * s);
        ctx.lineTo(2.8 * s, 1.5 * s);
        ctx.quadraticCurveTo(1.8 * s, -2.5 * s, -4.8 * s, -1.5 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = SKIN_MID;
        ctx.beginPath();
        ctx.arc(3.4 * s, -1.2 * s, 2.6 * s, 0, TAU);
        ctx.fill();
        ctx.stroke();

        // Head with warm skin gradient (#F3C299)
        const headX = 1.0 * s;
        const headY = -12.6 * s;
        const skinGrad = ctx.createRadialGradient(headX + 1.5 * s, headY - 2 * s, 1 * s, headX, headY, 9.5 * s);
        skinGrad.addColorStop(0, SKIN_LIGHT);
        skinGrad.addColorStop(1, SKIN_MID);

        // Back curly hair silhouette
        ctx.fillStyle = HAIR_DARK;
        ctx.strokeStyle = LINE;
        ctx.lineWidth = Math.max(1.3, 1.8 * s);
        ctx.beginPath();
        ctx.moveTo(headX - 6.8 * s, headY - 3 * s);
        ctx.bezierCurveTo(headX - 11.4 * s, headY - 1.5 * s, headX - 11.2 * s, headY + 4.8 * s, headX - 6.5 * s, headY + 6.5 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = skinGrad;
        ctx.beginPath();
        ctx.ellipse(headX, headY, 8.2 * s, 8.5 * s, 0, 0, TAU);
        ctx.fill();
        ctx.stroke();

        // Cute ear
        ctx.fillStyle = '#E1AA80';
        ctx.beginPath();
        ctx.ellipse(headX - 7.6 * s, headY + 0.5 * s, 1.9 * s, 2.4 * s, -0.15, 0, TAU);
        ctx.fill();
        ctx.stroke();

        // Fluffy layered curly warm-brown hair (#5C3A21 with #7A5033 highlights)
        const hairGrad = ctx.createLinearGradient(headX - 8 * s, headY - 12 * s, headX + 8 * s, headY - 2 * s);
        hairGrad.addColorStop(0, HAIR_HIGHLIGHT);
        hairGrad.addColorStop(0.6, HAIR_DARK);
        hairGrad.addColorStop(1, '#4A2D18');

        ctx.fillStyle = hairGrad;
        ctx.beginPath();
        ctx.moveTo(headX - 7.8 * s, headY + 0.5 * s);
        ctx.bezierCurveTo(headX - 10.6 * s, headY - 3.6 * s, headX - 9.8 * s, headY - 9.6 * s, headX - 5.2 * s, headY - 10.6 * s);
        ctx.bezierCurveTo(headX - 3.2 * s, headY - 13.6 * s, headX + 2.2 * s, headY - 13.6 * s, headX + 4.6 * s, headY - 11.2 * s);
        ctx.bezierCurveTo(headX + 9.4 * s, headY - 11.4 * s, headX + 11.2 * s, headY - 7.2 * s, headX + 9.4 * s, headY - 3.4 * s);
        ctx.quadraticCurveTo(headX + 7.2 * s, headY - 5.2 * s, headX + 5.2 * s, headY - 4.0 * s);
        ctx.quadraticCurveTo(headX + 3.4 * s, headY - 6.0 * s, headX + 1.0 * s, headY - 4.4 * s);
        ctx.quadraticCurveTo(headX - 1.4 * s, headY - 6.2 * s, headX - 3.8 * s, headY - 4.2 * s);
        ctx.quadraticCurveTo(headX - 6.2 * s, headY - 4.4 * s, headX - 7.8 * s, headY + 0.5 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Warm hair curl highlights
        ctx.strokeStyle = HAIR_HIGHLIGHT;
        ctx.lineWidth = Math.max(1.0, 1.4 * s);
        ctx.beginPath();
        ctx.arc(headX - 2.6 * s, headY - 8.2 * s, 2.8 * s, Math.PI * 1.1, Math.PI * 1.85);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(headX + 3.2 * s, headY - 8.8 * s, 2.8 * s, Math.PI * 1.15, Math.PI * 1.88);
        ctx.stroke();

        // Soft eyebrows
        ctx.strokeStyle = HAIR_DARK;
        ctx.lineWidth = Math.max(0.9, 1.2 * s);
        ctx.beginPath();
        ctx.moveTo(headX - 0.8 * s, headY - 3.2 * s);
        ctx.quadraticCurveTo(headX + 0.8 * s, headY - 4.2 * s, headX + 2.2 * s, headY - 3.3 * s);
        ctx.moveTo(headX + 3.8 * s, headY - 3.3 * s);
        ctx.quadraticCurveTo(headX + 5.4 * s, headY - 4.2 * s, headX + 6.8 * s, headY - 3.1 * s);
        ctx.stroke();

        // Expressive brown eyes with white shine dots (periodic blink)
        const blinking = Math.sin(time * 0.85) > 0.985;
        if (blinking) {
            ctx.strokeStyle = LINE;
            ctx.lineWidth = Math.max(1.1, 1.5 * s);
            ctx.beginPath();
            ctx.arc(headX + 0.6 * s, headY - 0.4 * s, 1.7 * s, Math.PI * 1.12, Math.PI * 1.88);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(headX + 5.3 * s, headY - 0.4 * s, 1.7 * s, Math.PI * 1.12, Math.PI * 1.88);
            ctx.stroke();
        } else {
            ctx.fillStyle = '#3B2416';
            ctx.beginPath();
            ctx.ellipse(headX + 0.7 * s, headY - 0.5 * s, 1.55 * s, 1.8 * s, 0, 0, TAU);
            ctx.ellipse(headX + 5.3 * s, headY - 0.5 * s, 1.55 * s, 1.8 * s, 0, 0, TAU);
            ctx.fill();
            ctx.fillStyle = '#FFFDF7';
            ctx.beginPath();
            ctx.arc(headX + 1.2 * s, headY - 1.15 * s, 0.65 * s, 0, TAU);
            ctx.arc(headX + 5.8 * s, headY - 1.15 * s, 0.65 * s, 0, TAU);
            ctx.fill();
        }

        // Rosy cheeks & calm warm smile
        ctx.fillStyle = 'rgba(232, 146, 134, 0.48)';
        ctx.beginPath();
        ctx.ellipse(headX - 1.2 * s, headY + 2.0 * s, 1.9 * s, 1.1 * s, 0, 0, TAU);
        ctx.ellipse(headX + 6.4 * s, headY + 2.0 * s, 1.8 * s, 1.05 * s, 0, 0, TAU);
        ctx.fill();

        ctx.strokeStyle = LINE;
        ctx.lineWidth = Math.max(1.0, 1.35 * s);
        ctx.beginPath();
        ctx.moveTo(headX + 1.4 * s, headY + 3.0 * s);
        ctx.quadraticCurveTo(headX + 3.5 * s, headY + 4.9 * s, headX + 5.6 * s, headY + 2.9 * s);
        ctx.stroke();

        ctx.restore(); // sailor boy

        // 7. Detailed curved wooden sailboat hull (#C48F5A -> #8C5A32)
        const hullGrad = ctx.createLinearGradient(0, -10 * s, 0, 19 * s);
        hullGrad.addColorStop(0, HULL_LIGHT);
        hullGrad.addColorStop(0.52, HULL_MID);
        hullGrad.addColorStop(1, HULL_DEEP);

        ctx.fillStyle = hullGrad;
        ctx.strokeStyle = LINE;
        ctx.lineWidth = Math.max(1.5, 2.0 * s);
        ctx.beginPath();
        ctx.moveTo(-47 * s, -6 * s); // gracefully raised stern
        ctx.bezierCurveTo(-24 * s, 0.5 * s, 8 * s, 2.5 * s, 50 * s, -12 * s); // rising curved prow
        ctx.bezierCurveTo(46 * s, 12 * s, 32 * s, 18.5 * s, 18 * s, 19 * s);
        ctx.lineTo(-28 * s, 18.5 * s);
        ctx.bezierCurveTo(-40 * s, 16 * s, -45 * s, 8 * s, -47 * s, -6 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Warm curved plank seam lines
        ctx.strokeStyle = LINE_SOFT;
        ctx.lineWidth = Math.max(0.9, 1.3 * s);
        ctx.beginPath();
        ctx.moveTo(-42 * s, 2 * s);
        ctx.bezierCurveTo(-16 * s, 7.5 * s, 18 * s, 7.5 * s, 44 * s, -2.5 * s);
        ctx.moveTo(-37 * s, 9.5 * s);
        ctx.bezierCurveTo(-14 * s, 13.5 * s, 16 * s, 13.5 * s, 39 * s, 6.5 * s);
        ctx.stroke();

        // Gentle cream-wood gunwale trim rim (#EBD0A4)
        ctx.strokeStyle = TRIM;
        ctx.lineWidth = Math.max(1.8, 2.8 * s);
        ctx.beginPath();
        ctx.moveTo(-44 * s, -3.5 * s);
        ctx.bezierCurveTo(-20 * s, 2.2 * s, 10 * s, 3.8 * s, 46 * s, -9.2 * s);
        ctx.stroke();

        ctx.strokeStyle = LINE;
        ctx.lineWidth = Math.max(1.0, 1.2 * s);
        ctx.beginPath();
        ctx.moveTo(-44 * s, -4.9 * s);
        ctx.bezierCurveTo(-20 * s, 0.8 * s, 10 * s, 2.4 * s, 46 * s, -10.6 * s);
        ctx.stroke();

        // 8. Refined lantern seated cleanly on the bow deck shelf with glowing core & multi-layer halo!
        const lanternGlow = clamp(typeof stage?.lanternGlow === 'number' ? stage.lanternGlow : 0.42, 0.25, 1.0);
        const lxLocal = 34 * s;
        const lyLocal = -14.2 * s;
        const flicker = 0.93 + 0.07 * Math.sin(time * 4.8 + 0.7);

        // Multi-layered soft golden radial halo illuminating the water ahead
        drawLanternGlow(
            lxLocal + 6 * s,
            lyLocal + 4 * s,
            (58 + lanternGlow * 102) * s * flicker,
            (0.28 + lanternGlow * 0.48) * flicker,
        );
        drawLanternGlow(
            lxLocal,
            lyLocal,
            (28 + lanternGlow * 46) * s * flicker,
            (0.45 + lanternGlow * 0.5) * flicker,
        );

        // Lantern brass base sitting cleanly on the bow gunwale
        ctx.fillStyle = '#6B482C';
        ctx.strokeStyle = LINE;
        ctx.lineWidth = Math.max(1.1, 1.5 * s);
        drawRoundedRectPath(ctx, lxLocal - 6.2 * s, lyLocal + 5.2 * s, 12.4 * s, 3.4 * s, 1.5 * s);
        ctx.fill();
        ctx.stroke();

        // Warm glowing lantern glass (#FFF3C4 core)
        ctx.fillStyle = '#FFD97A';
        drawRoundedRectPath(ctx, lxLocal - 5.0 * s, lyLocal - 6.2 * s, 10.0 * s, 11.8 * s, 2.6 * s);
        ctx.fill();
        ctx.stroke();

        // Vertical brass cage bars
        ctx.strokeStyle = 'rgba(74, 53, 37, 0.55)';
        ctx.lineWidth = Math.max(0.8, 1.0 * s);
        ctx.beginPath();
        ctx.moveTo(lxLocal - 1.8 * s, lyLocal - 6.0 * s);
        ctx.lineTo(lxLocal - 1.8 * s, lyLocal + 5.4 * s);
        ctx.moveTo(lxLocal + 1.8 * s, lyLocal - 6.0 * s);
        ctx.lineTo(lxLocal + 1.8 * s, lyLocal + 5.4 * s);
        ctx.stroke();

        // Glowing cream flame core (#FFF3C4)
        ctx.fillStyle = '#FFF3C4';
        ctx.beginPath();
        ctx.ellipse(lxLocal, lyLocal + 0.6 * s, 2.8 * s, 3.8 * s, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(lxLocal, lyLocal + 1.2 * s, 1.4 * s, 0, TAU);
        ctx.fill();

        // Domed brass lantern cap & tiny carry loop
        ctx.fillStyle = '#6B482C';
        ctx.strokeStyle = LINE;
        ctx.lineWidth = Math.max(1.1, 1.5 * s);
        ctx.beginPath();
        ctx.moveTo(lxLocal - 6.8 * s, lyLocal - 6.0 * s);
        ctx.quadraticCurveTo(lxLocal, lyLocal - 12.2 * s, lxLocal + 6.8 * s, lyLocal - 6.0 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(lxLocal, lyLocal - 10.6 * s, 2.1 * s, Math.PI, TAU);
        ctx.stroke();

        // Compute world screen coords of lantern & masthead for night mask + ribbon.
        const cosT = Math.cos(tilt);
        const sinT = Math.sin(tilt);
        const lanternWorldX = px + lxLocal * cosT - lyLocal * sinT;
        const lanternWorldY = py + bobY + lxLocal * sinT + lyLocal * cosT;

        ctx.restore();

        // Subtle golden aura around the boat during gentle Peace Wave ribbon moment.
        if (boat.ribbonTimer > 0) {
            const rf = clamp(boat.ribbonTimer / 1.7, 0, 1);
            drawLanternGlow(px + 6 * s, py - 24 * s, 85 * s, 0.32 * Math.sin(rf * Math.PI));
        }

        // Soft swirling water tug ring around the hull when pulled by a whirlpool.
        if (boat.whirlpoolTimer > 0) {
            const wf = clamp(boat.whirlpoolTimer / 0.25, 0, 1);
            ctx.save();
            ctx.translate(px, py + 12 * s);
            ctx.scale(1, 0.38);
            ctx.rotate(-time * 6.4);
            ctx.strokeStyle = `rgba(218, 240, 255, ${(0.55 * wf).toFixed(2)})`;
            ctx.lineWidth = Math.max(2, 3.6 * s);
            ctx.lineCap = 'round';
            for (let arc = 0; arc < 2; arc++) {
                const start = arc * Math.PI;
                ctx.beginPath();
                ctx.arc(0, 0, 56 * s, start, start + Math.PI * 0.72);
                ctx.stroke();
            }
            ctx.restore();
        }

        return {
            boatX: px,
            boatY: py + bobY,
            lanternX: lanternWorldX,
            lanternY: lanternWorldY,
            lanternGlow,
        };
    }

    function drawPeaceWaves(peaceWaves) {
        const pools = [];
        if (!Array.isArray(peaceWaves)) {
            return pools;
        }
        for (let i = 0; i < peaceWaves.length; i++) {
            const pw = peaceWaves[i];
            if (!pw) {
                continue;
            }
            const maxAge = Math.max(0.01, pw.maxAge || 0.95);
            const t = clamp((pw.age || 0) / maxAge, 0, 1);
            const fade = Math.pow(1 - t, 1.35);
            const px = sx(pw.x);
            const py = sy(pw.laneY);
            const rx = Math.max(12, (pw.radius || 20) * entityScale);
            const ry = rx * 0.48;

            ctx.save();
            // Soft golden shimmer fill band
            const grad = ctx.createRadialGradient(px, py, rx * 0.55, px, py, rx * 1.08);
            grad.addColorStop(0, 'rgba(255, 243, 209, 0)');
            grad.addColorStop(0.75, `rgba(255, 214, 112, ${0.26 * fade})`);
            grad.addColorStop(1, 'rgba(255, 243, 209, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.ellipse(px, py, rx * 1.08, ry * 1.08, 0, 0, TAU);
            ctx.fill();

            // Outer translucent golden ring
            ctx.globalAlpha = 0.88 * fade;
            ctx.strokeStyle = GOLD;
            ctx.lineWidth = Math.max(2.5, (5.5 - t * 2.5) * entityScale);
            ctx.beginPath();
            ctx.ellipse(px, py, rx, ry, 0, 0, TAU);
            ctx.stroke();

            // Inner bright shimmer ring
            ctx.globalAlpha = 0.72 * fade;
            ctx.strokeStyle = GOLD_BRIGHT;
            ctx.lineWidth = Math.max(1.5, (2.6 - t * 1.1) * entityScale);
            ctx.beginPath();
            ctx.ellipse(px, py, rx * 0.86, ry * 0.86, 0, 0, TAU);
            ctx.stroke();

            // Travelling golden twinkle dots along the leading circumference
            for (let d = 0; d < 6; d++) {
                const a = (d / 6) * TAU + t * 1.4;
                const dx = px + Math.cos(a) * rx;
                const dy = py + Math.sin(a) * ry;
                drawFourPointSparkle(ctx, dx, dy, (6.5 - t * 3.2) * entityScale, GOLD_BRIGHT, false);
            }
            ctx.restore();

            pools.push({ x: px, y: py, r: rx * 1.15 });
        }
        return pools;
    }

    function drawParticles(particles) {
        if (!Array.isArray(particles)) {
            return;
        }
        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            if (!p) {
                continue;
            }
            const maxAge = Math.max(0.01, p.maxAge || 0.6);
            const t = clamp((p.age || 0) / maxAge, 0, 1);
            const alpha = 1 - t;
            const px = sx(p.x);
            const py = sy(p.laneY);
            const sc = (p.scale || 1) * entityScale;

            ctx.save();
            ctx.globalAlpha = clamp(alpha, 0, 1);

            if (p.type === 'calmWater') {
                const rr = (12 + t * 36) * sc;
                ctx.strokeStyle = p.color || CREAM;
                ctx.lineWidth = Math.max(1.2, 2.4 * sc * (1 - t * 0.5));
                ctx.beginPath();
                ctx.ellipse(px, py, rr, rr * 0.34, 0, 0, TAU);
                ctx.stroke();
            } else if (p.type === 'splash') {
                const r = Math.max(2, (4.2 - t * 2.2) * sc);
                ctx.fillStyle = p.color || '#E6F4FA';
                ctx.strokeStyle = 'rgba(43, 29, 20, 0.32)';
                ctx.lineWidth = 0.8;
                ctx.beginPath();
                ctx.arc(px, py, r, 0, TAU);
                ctx.fill();
                ctx.stroke();
            } else if (p.type === 'lostStar') {
                // Spinning tumbling star popping out of the boat after hitting a rock!
                const starSize = Math.max(6, 13 * sc * (1 - t * 0.25));
                ctx.translate(px, py);
                ctx.rotate(p.spin || t * 8);
                ctx.fillStyle = '#FFCF5C';
                ctx.strokeStyle = '#9E3D28';
                ctx.lineWidth = Math.max(1.4, 2 * sc);
                ctx.beginPath();
                for (let k = 0; k < 10; k++) {
                    const r = k % 2 === 0 ? starSize : starSize * 0.46;
                    const a = (k * Math.PI) / 5 - Math.PI * 0.5;
                    if (k === 0) {
                        ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
                    } else {
                        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
                    }
                }
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            } else if (p.type === 'floatingText') {
                // Crisp rising "-1 ★" / "-2 ★" feedback badge
                ctx.font = `800 ${Math.round(20 * entityScale)}px "Nunito", system-ui, sans-serif`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.lineWidth = 4.5;
                ctx.strokeStyle = '#2B1D14';
                ctx.strokeText(p.text || '-1 ★', px, py);
                ctx.fillStyle = '#FFD166';
                ctx.fillText(p.text || '-1 ★', px, py);
            } else {
                // Default: twinkling golden sparkle burst
                drawFourPointSparkle(ctx, px, py, Math.max(2.5, (8.5 - t * 4.5) * sc), p.color || GOLD_BRIGHT, false);
            }

            ctx.restore();
        }
    }

    function drawPeaceRibbon(boat) {
        const timer = boat?.ribbonTimer || 0;
        if (timer <= 0) {
            return;
        }
        const total = 1.7;
        const elapsed = clamp(total - timer, 0, total);
        const fadeIn = clamp(elapsed / 0.22, 0, 1);
        const fadeOut = clamp(timer / 0.45, 0, 1);
        const alpha = Math.min(fadeIn, fadeOut);
        if (alpha <= 0.01) {
            return;
        }

        const s = Math.max(0.76, Math.min(1.12, entityScale * 1.02));
        const floatUp = elapsed * 10 * s;
        const py = Math.max(30 * s, sy(boat.laneY) - 108 * s - floatUp);

        const fontSize = Math.round(15.5 * s);
        ctx.save();
        ctx.font = `italic 600 ${fontSize}px "Fraunces", Georgia, serif`;
        const measured = typeof ctx.measureText === 'function' ? ctx.measureText(peaceRibbonText).width : 120 * s;
        const maxRibbonW = Math.max(120 * s, viewW - 44 * s);
        const rw = clamp(Math.max(166 * s, measured + 38 * s), 120 * s, maxRibbonW);
        const rh = 34 * s;
        const notch = 11 * s;
        const halfTotal = rw * 0.5 + notch + 6 * s;
        const px = clamp(sx(boat.x) + 12 * s, halfTotal, Math.max(halfTotal, viewW - halfTotal));

        ctx.globalAlpha = alpha;
        ctx.translate(px, py);

        // Soft drop shadow
        ctx.fillStyle = 'rgba(43, 29, 20, 0.16)';
        drawRoundedRectPath(ctx, -rw * 0.5 + 2, -rh * 0.5 + 3, rw, rh, 6 * s);
        ctx.fill();

        // Warm parchment ribbon banner with notched swallowtail ends
        ctx.beginPath();
        ctx.moveTo(-rw * 0.5 - notch, -rh * 0.42);
        ctx.lineTo(-rw * 0.5, -rh * 0.5);
        ctx.lineTo(rw * 0.5, -rh * 0.5);
        ctx.lineTo(rw * 0.5 + notch, -rh * 0.42);
        ctx.lineTo(rw * 0.5 + 2 * s, 0);
        ctx.lineTo(rw * 0.5 + notch, rh * 0.42);
        ctx.lineTo(rw * 0.5, rh * 0.5);
        ctx.lineTo(-rw * 0.5, rh * 0.5);
        ctx.lineTo(-rw * 0.5 - notch, rh * 0.42);
        ctx.lineTo(-rw * 0.5 - 2 * s, 0);
        ctx.closePath();

        ctx.fillStyle = PARCHMENT;
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(1.4, 2 * s);
        ctx.stroke();

        // Inner golden rule dots
        ctx.fillStyle = GOLD_DEEP;
        ctx.beginPath();
        ctx.arc(-rw * 0.42, 0, 2.5 * s, 0, TAU);
        ctx.arc(rw * 0.42, 0, 2.5 * s, 0, TAU);
        ctx.fill();

        // Cozy serif text
        ctx.fillStyle = INK;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(peaceRibbonText, 0, 0.5 * s, rw - 24 * s);

        ctx.restore();
    }

    function drawRain(rainIntensity, time, theme) {
        const intensity = clamp(rainIntensity || 0, 0, 1);
        if (intensity <= 0.01) {
            return;
        }
        const count = Math.round(RAIN_SEEDS.length * (0.4 + 0.6 * intensity));
        const slant = -0.22;

        ctx.save();
        ctx.strokeStyle = theme.rainColor;
        ctx.lineWidth = Math.max(1, 1.3 * entityScale);
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let i = 0; i < count; i++) {
            const r = RAIN_SEEDS[i];
            const progressY = (r.y + time * r.speed) % 1.08;
            const progressX = (r.x + (progressY * slant * 0.35) + 1) % 1;
            const rx = progressX * viewW;
            const ry = progressY * viewH - 20;
            const len = r.len * entityScale;
            ctx.moveTo(rx, ry);
            ctx.lineTo(rx + len * slant, ry + len);
        }
        ctx.stroke();
        ctx.restore();
    }

    function drawNightLanternMask(lanternInfo, starPools, peacePools, harborPools) {
        const glow = lanternInfo.lanternGlow;
        if (glow <= 0.65) {
            return;
        }
        const nightAlpha = clamp((glow - 0.65) / 0.35, 0, 1) * 0.46;
        if (nightAlpha <= 0.01) {
            return;
        }

        const mask = ensureMaskCanvas();
        if (mask) {
            const { canvas: mc, ctx: mctx, scaleX, scaleY } = mask;
            mctx.globalCompositeOperation = 'source-over';
            mctx.clearRect(0, 0, mc.width, mc.height);
            mctx.fillStyle = `rgba(12, 22, 38, ${nightAlpha})`;
            mctx.fillRect(0, 0, mc.width, mc.height);

            // Carve warm comforting visibility pools around lantern, stars, peace waves & harbor.
            mctx.globalCompositeOperation = 'destination-out';

            const carve = (x, y, r, strength = 1) => {
                const mx = x * scaleX;
                const my = y * scaleY;
                const mr = Math.max(12, r * ((scaleX + scaleY) * 0.5));
                const g = mctx.createRadialGradient(mx, my, mr * 0.08, mx, my, mr);
                g.addColorStop(0, `rgba(0, 0, 0, ${clamp(strength, 0, 1)})`);
                g.addColorStop(0.55, `rgba(0, 0, 0, ${clamp(strength * 0.62, 0, 1)})`);
                g.addColorStop(1, 'rgba(0, 0, 0, 0)');
                mctx.fillStyle = g;
                mctx.beginPath();
                mctx.arc(mx, my, mr, 0, TAU);
                mctx.fill();
            };

            // Hero lantern glow pool + subtle boat safety pool
            carve(lanternInfo.lanternX, lanternInfo.lanternY, 220 * entityScale * (0.85 + glow * 0.25), 1.0);
            carve(lanternInfo.boatX, lanternInfo.boatY - 22 * entityScale, 130 * entityScale, 0.85);

            // Glowing golden stars pierce through the night cleanly!
            for (let i = 0; i < starPools.length; i++) {
                const sp = starPools[i];
                carve(sp.x, sp.y, sp.r * 1.45, 0.92);
            }

            // Active Peace Waves push back the night!
            for (let i = 0; i < peacePools.length; i++) {
                const pp = peacePools[i];
                carve(pp.x, pp.y, pp.r * 1.35, 0.95);
            }

            // Welcoming harbor pier lanterns
            for (let i = 0; i < harborPools.length; i++) {
                const hp = harborPools[i];
                carve(hp.x, hp.y, hp.r * 1.45, 0.95);
            }

            mctx.globalCompositeOperation = 'source-over';
            ctx.drawImage(mc, 0, 0, viewW, viewH);
        }

        // Warm golden additive kiss right around the lantern flame.
        drawLanternGlow(lanternInfo.lanternX, lanternInfo.lanternY, 150 * entityScale * glow, 0.24 * glow);
    }

    function drawStorybookFinish(theme) {
        const grain = ensureGrainPattern();
        if (grain) {
            ctx.fillStyle = grain;
            ctx.fillRect(0, 0, viewW, viewH);
        }

        // Gentle soft vignette framing the storybook page.
        const vg = ctx.createRadialGradient(
            viewW * 0.5,
            viewH * 0.5,
            Math.min(viewW, viewH) * 0.34,
            viewW * 0.5,
            viewH * 0.5,
            Math.max(viewW, viewH) * 0.72,
        );
        vg.addColorStop(0, 'rgba(0, 0, 0, 0)');
        vg.addColorStop(1, theme.vignette);
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, viewW, viewH);
    }

    function render(snapshot) {
        if (!snapshot) {
            return;
        }
        const stage = snapshot.stage || {};
        const theme = getTheme(stage.chapterId);
        const time = typeof snapshot.time === 'number' ? snapshot.time : 0;
        const scrollOffset = typeof snapshot.scrollOffset === 'number' ? snapshot.scrollOffset : 0;
        const harborProgress = clamp(snapshot.harborProgress || 0, 0, 1);
        const boat = snapshot.boat || {
            x: 240,
            laneY: 0.5,
            vy: 0,
            vx: 0,
            pitch: 0,
            bobPhase: 0,
            rockTimer: 0,
            slowTimer: 0,
            ribbonTimer: 0,
        };

        ctx.save();
        if (ctx.setTransform) {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        // 1. Sky gradient + celestial body + twinkling stars
        const { celestialX } = drawSky(theme, time);

        // 2. Slow-drifting storybook clouds
        drawSkyClouds(theme, scrollOffset, time);

        // 3. Gliding white doves overhead
        drawAmbientDoves(snapshot.ambientLife, time, Boolean(stage.isGrandFinale), harborProgress);

        // 4. Two parallax rolling Galilean hills
        drawHills(theme, scrollOffset);

        // 5. Multi-layered undulating sea + shimmering reflection column
        drawWater(theme, scrollOffset, time, celestialX);

        // 6. Jumping little fish in the water
        drawAmbientFish(snapshot.ambientLife, theme);

        // 7. Glowing Galilean Harbor & Wooden Dock
        const harborPools = drawHarbor(harborProgress, time, Boolean(stage.isGrandFinale), theme);

        // 8. Y-sorted water entities (stars, obstacles, and the player's boat)
        const drawList = [];
        const stars = Array.isArray(snapshot.stars) ? snapshot.stars : [];
        for (let i = 0; i < stars.length; i++) {
            const st = stars[i];
            if (st && !st.collected) {
                drawList.push({ kind: 'star', laneY: st.laneY ?? 0.5, item: st });
            }
        }
        const obstacles = Array.isArray(snapshot.obstacles) ? snapshot.obstacles : [];
        for (let i = 0; i < obstacles.length; i++) {
            const ob = obstacles[i];
            if (ob && !ob.calmed) {
                drawList.push({ kind: 'obstacle', laneY: ob.laneY ?? 0.5, item: ob });
            }
        }
        drawList.push({ kind: 'boat', laneY: boat.laneY ?? 0.5, item: boat });
        drawList.sort((a, b) => a.laneY - b.laneY);

        const starPools = [];
        let lanternInfo = {
            boatX: sx(boat.x),
            boatY: sy(boat.laneY),
            lanternX: sx(boat.x + 56),
            lanternY: sy(boat.laneY) - 10 * entityScale,
            lanternGlow: clamp(typeof stage.lanternGlow === 'number' ? stage.lanternGlow : 0.35, 0.15, 1.0),
        };

        for (let i = 0; i < drawList.length; i++) {
            const entry = drawList[i];
            if (entry.kind === 'star') {
                starPools.push(drawGoldenStar(entry.item, time, lanternInfo.lanternGlow));
            } else if (entry.kind === 'boat') {
                lanternInfo = drawBoat(entry.item, stage, time, theme);
            } else {
                const ob = entry.item;
                if (ob.type === 'wave') {
                    drawWaveObstacle(ob, time, theme);
                } else if (ob.type === 'gust') {
                    drawGustObstacle(ob, time, theme);
                } else if (ob.type === 'reed') {
                    drawReedObstacle(ob, time, theme);
                } else if (ob.type === 'rock') {
                    drawRockObstacle(ob, time, theme);
                } else if (ob.type === 'whirlpool') {
                    drawWhirlpoolObstacle(ob, time, theme);
                } else if (ob.type === 'cloud') {
                    drawCloudObstacle(ob, time, theme);
                }
            }
        }

        // 9. Peace Wave rings & sparkle/splash/calmWater particles
        const peacePools = drawPeaceWaves(snapshot.peaceWaves);
        drawParticles(snapshot.particles);

        // 10. Soft diagonal calm rain streaks
        drawRain(stage.rainIntensity || 0, time, theme);

        // 11. Cozy Night Lantern Halo mask (Ch2 S9-10 & Ch3 Night Storm)
        drawNightLanternMask(lanternInfo, starPools, peacePools, harborPools);

        // 12. Floating "Peace, be still!" parchment ribbon (kept crisp above lantern mask!)
        drawPeaceRibbon(boat);

        // 13. Subtle storybook paper grain + warm edge vignette
        drawStorybookFinish(theme);

        ctx.restore();
    }

    return { resize, render };
}
