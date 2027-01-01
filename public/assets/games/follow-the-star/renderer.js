/**
 * Follow the Star — 2D Storybook High-DPI Canvas Renderer
 *
 * Pure standalone ES module (zero external URLs, images, fonts, or dependencies).
 * Warm illustrated picture-book aesthetic with espresso ink outlines (#2B1D14).
 *
 * Exports:
 *   LOGICAL_W = 1280
 *   LOGICAL_H = 720
 *   GROUND_Y = 580
 *   createStarRenderer(canvas) -> { resize(width, height), render(snapshot) }
 */

export const LOGICAL_W = 1280;
export const LOGICAL_H = 720;
export const GROUND_Y = 580;

const TAU = Math.PI * 2;

// Brand palette
const PALETTE = {
    parchment: '#FAF5EA',
    cream: '#F2E6D0',
    ink: '#2B1D14',
    inkSoft: 'rgba(43, 29, 20, 0.55)',
    gold: '#E09F3E',
    goldBright: '#FFD166',
    goldGlow: '#FFF3D1',
    goldCore: '#FFFDF4',
    olive: '#6B8058',
    oliveDark: '#4F6342',
    oliveLight: '#8FA272',
    blue: '#355570',
    navy: '#1A2A3D',
    navyMid: '#1E3145',
    terracotta: '#C86D51',
    sandstone: '#D6986A',
    sandstoneDark: '#8D5524',
    plum: '#6D4058',
    plumLight: '#8D5975',
    plumDark: '#4C2A3C',
    water: '#5D8AA8',
    waterBright: '#8FC2CF',
    oasisWater: '#4E9A9E',
    oasisHighlight: '#9CE0DC',
};

const SCENERY_CONFIG = {
    1: {
        id: 1,
        name: 'Eastern Oasis',
        sky: [
            { stop: 0.0, color: '#8C6B7A' },
            { stop: 0.36, color: '#C07F65' },
            { stop: 0.72, color: '#E09F3E' },
            { stop: 1.0, color: '#F4D06F' },
        ],
        starAlpha: 0.52,
        starCount: 28,
        farColorA: '#E8BE75',
        farColorB: '#D6986A',
        farLine: 'rgba(92, 54, 30, 0.32)',
        midColorA: '#C78A55',
        midColorB: '#A66C3E',
        midLine: 'rgba(68, 38, 18, 0.42)',
        groundTop: '#ECCB86',
        groundMid: '#DBAE66',
        groundDeep: '#B98344',
        groundInk: '#3D2616',
        vignette: 'rgba(66, 38, 22, 0.16)',
        ambientMode: 'dust',
        starBeamAlpha: 0.17,
        lanternHaloStrength: 0.24,
    },
    2: {
        id: 2,
        name: 'Starlit Desert Canyon',
        sky: [
            { stop: 0.0, color: '#1E3145' },
            { stop: 0.45, color: '#355570' },
            { stop: 0.78, color: '#645A63' },
            { stop: 1.0, color: '#8C5C4E' },
        ],
        starAlpha: 0.92,
        starCount: 54,
        farColorA: '#8E5747',
        farColorB: '#6E4036',
        farLine: 'rgba(34, 19, 16, 0.44)',
        midColorA: '#B06A4B',
        midColorB: '#854A33',
        midLine: 'rgba(38, 22, 16, 0.52)',
        groundTop: '#C97B53',
        groundMid: '#A65C3C',
        groundDeep: '#7A3E2A',
        groundInk: '#2B1D14',
        vignette: 'rgba(18, 24, 34, 0.24)',
        ambientMode: 'dust_warm',
        starBeamAlpha: 0.20,
        lanternHaloStrength: 0.58,
    },
    3: {
        id: 3,
        name: 'Judean Olive Hills',
        sky: [
            { stop: 0.0, color: '#142232' },
            { stop: 0.48, color: '#1A2D40' },
            { stop: 0.85, color: '#253C52' },
            { stop: 1.0, color: '#344B48' },
        ],
        starAlpha: 0.96,
        starCount: 64,
        farColorA: '#3D503A',
        farColorB: '#2E3E2E',
        farLine: 'rgba(18, 28, 20, 0.50)',
        midColorA: '#4F6342',
        midColorB: '#3B4C32',
        midLine: 'rgba(20, 28, 18, 0.58)',
        groundTop: '#6B8058',
        groundMid: '#516642',
        groundDeep: '#3A4A30',
        groundInk: '#1F2A1A',
        vignette: 'rgba(12, 20, 30, 0.26)',
        ambientMode: 'fireflies',
        starBeamAlpha: 0.22,
        lanternHaloStrength: 0.72,
    },
    4: {
        id: 4,
        name: 'The Road to Bethlehem',
        sky: [
            { stop: 0.0, color: '#0F1926' },
            { stop: 0.42, color: '#131F2E' },
            { stop: 0.78, color: '#1A2A3D' },
            { stop: 1.0, color: '#2F3D4B' },
        ],
        starAlpha: 1.0,
        starCount: 74,
        farColorA: '#6E665A',
        farColorB: '#4A4742',
        farLine: 'rgba(18, 22, 30, 0.54)',
        midColorA: '#8D7D69',
        midColorB: '#5F554A',
        midLine: 'rgba(24, 20, 18, 0.56)',
        groundTop: '#C9B79B',
        groundMid: '#A69378',
        groundDeep: '#786854',
        groundInk: '#2B1D14',
        vignette: 'rgba(12, 16, 26, 0.24)',
        ambientMode: 'fireflies',
        starBeamAlpha: 0.26,
        lanternHaloStrength: 0.85,
    },
};

function clamp(value, min, max) {
    return value < min ? min : value > max ? max : value;
}

function lerp(a, b, t) {
    return a + (b - a) * t;
}

function hash01(seed) {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
}

// Precomputed deterministic starfield
const SKY_STARS = Array.from({ length: 80 }, (_, i) => ({
    x: hash01(i * 1.37 + 2.1),
    y: 0.04 + hash01(i * 3.19 + 8.4) * 0.76,
    r: 0.8 + hash01(i * 5.13 + 13.7) * 1.85,
    speed: 0.8 + hash01(i * 2.41 + 19.3) * 1.9,
    phase: hash01(i * 4.73 + 29.1) * TAU,
    sparkle: hash01(i * 7.11 + 41.2) > 0.74,
    warm: hash01(i * 6.07 + 53.9) > 0.45,
}));

// Precomputed ambient motes / fireflies
const FALLBACK_AMBIENT = Array.from({ length: 24 }, (_, i) => ({
    seed: i + 1,
    x: hash01(i * 2.71 + 4.3),
    y: 0.22 + hash01(i * 3.91 + 9.2) * 0.74,
    speedX: 6 + hash01(i * 5.31 + 11.8) * 14,
    bobSpeed: 0.7 + hash01(i * 4.13 + 16.4) * 1.2,
    bobAmp: 8 + hash01(i * 6.17 + 23.1) * 16,
    phase: hash01(i * 7.33 + 31.7) * TAU,
    size: 1.8 + hash01(i * 2.13 + 39.5) * 2.5,
}));

// Precomputed dusk cloud wisps for Scenery 1
const DUSK_CLOUDS = [
    { x: 0.10, y: 0.24, w: 185, h: 36, speed: 5 },
    { x: 0.36, y: 0.17, w: 220, h: 42, speed: 3.5 },
    { x: 0.63, y: 0.28, w: 165, h: 32, speed: 6 },
    { x: 0.88, y: 0.20, w: 195, h: 38, speed: 4.5 },
];

function drawRoundedRect(ctx, x, y, w, h, r) {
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

function drawFourPointStar(ctx, x, y, outerR, innerR, color, strokeWidth = 0) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4 - Math.PI / 2;
        const r = i % 2 === 0 ? outerR : innerR;
        const px = x + Math.cos(angle) * r;
        const py = y + Math.sin(angle) * r;
        if (i === 0) {
            ctx.moveTo(px, py);
        } else {
            ctx.lineTo(px, py);
        }
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (strokeWidth > 0) {
        ctx.strokeStyle = PALETTE.ink;
        ctx.lineWidth = strokeWidth;
        ctx.stroke();
    }
}

function drawSoftHalo(ctx, x, y, r, innerColor, midColor = 'rgba(255, 243, 209, 0.2)', outerColor = 'rgba(255, 243, 209, 0)') {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, innerColor);
    g.addColorStop(0.42, midColor);
    g.addColorStop(1, outerColor);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
}

function drawLanternGlowPost(ctx, x, bottomY, height, time, phase = 0, scale = 1) {
    const topY = bottomY - height;
    const sway = Math.sin(time * 1.4 + phase) * 1.5;

    ctx.save();
    // Wooden/iron post
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 4.5 * scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, bottomY);
    ctx.lineTo(x, topY);
    ctx.quadraticCurveTo(x, topY - 12 * scale, x + 16 * scale, topY - 12 * scale);
    ctx.stroke();

    ctx.strokeStyle = '#5C4532';
    ctx.lineWidth = 2.2 * scale;
    ctx.stroke();

    // Hanging lantern
    const lx = x + 16 * scale + sway;
    const ly = topY + 2 * scale;
    const pulse = 0.88 + Math.sin(time * 3.1 + phase) * 0.12;

    drawSoftHalo(
        ctx,
        lx,
        ly,
        36 * scale * pulse,
        'rgba(255, 232, 148, 0.62)',
        'rgba(224, 159, 62, 0.22)',
        'rgba(224, 159, 62, 0)'
    );

    ctx.beginPath();
    ctx.moveTo(x + 16 * scale, topY - 11 * scale);
    ctx.lineTo(lx, ly - 8 * scale);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.5 * scale;
    ctx.stroke();

    // Lantern cap
    ctx.fillStyle = '#4A3324';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.5 * scale;
    ctx.beginPath();
    ctx.moveTo(lx - 7 * scale, ly - 4 * scale);
    ctx.lineTo(lx, ly - 10 * scale);
    ctx.lineTo(lx + 7 * scale, ly - 4 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Lantern glass
    ctx.fillStyle = PALETTE.goldBright;
    drawRoundedRect(ctx, lx - 5.5 * scale, ly - 4 * scale, 11 * scale, 13 * scale, 3 * scale);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = PALETTE.goldCore;
    ctx.beginPath();
    ctx.arc(lx, ly + 2.5 * scale, 2.8 * scale * pulse, 0, TAU);
    ctx.fill();

    ctx.restore();
}

/**
 * Draw the friendly Wise Man riding his animated camel.
 * Kept cleanly encapsulated so sprite art can replace it seamlessly later.
 *
 * Player feet sit at (player.x, player.y).
 */
export function drawWiseManCamel(ctx, player, time, options = {}) {
    const {
        shadowY = GROUND_Y,
        lanternStrength = 0.4,
        facingRight = true,
        jumpLabel = 'Jump',
    } = options;

    const px = player.x;
    const py = player.y;
    const onGround = Boolean(player.onGround);
    const vx = Number(player.vx) || 0;
    const vy = Number(player.vy) || 0;
    const walkCycle = Number(player.walkCycle) || 0;
    const squashRaw = clamp(Number(player.jumpSquash) || 0, -0.26, 0.26);
    const bumpTimer = Math.max(0, Number(player.bumpTimer) || 0);
    const isMoving = onGround && Math.abs(vx) > 10;

    // Warm children's storybook palette for the character
    const LINE = '#4A3525';
    const LINE_SOFT = 'rgba(74, 53, 37, 0.45)';
    const HOOF = '#7A563A';
    const PLUM_TOP = '#7D5A7E';
    const PLUM_MID = '#6D4C6E';
    const PLUM_DEEP = '#523654';
    const GOLD_LIGHT = '#E9BE5F';
    const GOLD_MID = '#D9A441';
    const GOLD_DEEP = '#B58025';
    const SKIN_LIGHT = '#E8BA92';
    const SKIN_MID = '#D49A6E';
    const BEARD_DARK = '#5A3D2B';
    const BEARD_LIGHT = '#75533C';

    // Ground contact shadow shrinking smoothly with jump height
    const airHeight = Math.max(0, shadowY - py);
    const shadowScale = clamp(1 - airHeight / 280, 0.32, 1);
    const shadowAlpha = clamp(0.28 - airHeight / 780, 0.08, 0.28);

    ctx.save();
    ctx.fillStyle = `rgba(74, 53, 37, ${shadowAlpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(px, shadowY + 2, 42 * shadowScale, 8.5 * shadowScale, 0, 0, TAU);
    ctx.fill();
    ctx.restore();

    // Gentle squash & stretch anchored cleanly at hooves
    const scaleY = 1 - squashRaw;
    const scaleX = 1 / Math.sqrt(Math.max(0.68, scaleY));
    const facing = facingRight ? 1 : -1;

    // Gentle walking bob, air pitch, and cute bump sway
    const bobY = isMoving
        ? Math.sin(walkCycle * 2) * -2.8
        : onGround
            ? Math.sin(time * 2.0) * -0.9
            : 0;
    const airTilt = onGround ? 0 : clamp(vy * 0.00024, -0.12, 0.12);
    const bumpTilt = bumpTimer > 0
        ? Math.sin(bumpTimer * 24) * 0.065 * Math.min(1, bumpTimer * 2.2)
        : 0;
    const speedRatio = clamp(Math.abs(vx) / 275, 0, 1.25);
    const swayLag = isMoving
        ? -Math.sign(vx || facing) * facing * 2.2 * speedRatio + Math.sin(walkCycle * 2 - 0.8) * 1.4
        : Math.sin(time * 1.8) * 0.8;

    ctx.save();
    ctx.globalAlpha = 1;
    ctx.translate(px, py);
    ctx.scale(facing * scaleX, scaleY);
    ctx.translate(0, bobY);
    ctx.rotate(airTilt + bumpTilt);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Broad ambient lantern halo drawn BEHIND the camel & Wise Man so it never washes them out
    const lPulse = 0.92 + Math.sin(time * 3.5) * 0.08;
    const glowStrength = clamp(lanternStrength + 0.3, 0.36, 1.0);
    drawSoftHalo(
        ctx,
        18.5,
        -37,
        66 * lPulse,
        `rgba(255, 236, 168, ${(0.46 * glowStrength).toFixed(3)})`,
        `rgba(224, 159, 62, ${(0.20 * glowStrength).toFixed(3)})`,
        'rgba(224, 159, 62, 0)'
    );

    // 4-beat natural camel walking cycle offsets
    const gaitRearFar = isMoving ? Math.sin(walkCycle) : 0;
    const gaitFrontFar = isMoving ? Math.sin(walkCycle + 0.45 * Math.PI) : 0;
    const gaitRearNear = isMoving ? Math.sin(walkCycle + Math.PI) : 0;
    const gaitFrontNear = isMoving ? Math.sin(walkCycle + 1.45 * Math.PI) : 0;
    const airTuck = onGround ? 0 : 1;

    function drawOrganicCamelLeg(hipX, hipY, gait, isFront, isFar) {
        const upperSwing = airTuck > 0
            ? (isFront ? -0.52 : 0.48)
            : gait * 0.34;
        const kneeBend = airTuck > 0
            ? (isFront ? 0.92 : -0.68)
            : (isFront
                ? Math.max(0, -gait) * 0.44 + 0.05
                : -Math.max(0, gait) * 0.38 - 0.04);

        const legGrad = ctx.createLinearGradient(-6, 0, 6, 30);
        if (isFar) {
            legGrad.addColorStop(0, '#A26D38');
            legGrad.addColorStop(1, '#875729');
        } else {
            legGrad.addColorStop(0, '#DDA869');
            legGrad.addColorStop(0.55, '#C48A4D');
            legGrad.addColorStop(1, '#AD753B');
        }

        ctx.save();
        ctx.translate(hipX, hipY);
        ctx.rotate(upperSwing);

        // Tapered organic upper leg (rounded shoulder/thigh -> slender knee)
        ctx.fillStyle = legGrad;
        ctx.strokeStyle = LINE;
        ctx.lineWidth = isFar ? 1.8 : 2.0;
        ctx.beginPath();
        if (isFront) {
            ctx.moveTo(-5.8, -3);
            ctx.bezierCurveTo(-7.2, 4, -5.2, 11, -3.2, 15.5);
            ctx.lineTo(3.4, 15.5);
            ctx.bezierCurveTo(5.6, 10.5, 7.0, 4, 5.4, -3);
        } else {
            ctx.moveTo(-7.2, -3);
            ctx.bezierCurveTo(-9.0, 4, -6.2, 10, -3.0, 15.2);
            ctx.lineTo(3.5, 15.2);
            ctx.bezierCurveTo(6.4, 9.5, 6.2, 3, 4.4, -3);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Soft knee pad contour
        ctx.translate(0.2, 14.5);
        ctx.rotate(kneeBend);

        ctx.fillStyle = legGrad;
        ctx.beginPath();
        ctx.moveTo(-3.2, -0.5);
        ctx.quadraticCurveTo(-4.0, 2.5, -2.5, 5.5);
        ctx.quadraticCurveTo(-2.0, 10.5, -2.6, 13.5);
        ctx.lineTo(2.8, 13.5);
        ctx.quadraticCurveTo(2.2, 10.2, 2.9, 5.2);
        ctx.quadraticCurveTo(4.0, 2.0, 3.2, -0.5);
        ctx.closePath();
        ctx.fill();

        // Stroke only the outer left/right edges so the knee flows seamlessly without a hard seam
        ctx.strokeStyle = LINE;
        ctx.lineWidth = isFar ? 1.8 : 2.0;
        ctx.beginPath();
        ctx.moveTo(-3.2, -0.5);
        ctx.quadraticCurveTo(-4.0, 2.5, -2.5, 5.5);
        ctx.quadraticCurveTo(-2.0, 10.5, -2.6, 13.5);
        ctx.moveTo(3.2, -0.5);
        ctx.quadraticCurveTo(4.0, 2.0, 2.9, 5.2);
        ctx.quadraticCurveTo(2.2, 10.2, 2.8, 13.5);
        ctx.stroke();

        // Subtle curved camel knee crease accent
        ctx.strokeStyle = LINE_SOFT;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-1.8, 1.4);
        ctx.quadraticCurveTo(0.2, 2.4, 2.0, 1.4);
        ctx.stroke();

        // Soft rounded cushion camel hoof
        ctx.fillStyle = isFar ? '#66462E' : HOOF;
        ctx.strokeStyle = LINE;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-3.2, 13.2);
        ctx.quadraticCurveTo(-4.0, 16.0, -0.8, 16.3);
        ctx.quadraticCurveTo(3.8, 16.5, 4.8, 14.6);
        ctx.quadraticCurveTo(4.4, 12.6, 1.5, 12.4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.restore();
    }

    // 1. Far-side legs (slightly warmer-shaded for depth)
    drawOrganicCamelLeg(-19, -30, gaitRearFar, false, true);
    drawOrganicCamelLeg(13, -30, gaitFrontFar, true, true);

    // 2. Gentle swishing tail with soft tufted tip
    const tailWag = Math.sin(time * 3.6 + (isMoving ? walkCycle * 0.6 : 0)) * 0.16;
    ctx.save();
    ctx.translate(-29, -45);
    ctx.rotate(0.24 + tailWag + (isMoving ? -0.14 * speedRatio : 0));
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-6, 5, -7, 13, -4, 21);
    ctx.stroke();
    ctx.strokeStyle = '#C99C64';
    ctx.lineWidth = 2.0;
    ctx.stroke();

    ctx.fillStyle = '#7D5434';
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-4, 19);
    ctx.bezierCurveTo(-8.5, 22, -7.5, 28, -3, 29.5);
    ctx.bezierCurveTo(0.8, 27.5, 1.0, 22.5, -4, 19);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 3. Organic camel torso, chest & cozy single hump
    const bodyGrad = ctx.createLinearGradient(0, -76, 0, -24);
    bodyGrad.addColorStop(0, '#DDA869');
    bodyGrad.addColorStop(0.55, '#C99052');
    bodyGrad.addColorStop(1, '#B37A3E');

    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-29, -41);
    ctx.bezierCurveTo(-31, -52, -23, -59, -15, -60);
    // Rounded cozy hump
    ctx.bezierCurveTo(-10, -75, 10, -75, 15, -60);
    ctx.bezierCurveTo(22, -57, 27, -50, 27, -40);
    // Deep gentle chest curving into belly
    ctx.bezierCurveTo(27, -30, 17, -25, 4, -25.5);
    ctx.bezierCurveTo(-10, -26, -24, -26, -28, -34);
    ctx.quadraticCurveTo(-29.5, -37.5, -29, -41);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle soft belly warmth highlight
    ctx.fillStyle = 'rgba(255, 236, 200, 0.34)';
    ctx.beginPath();
    ctx.moveTo(-18, -46);
    ctx.quadraticCurveTo(0, -56, 18, -45);
    ctx.quadraticCurveTo(2, -39, -18, -46);
    ctx.closePath();
    ctx.fill();

    // Soft underside shadow curve
    ctx.strokeStyle = 'rgba(138, 92, 48, 0.28)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-21, -30);
    ctx.quadraticCurveTo(-2, -26.5, 18, -30);
    ctx.stroke();

    // 4. Smooth S-shaped camel neck & gentle expressive head
    const headTilt = bumpTimer > 0
        ? -0.20 * Math.min(1, bumpTimer * 2.4)
        : isMoving
            ? Math.sin(walkCycle) * 0.045
            : Math.sin(time * 1.4) * 0.018;

    ctx.save();
    ctx.translate(18, -45);
    ctx.rotate(headTilt);

    const neckGrad = ctx.createLinearGradient(0, -34, 28, 18);
    neckGrad.addColorStop(0, '#DDA869');
    neckGrad.addColorStop(0.52, '#C99052');
    neckGrad.addColorStop(1, '#B37A3E');

    // Back floppy ear (subtle depth)
    ctx.fillStyle = '#BA8B53';
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(19, -28);
    ctx.bezierCurveTo(17, -36, 12, -36, 12.5, -29);
    ctx.quadraticCurveTo(13, -26, 18, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Continuous S-curved neck flowing organically into brow & gentle snout
    ctx.fillStyle = neckGrad;
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-4, 13);
    // Lower throat sweeping down then gracefully up
    ctx.bezierCurveTo(9, 17, 20, 12, 21.5, -2);
    // Under-chin curve into gentle rounded muzzle
    ctx.bezierCurveTo(22.5, -11, 25, -11, 31, -11.5);
    ctx.bezierCurveTo(37, -12, 38.5, -16, 36.5, -20.5);
    ctx.bezierCurveTo(34.5, -24.5, 29, -25.5, 24.5, -27.5);
    // Rounded friendly brow & crown
    ctx.bezierCurveTo(20, -30, 14, -27.5, 13, -21);
    // Upper S-curve down back of neck
    ctx.bezierCurveTo(12, -10, 8, -2, -2, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft muzzle highlight
    ctx.fillStyle = 'rgba(255, 238, 208, 0.45)';
    ctx.beginPath();
    ctx.ellipse(30.5, -17.5, 4.8, 3.6, -0.15, 0, TAU);
    ctx.fill();

    // Cute soft neck tuft under chin
    ctx.strokeStyle = LINE_SOFT;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(20.5, -8.5);
    ctx.quadraticCurveTo(18, -5, 19.5, -2);
    ctx.stroke();

    // Front floppy rounded ear with warm inner shade
    ctx.fillStyle = '#D5A970';
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(15.5, -26.5);
    ctx.bezierCurveTo(12, -33.5, 6.2, -31.5, 8.2, -25.8);
    ctx.quadraticCurveTo(10, -23.5, 14.5, -24.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#DDA982';
    ctx.beginPath();
    ctx.moveTo(13.2, -26.5);
    ctx.quadraticCurveTo(10.2, -30.5, 9.8, -26.2);
    ctx.quadraticCurveTo(11.2, -25.2, 13.2, -26.5);
    ctx.closePath();
    ctx.fill();

    // Gentle nostril & warm smiling mouth
    ctx.fillStyle = LINE;
    ctx.beginPath();
    ctx.ellipse(33.2, -18.5, 1.6, 1.1, -0.25, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(28.5, -13.8);
    ctx.quadraticCurveTo(32.5, -11.6, 35.8, -14.2);
    ctx.stroke();

    // Expressive friendly camel eye with white shine dot (blinks gently)
    const periodicBlink = Math.sin(time * 0.85) > 0.985;
    const isBlinking = periodicBlink || (bumpTimer > 0.24 && bumpTimer < 0.44);
    if (isBlinking) {
        ctx.strokeStyle = LINE;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(20.5, -21.2);
        ctx.quadraticCurveTo(23.2, -18.8, 26.0, -21.2);
        ctx.stroke();
    } else {
        ctx.fillStyle = '#382518';
        ctx.beginPath();
        ctx.arc(23.2, -21.4, 2.7, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(24.1, -22.3, 1.0, 0, TAU);
        ctx.fill();
    }

    // Soft woven camel bridle strap & golden ring
    ctx.strokeStyle = '#9E4E43';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(27.5, -12.2);
    ctx.quadraticCurveTo(23.5, -16, 24.0, -24.8);
    ctx.moveTo(23.8, -18.5);
    ctx.quadraticCurveTo(18.5, -19.5, 14.5, -23.5);
    ctx.stroke();

    ctx.fillStyle = GOLD_LIGHT;
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(24.2, -15.5, 2.3, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.restore(); // neck & head

    // 5. Near-side organic legs
    drawOrganicCamelLeg(-13, -29.5, gaitRearNear, false, false);
    drawOrganicCamelLeg(17.5, -29.5, gaitFrontNear, true, false);

    // 6. Flowing plum & dusty-gold saddle blanket with swaying tassels
    ctx.save();
    const blanketGrad = ctx.createLinearGradient(-20, -64, 18, -32);
    blanketGrad.addColorStop(0, PLUM_TOP);
    blanketGrad.addColorStop(0.6, PLUM_MID);
    blanketGrad.addColorStop(1, PLUM_DEEP);

    const hemShift = swayLag * 0.65;
    ctx.fillStyle = blanketGrad;
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-18.5, -55);
    ctx.bezierCurveTo(-11, -67, 10, -67, 17.5, -55);
    ctx.bezierCurveTo(20, -47, 20.5, -40, 19 + hemShift * 0.35, -34.5);
    ctx.bezierCurveTo(8, -31.5, -9, -31.5, -20.5 + hemShift * 0.35, -34.5);
    ctx.bezierCurveTo(-21, -41, -20.5, -48, -18.5, -55);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft drape fold shading inside blanket
    ctx.strokeStyle = 'rgba(42, 24, 44, 0.34)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-11, -55);
    ctx.quadraticCurveTo(-12.5, -45, -11.5, -36);
    ctx.moveTo(10, -55);
    ctx.quadraticCurveTo(11.5, -45, 10.5, -36);
    ctx.stroke();

    // Dusty gold ornamental border band
    ctx.strokeStyle = GOLD_MID;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-18.5 + hemShift * 0.2, -39.5);
    ctx.quadraticCurveTo(0, -36.5, 18.0 + hemShift * 0.2, -39.5);
    ctx.stroke();

    ctx.strokeStyle = GOLD_LIGHT;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-18.2 + hemShift * 0.2, -41.5);
    ctx.quadraticCurveTo(0, -38.5, 17.7 + hemShift * 0.2, -41.5);
    ctx.stroke();

    // Small woven folk diamonds
    ctx.fillStyle = GOLD_LIGHT;
    for (let i = -1; i <= 1; i++) {
        const dx = i * 9.5;
        const dy = -48.5;
        ctx.beginPath();
        ctx.moveTo(dx, dy - 3.6);
        ctx.lineTo(dx + 3.4, dy);
        ctx.lineTo(dx, dy + 3.6);
        ctx.lineTo(dx - 3.4, dy);
        ctx.closePath();
        ctx.fill();
    }

    // Individual delicate gold tassels swaying with movement
    for (let i = 0; i < 6; i++) {
        const tx = -16.5 + i * 6.6;
        const ty = -34.2 + (i === 0 || i === 5 ? -0.4 : 0.4);
        const ts = swayLag + Math.sin(time * 4.5 + i * 0.7) * 1.1;
        ctx.strokeStyle = GOLD_DEEP;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.quadraticCurveTo(tx + ts * 0.45, ty + 3.5, tx + ts * 0.85, ty + 6.2);
        ctx.stroke();

        ctx.fillStyle = GOLD_LIGHT;
        ctx.beginPath();
        ctx.arc(tx + ts * 0.85, ty + 6.6, 1.8, 0, TAU);
        ctx.fill();
    }
    ctx.restore();

    // 7. Saddle-hung warm glowing brass lantern with soft radial light halo
    const lanternHookX = 18.5;
    const lanternHookY = -49;
    const lanternSwing = clamp(
        Math.sin(time * 3.1 + walkCycle * 0.5) * 0.14 - (vx * facing) * 0.00055,
        -0.36,
        0.36
    );
    ctx.save();
    ctx.translate(lanternHookX, lanternHookY);

    // Tiny carved wooden pommel hook
    ctx.fillStyle = '#7A4F2C';
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 2.8, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.rotate(lanternSwing);

    // Small crisp glow right at the lantern glass (broad halo is drawn behind the camel)
    drawSoftHalo(
        ctx,
        0,
        12,
        16 * lPulse,
        'rgba(255, 245, 200, 0.24)',
        'rgba(255, 214, 102, 0.10)',
        'rgba(224, 159, 62, 0)'
    );

    // Chain loop
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.lineTo(0, 6);
    ctx.stroke();

    // Lantern cap
    ctx.fillStyle = '#6B482C';
    ctx.beginPath();
    ctx.moveTo(-4.8, 8.2);
    ctx.quadraticCurveTo(0, 3.8, 4.8, 8.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing lantern glass
    ctx.fillStyle = PALETTE.goldBright;
    ctx.beginPath();
    ctx.moveTo(-3.8, 8.2);
    ctx.lineTo(-3.2, 16.5);
    ctx.quadraticCurveTo(0, 17.8, 3.2, 16.5);
    ctx.lineTo(3.8, 8.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Warm flame core
    ctx.fillStyle = PALETTE.goldCore;
    ctx.beginPath();
    ctx.ellipse(0, 12.6, 1.9, 2.8, 0, 0, TAU);
    ctx.fill();

    // Lantern brass base
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-4.2, 16.8);
    ctx.lineTo(4.2, 16.8);
    ctx.stroke();
    ctx.restore();

    // 8. Expressive Wise Man riding comfortably atop the saddle
    const riderBob = isMoving ? Math.sin(walkCycle * 2 - 0.55) * -1.9 : 0;
    const riderLean = isMoving ? 0.04 * speedRatio : 0;
    ctx.save();
    ctx.translate(-1, -59 + riderBob);
    ctx.rotate(riderLean);

    // Smooth curved leather reins from rider hand to camel bridle
    const neckRad = headTilt;
    const bridleLocalX = 18 + 24.2 * Math.cos(neckRad) - (-15.5) * Math.sin(neckRad);
    const bridleLocalY = -45 + 24.2 * Math.sin(neckRad) + (-15.5) * Math.cos(neckRad);
    const reinTargetX = bridleLocalX - (-1);
    const reinTargetY = bridleLocalY - (-59 + riderBob);

    ctx.strokeStyle = '#6E472C';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(14, -15);
    ctx.quadraticCurveTo(22, -2, reinTargetX, reinTargetY);
    ctx.stroke();

    // Seated lower robe & gentle leather sandal tucked against saddle
    ctx.fillStyle = GOLD_MID;
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-5, -2);
    ctx.quadraticCurveTo(4, -3, 9, 4);
    ctx.quadraticCurveTo(10, 11, 5, 13);
    ctx.quadraticCurveTo(-2, 12, -5, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sandal foot
    ctx.fillStyle = '#7A5234';
    ctx.beginPath();
    ctx.ellipse(5.5, 14.2, 4.6, 2.3, 0.15, 0, TAU);
    ctx.fill();
    ctx.stroke();

    // Flowing plum outer cloak draped behind shoulders
    const cloakGrad = ctx.createLinearGradient(-15, -28, 8, 6);
    cloakGrad.addColorStop(0, PLUM_TOP);
    cloakGrad.addColorStop(0.58, PLUM_MID);
    cloakGrad.addColorStop(1, PLUM_DEEP);

    const cloakWave = swayLag * 0.55;
    ctx.fillStyle = cloakGrad;
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-8, -24);
    ctx.bezierCurveTo(-18, -19, -20 + cloakWave, -6, -18 + cloakWave, 5);
    ctx.quadraticCurveTo(-9, 8, -1, 4);
    ctx.bezierCurveTo(6, 0, 8, -12, 6, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dusty gold inner tunic front & gentle draped folds
    const tunicGrad = ctx.createLinearGradient(-4, -25, 10, 4);
    tunicGrad.addColorStop(0, GOLD_LIGHT);
    tunicGrad.addColorStop(0.55, GOLD_MID);
    tunicGrad.addColorStop(1, GOLD_DEEP);

    ctx.fillStyle = tunicGrad;
    ctx.beginPath();
    ctx.moveTo(-4, -24.5);
    ctx.quadraticCurveTo(4, -25, 8.5, -21);
    ctx.bezierCurveTo(11, -13, 10, -4, 7.5, 3);
    ctx.quadraticCurveTo(1, 5.5, -5, 3.5);
    ctx.bezierCurveTo(-6, -6, -6, -16, -4, -24.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft gold sash across cloak shoulder
    ctx.strokeStyle = GOLD_LIGHT;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-6, -23.5);
    ctx.quadraticCurveTo(1, -15, 7, -9);
    ctx.stroke();

    // Delicate fabric fold lines
    ctx.strokeStyle = LINE_SOFT;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-11, -15);
    ctx.quadraticCurveTo(-14 + cloakWave * 0.5, -6, -12 + cloakWave * 0.6, 2);
    ctx.moveTo(-5, -13);
    ctx.quadraticCurveTo(-7, -5, -5.5, 2.5);
    ctx.stroke();

    // Expressive Wise Man Head (clear warm proportions; turban sits cleanly ABOVE eyes)
    const skinGrad = ctx.createRadialGradient(2, -37, 1, 1, -34, 10.5);
    skinGrad.addColorStop(0, SKIN_LIGHT);
    skinGrad.addColorStop(1, SKIN_MID);

    ctx.fillStyle = skinGrad;
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.ellipse(1.5, -34.2, 8.8, 9.4, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();

    // Small warm ear on left side
    ctx.fillStyle = SKIN_MID;
    ctx.beginPath();
    ctx.ellipse(-6.8, -33.5, 2.2, 3.0, -0.15, 0, TAU);
    ctx.fill();
    ctx.stroke();

    // Soft rosy cheek blush
    ctx.fillStyle = 'rgba(208, 114, 96, 0.28)';
    ctx.beginPath();
    ctx.ellipse(4.8, -31.8, 2.4, 1.5, 0, 0, TAU);
    ctx.fill();

    // Well-shaped rounded beard framing jaw cleanly without hiding smile
    const beardGrad = ctx.createLinearGradient(0, -32, 0, -21);
    beardGrad.addColorStop(0, BEARD_LIGHT);
    beardGrad.addColorStop(1, BEARD_DARK);

    ctx.fillStyle = beardGrad;
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-5.2, -31.2);
    ctx.bezierCurveTo(-5.6, -24.5, -0.8, -21.2, 3.6, -21.8);
    ctx.bezierCurveTo(8.0, -22.4, 10.2, -26.8, 9.4, -30.5);
    // Gentle jaw opening leaving mouth/smile clearly visible
    ctx.quadraticCurveTo(6.6, -27.2, 2.5, -27.8);
    ctx.quadraticCurveTo(-1.2, -28.4, -5.2, -31.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Two expressive friendly eyes with white shine dots (well below turban rim!)
    ctx.fillStyle = '#382518';
    ctx.beginPath();
    ctx.arc(0.4, -34.8, 1.35, 0, TAU);
    ctx.arc(5.8, -34.8, 1.35, 0, TAU);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0.85, -35.25, 0.55, 0, TAU);
    ctx.arc(6.25, -35.25, 0.55, 0, TAU);
    ctx.fill();

    // Soft arched eyebrows
    ctx.strokeStyle = BEARD_DARK;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(-1.4, -37.2);
    ctx.quadraticCurveTo(0.4, -38.4, 2.0, -37.4);
    ctx.moveTo(4.2, -37.4);
    ctx.quadraticCurveTo(5.8, -38.4, 7.6, -37.1);
    ctx.stroke();

    // Gentle rounded nose & warm smiling mouth
    ctx.strokeStyle = 'rgba(74, 53, 37, 0.55)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(3.4, -34.2);
    ctx.quadraticCurveTo(4.6, -32.2, 3.0, -31.8);
    ctx.stroke();

    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(1.2, -30.2);
    ctx.quadraticCurveTo(3.5, -28.3, 6.0, -30.1);
    ctx.stroke();

    // Layered rounded turban with soft fabric folds (sits cleanly ABOVE eyebrows!)
    const turbanGrad = ctx.createLinearGradient(-10, -52, 11, -39);
    turbanGrad.addColorStop(0, '#FAF4E4');
    turbanGrad.addColorStop(0.65, '#ECE0C6');
    turbanGrad.addColorStop(1, '#D8C49F');

    ctx.fillStyle = turbanGrad;
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-8.8, -40.2);
    ctx.bezierCurveTo(-13.2, -45.5, -8.5, -53.2, 1.0, -53.0);
    ctx.bezierCurveTo(10.5, -52.8, 13.6, -45.2, 9.6, -40.0);
    ctx.quadraticCurveTo(0.6, -38.6, -8.8, -40.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft woven turban fold curves
    ctx.strokeStyle = PLUM_MID;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-8.2, -41.4);
    ctx.quadraticCurveTo(0.8, -44.2, 9.2, -41.2);
    ctx.stroke();

    ctx.strokeStyle = GOLD_MID;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-7.2, -46.8);
    ctx.quadraticCurveTo(1.2, -42.5, 8.8, -46.6);
    ctx.moveTo(-3.5, -51.5);
    ctx.quadraticCurveTo(3.0, -47.0, 7.6, -49.2);
    ctx.stroke();

    // Delicate golden jewel accent brooch with tiny sparkle dot
    ctx.fillStyle = GOLD_LIGHT;
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(6.0, -44.4, 2.7, 3.3, 0.12, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(5.3, -45.5, 0.85, 0, TAU);
    ctx.fill();

    // Naturally draped arm & hand holding the camel reins
    ctx.fillStyle = PLUM_MID;
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(0.5, -21.5);
    ctx.bezierCurveTo(6.5, -22.5, 11.5, -19.5, 14.2, -16.8);
    ctx.lineTo(12.2, -12.6);
    ctx.bezierCurveTo(7.8, -14.2, 3.5, -14.5, -1.8, -14.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dusty gold sleeve cuff
    ctx.strokeStyle = GOLD_LIGHT;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(11.6, -16.9);
    ctx.lineTo(10.6, -13.1);
    ctx.stroke();

    // Warm hand resting on reins
    ctx.fillStyle = SKIN_LIGHT;
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(14.2, -14.8, 2.7, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.restore(); // rider
    ctx.restore(); // camel

    // Subtle pulsing golden upward Jump Hint arrow when child bumps into obstacle
    const hintTimer = Math.max(0, Number(player.jumpHintTimer) || 0);
    if (hintTimer > 0) {
        const fade = clamp(hintTimer / 0.35, 0, 1);
        const bob = Math.sin(time * 6.4) * 5;
        const hx = px + (facingRight ? 34 : -34);
        const hy = py - 126 + bob;

        ctx.save();
        ctx.globalAlpha = 0.92 * fade;

        // Soft warm pill backdrop (dynamically sized for localized labels)
        const resolvedJumpLabel = typeof jumpLabel === 'string' && jumpLabel.trim() ? jumpLabel : 'Jump';
        ctx.font = '700 11.5px system-ui, -apple-system, "Segoe UI", sans-serif';
        const pillW = Math.max(50, Math.ceil(ctx.measureText(resolvedJumpLabel).width + 20));
        drawSoftHalo(ctx, hx, hy, Math.max(34, pillW * 0.68), 'rgba(255, 232, 148, 0.55)', 'rgba(224, 159, 62, 0.18)', 'rgba(224, 159, 62, 0)');

        ctx.fillStyle = 'rgba(250, 245, 234, 0.92)';
        ctx.strokeStyle = PALETTE.gold;
        ctx.lineWidth = 2.0;
        drawRoundedRect(ctx, hx - pillW / 2, hy - 12, pillW, 24, 12);
        ctx.fill();
        ctx.stroke();

        // Upward chevron arrows
        ctx.strokeStyle = LINE;
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(hx - 6, hy - 18);
        ctx.lineTo(hx, hy - 25);
        ctx.lineTo(hx + 6, hy - 18);
        ctx.stroke();

        ctx.strokeStyle = PALETTE.goldBright;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(hx - 6, hy - 24);
        ctx.lineTo(hx, hy - 31);
        ctx.lineTo(hx + 6, hy - 24);
        ctx.stroke();

        ctx.fillStyle = LINE;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(resolvedJumpLabel, hx, hy + 0.5);

        ctx.restore();
    }
}

export function createStarRenderer(canvas, rendererOptions = {}) {
    const t = typeof rendererOptions?.t === 'function' ? rendererOptions.t : null;
    const translatedJump = t ? t('adventures.follow_the_star.common.jump') : '';
    const defaultJumpLabel =
        translatedJump && translatedJump !== 'adventures.follow_the_star.common.jump'
            ? translatedJump
            : 'Jump';
    const ctx = canvas.getContext('2d');
    let cssW = LOGICAL_W;
    let cssH = LOGICAL_H;
    let dpr = 1;

    // Derived layout metrics recalculated in resize()
    let scale = 1;
    let worldLeftX = 0; // screen pixel offset where logical world origin sits (usually 0)
    let worldTopY = 0; // screen pixel offset of logical y=0
    let visibleWorldW = LOGICAL_W;
    let groundScreenY = GROUND_Y;

    function resize(width, height) {
        const w = Math.max(1, Math.round(Number(width) || canvas.clientWidth || LOGICAL_W));
        const h = Math.max(1, Math.round(Number(height) || canvas.clientHeight || LOGICAL_H));
        dpr = clamp(window.devicePixelRatio || 1, 1, 2);
        cssW = w;
        cssH = h;

        if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
            canvas.width = Math.round(cssW * dpr);
            canvas.height = Math.round(cssH * dpr);
        }

        const aspect = cssW / cssH;
        if (aspect >= 1.35) {
            // Desktop / wide landscape: keep crisp vertical fit so ground + Star are framed generously
            scale = cssH / LOGICAL_H;
            visibleWorldW = cssW / scale;
            worldTopY = 0;
            worldLeftX = 0;
            groundScreenY = GROUND_Y * scale;
        } else {
            // Tablet / mobile portrait: zoom gently for readable camel while preserving generous lookahead
            const targetVisibleW = aspect < 0.62 ? 650 : 880;
            scale = cssW / targetVisibleW;
            visibleWorldW = cssW / scale;
            // Place GROUND_Y around 68% down portrait screens (leaves rich sky + space for touch buttons)
            groundScreenY = cssH * (aspect < 0.62 ? 0.68 : 0.70);
            worldTopY = groundScreenY - GROUND_Y * scale;
            worldLeftX = 0;
        }
    }

    resize(canvas.clientWidth || LOGICAL_W, canvas.clientHeight || LOGICAL_H);

    // ------------------------------------------------------------------
    // Background & Parallax Layers
    // ------------------------------------------------------------------
    function drawSky(scenery, time) {
        const grad = ctx.createLinearGradient(0, 0, 0, groundScreenY);
        for (let i = 0; i < scenery.sky.length; i++) {
            grad.addColorStop(scenery.sky[i].stop, scenery.sky[i].color);
        }
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, cssW, groundScreenY + 4);

        // Warm golden horizon glow spill in Scenery 4 (Bethlehem ahead!)
        if (scenery.id === 4) {
            const gx = cssW * 0.84;
            const gy = groundScreenY * 0.56;
            const gr = Math.max(cssW, cssH) * 0.62;
            const spill = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
            spill.addColorStop(0, 'rgba(255, 224, 138, 0.24)');
            spill.addColorStop(0.45, 'rgba(224, 159, 62, 0.10)');
            spill.addColorStop(1, 'rgba(224, 159, 62, 0)');
            ctx.fillStyle = spill;
            ctx.fillRect(0, 0, cssW, groundScreenY + 4);
        }

        // Twinkling starfield
        const starCount = scenery.starCount;
        const skySpanY = groundScreenY * 0.86;
        for (let i = 0; i < starCount; i++) {
            const st = SKY_STARS[i];
            const sx = st.x * cssW;
            const sy = st.y * skySpanY;
            const twinkle = 0.52 + 0.48 * Math.sin(time * st.speed + st.phase);
            const alpha = scenery.starAlpha * twinkle;
            const color = st.warm
                ? `rgba(255, 243, 209, ${alpha.toFixed(3)})`
                : `rgba(244, 246, 252, ${alpha.toFixed(3)})`;

            if (st.sparkle) {
                drawFourPointStar(ctx, sx, sy, st.r * 2.5, st.r * 0.65, color);
            } else {
                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.arc(sx, sy, st.r, 0, TAU);
                ctx.fill();
            }
        }

        // Scenery 1: Soft pastel dusk cloud wisps
        if (scenery.id === 1) {
            ctx.save();
            for (let i = 0; i < DUSK_CLOUDS.length; i++) {
                const c = DUSK_CLOUDS[i];
                const drift = ((c.x * (cssW + 300) + time * c.speed) % (cssW + 300)) - 150;
                const cy = c.y * groundScreenY;
                const cw = c.w * scale;
                const ch = c.h * scale;
                const cg = ctx.createLinearGradient(drift, cy - ch, drift, cy + ch);
                cg.addColorStop(0, 'rgba(255, 232, 186, 0.30)');
                cg.addColorStop(1, 'rgba(214, 152, 106, 0.08)');
                ctx.fillStyle = cg;
                ctx.beginPath();
                ctx.ellipse(drift, cy, cw * 0.5, ch * 0.5, 0, 0, TAU);
                ctx.ellipse(drift - cw * 0.24, cy + ch * 0.14, cw * 0.32, ch * 0.36, 0, 0, TAU);
                ctx.ellipse(drift + cw * 0.25, cy + ch * 0.12, cw * 0.34, ch * 0.38, 0, 0, TAU);
                ctx.fill();
            }
            ctx.restore();
        }

        // Scenery 3: Bright silver-gold crescent moon with gentle halo
        if (scenery.id === 3) {
            const mx = cssW * 0.18;
            const my = Math.max(76, groundScreenY * 0.24);
            const mr = clamp(28 * scale, 18, 34);
            drawSoftHalo(
                ctx,
                mx,
                my,
                mr * 4.0,
                'rgba(255, 244, 212, 0.32)',
                'rgba(255, 235, 182, 0.10)',
                'rgba(255, 235, 182, 0)'
            );
            ctx.save();
            ctx.translate(mx, my);
            ctx.rotate(-0.32);
            ctx.fillStyle = '#FFF3D1';
            ctx.strokeStyle = 'rgba(43, 29, 20, 0.25)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(0, 0, mr, 0, TAU);
            ctx.fill();
            ctx.stroke();

            // Crescent shadow bite matched to sky blue
            ctx.fillStyle = '#182A3C';
            ctx.beginPath();
            ctx.arc(mr * 0.38, -mr * 0.14, mr * 0.84, 0, TAU);
            ctx.fill();
            ctx.restore();
        }
    }

    function drawGuidingStar(scenery, time, camX, finishX, isFinale) {
        const defaultX = cssW * 0.80;
        const baseY = clamp(groundScreenY * 0.20, 62, 138);
        let starX = defaultX;
        let starY = baseY;
        let finaleBoost = 0;

        if (isFinale && Number.isFinite(finishX)) {
            const stableScreenX = worldLeftX + (finishX - camX) * scale;
            const approach = clamp(1 - (stableScreenX - cssW * 0.56) / (cssW * 0.72), 0, 1);
            finaleBoost = approach;
            starX = lerp(defaultX, clamp(stableScreenX, cssW * 0.42, cssW * 0.82), approach);
            starY = lerp(baseY, Math.max(58, groundScreenY - 245 * scale), approach * 0.65);
        }

        const pulse = 1 + Math.sin(time * 2.1) * 0.08;
        const starR = clamp((28 + finaleBoost * 10) * Math.max(0.75, scale), 20, 44) * pulse;

        ctx.save();

        // Diagonal golden guiding beams sweeping ahead/down toward the path or stable
        const beamAngle = isFinale && finaleBoost > 0.2
            ? Math.PI / 2
            : Math.PI * 0.60;
        const beamLen = groundScreenY * 1.12;
        const beamSpread = (0.16 + finaleBoost * 0.12);

        const bg = ctx.createLinearGradient(
            starX,
            starY,
            starX + Math.cos(beamAngle) * beamLen,
            starY + Math.sin(beamAngle) * beamLen
        );
        const alpha = scenery.starBeamAlpha + finaleBoost * 0.14;
        bg.addColorStop(0, `rgba(255, 243, 209, ${(alpha * 1.1).toFixed(3)})`);
        bg.addColorStop(0.5, `rgba(255, 214, 102, ${(alpha * 0.45).toFixed(3)})`);
        bg.addColorStop(1, 'rgba(255, 214, 102, 0)');

        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(starX, starY);
        ctx.lineTo(
            starX + Math.cos(beamAngle - beamSpread) * beamLen,
            starY + Math.sin(beamAngle - beamSpread) * beamLen
        );
        ctx.lineTo(
            starX + Math.cos(beamAngle + beamSpread) * beamLen,
            starY + Math.sin(beamAngle + beamSpread) * beamLen
        );
        ctx.closePath();
        ctx.fill();

        // Broad atmospheric golden halos
        drawSoftHalo(
            ctx,
            starX,
            starY,
            starR * 4.6,
            'rgba(255, 244, 212, 0.42)',
            'rgba(255, 209, 102, 0.16)',
            'rgba(224, 159, 62, 0)'
        );
        drawSoftHalo(
            ctx,
            starX,
            starY,
            starR * 2.1,
            'rgba(255, 253, 244, 0.85)',
            'rgba(255, 214, 102, 0.36)',
            'rgba(255, 214, 102, 0)'
        );

        // 8-pointed radiant Star of Bethlehem
        ctx.save();
        ctx.translate(starX, starY);
        ctx.rotate(Math.sin(time * 0.45) * 0.04);

        // Diagonal secondary points (4-point rotated 45 deg)
        ctx.save();
        ctx.rotate(Math.PI / 4);
        drawFourPointStar(ctx, 0, 0, starR * 0.72, starR * 0.14, PALETTE.goldBright);
        ctx.restore();

        // Long lower tail ray (classic Bethlehem star motif)
        ctx.fillStyle = PALETTE.goldGlow;
        ctx.beginPath();
        ctx.moveTo(-starR * 0.11, 0);
        ctx.lineTo(0, starR * 1.95);
        ctx.lineTo(starR * 0.11, 0);
        ctx.closePath();
        ctx.fill();

        // Cardinal bright rays
        drawFourPointStar(ctx, 0, 0, starR * 1.25, starR * 0.18, PALETTE.goldGlow);

        // Crisp pure cream-gold core
        ctx.fillStyle = PALETTE.goldCore;
        ctx.beginPath();
        ctx.arc(0, 0, starR * 0.24, 0, TAU);
        ctx.fill();

        ctx.restore();
        ctx.restore();
    }

    function drawScenery1Parallax(scenery, camX, time) {
        // Far rolling golden dunes (0.12x parallax)
        const farShift = camX * 0.12 * scale;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(-20, groundScreenY + 4);
        const step = 36;
        for (let sx = -20; sx <= cssW + step; sx += step) {
            const wx = (sx + farShift) / scale;
            const duneY = groundScreenY - (128 + Math.sin(wx * 0.0028) * 34 + Math.cos(wx * 0.0011) * 18) * scale;
            ctx.lineTo(sx, duneY);
        }
        ctx.lineTo(cssW + step, groundScreenY + 4);
        ctx.closePath();
        const farG = ctx.createLinearGradient(0, groundScreenY - 190 * scale, 0, groundScreenY);
        farG.addColorStop(0, scenery.farColorA);
        farG.addColorStop(1, scenery.farColorB);
        ctx.fillStyle = farG;
        ctx.fill();
        ctx.strokeStyle = scenery.farLine;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Serene shimmering oasis pool reflection nestled between distant dunes
        const oasisPeriod = 980;
        const oasisParallaxX = camX * 0.18;
        const firstOasis = Math.floor((oasisParallaxX - 240) / oasisPeriod) * oasisPeriod;
        for (let ox = firstOasis; ox < oasisParallaxX + visibleWorldW + 300; ox += oasisPeriod) {
            const screenX = (ox - oasisParallaxX + 460) * scale;
            const oasisY = groundScreenY - 62 * scale;
            const ow = 135 * scale;
            const oh = 16 * scale;
            ctx.fillStyle = 'rgba(78, 154, 158, 0.72)';
            ctx.beginPath();
            ctx.ellipse(screenX, oasisY, ow, oh, 0, 0, TAU);
            ctx.fill();
            ctx.strokeStyle = 'rgba(255, 243, 209, 0.55)';
            ctx.lineWidth = 1.5;
            const shimmer = Math.sin(time * 2.2 + ox) * 8 * scale;
            ctx.beginPath();
            ctx.moveTo(screenX - 42 * scale + shimmer, oasisY - 2 * scale);
            ctx.lineTo(screenX + 26 * scale + shimmer, oasisY - 2 * scale);
            ctx.stroke();
        }

        // Midground warm sandstone hills (0.35x parallax)
        const midShift = camX * 0.35 * scale;
        ctx.beginPath();
        ctx.moveTo(-20, groundScreenY + 4);
        for (let sx = -20; sx <= cssW + step; sx += step) {
            const wx = (sx + midShift) / scale;
            const hY = groundScreenY - (62 + Math.sin(wx * 0.0044 + 1.2) * 20 + Math.cos(wx * 0.0021) * 14) * scale;
            ctx.lineTo(sx, hY);
        }
        ctx.lineTo(cssW + step, groundScreenY + 4);
        ctx.closePath();
        const midG = ctx.createLinearGradient(0, groundScreenY - 105 * scale, 0, groundScreenY);
        midG.addColorStop(0, scenery.midColorA);
        midG.addColorStop(1, scenery.midColorB);
        ctx.fillStyle = midG;
        ctx.fill();
        ctx.strokeStyle = scenery.midLine;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Midground swaying date palms (0.35x parallax)
        const palmPeriod = 340;
        const palmCam = camX * 0.35;
        const firstPalm = Math.floor((palmCam - 180) / palmPeriod) * palmPeriod;
        for (let px = firstPalm; px < palmCam + visibleWorldW + 220; px += palmPeriod) {
            const idx = Math.round(px / palmPeriod);
            const h = hash01(idx * 9.3 + 2.7);
            const sx = (px - palmCam + h * 90) * scale;
            const wx = px + h * 90;
            const groundH = groundScreenY - (56 + Math.sin(wx * 0.0044 + 1.2) * 18) * scale;
            const palmH = (74 + h * 46) * scale;
            const sway = Math.sin(time * 1.15 + idx) * 6 * scale;
            const lean = (h - 0.5) * 26 * scale + sway;

            drawDatePalmSilhouette(ctx, sx, groundH + 8 * scale, palmH, lean, scale, idx);
        }

        ctx.restore();
    }

    function drawDatePalmSilhouette(ctx, x, baseY, height, lean, s, seed) {
        const topX = x + lean;
        const topY = baseY - height;

        ctx.save();
        // Curved trunk
        ctx.strokeStyle = '#5B3922';
        ctx.lineWidth = 9 * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, baseY);
        ctx.quadraticCurveTo(x + lean * 0.25, baseY - height * 0.52, topX, topY);
        ctx.stroke();

        ctx.strokeStyle = '#7A4F30';
        ctx.lineWidth = 5 * s;
        ctx.stroke();

        // Frond clusters
        const frondCount = 6;
        for (let i = 0; i < frondCount; i++) {
            const spread = -1.35 + (i / (frondCount - 1)) * 2.7;
            const dir = spread >= 0 ? 1 : -1;
            const len = (36 + (i % 2) * 12) * s;
            const ex = topX + Math.sin(spread) * len * 1.15;
            const ey = topY - Math.cos(spread) * len * 0.42 + Math.abs(spread) * 20 * s;

            ctx.fillStyle = i % 2 === 0 ? '#50613A' : '#3E4E2E';
            ctx.beginPath();
            ctx.moveTo(topX, topY);
            ctx.quadraticCurveTo(
                topX + (ex - topX) * 0.5,
                topY - 14 * s + (i % 2) * 3 * s,
                ex,
                ey
            );
            ctx.quadraticCurveTo(
                topX + (ex - topX) * 0.48 - dir * 2 * s,
                topY - 4 * s,
                topX,
                topY + 2 * s
            );
            ctx.closePath();
            ctx.fill();
        }

        // Tiny warm date cluster hint
        ctx.fillStyle = seed % 2 === 0 ? '#B56335' : '#8D5524';
        ctx.beginPath();
        ctx.arc(topX - 4 * s, topY + 6 * s, 3.2 * s, 0, TAU);
        ctx.arc(topX + 4 * s, topY + 6 * s, 3.2 * s, 0, TAU);
        ctx.fill();
        ctx.restore();
    }

    function drawScenery2Parallax(scenery, camX, time) {
        // Distant layered canyon mesas (0.12x parallax)
        const mesaCam = camX * 0.12;
        const mesaPeriod = 420;
        const firstMesa = Math.floor((mesaCam - 220) / mesaPeriod) * mesaPeriod;

        ctx.save();
        for (let mx = firstMesa; mx < mesaCam + visibleWorldW + 300; mx += mesaPeriod) {
            const idx = Math.round(mx / mesaPeriod);
            const h1 = hash01(idx * 5.7 + 1.3);
            const h2 = hash01(idx * 11.3 + 4.9);
            const sx = (mx - mesaCam) * scale;
            const mw = (190 + h1 * 130) * scale;
            const mh = (105 + h2 * 105) * scale;
            const topY = groundScreenY - mh;

            ctx.fillStyle = idx % 2 === 0 ? scenery.farColorA : scenery.farColorB;
            ctx.strokeStyle = scenery.farLine;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(sx - 38 * scale, groundScreenY + 4);
            ctx.lineTo(sx + 10 * scale, topY + mh * 0.25);
            ctx.lineTo(sx + 28 * scale, topY);
            ctx.lineTo(sx + mw - 30 * scale, topY);
            ctx.lineTo(sx + mw - 12 * scale, topY + mh * 0.28);
            ctx.lineTo(sx + mw + 40 * scale, groundScreenY + 4);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Subtle sedimentary mesa band
            ctx.fillStyle = 'rgba(214, 152, 106, 0.22)';
            ctx.fillRect(sx + 22 * scale, topY + mh * 0.34, mw - 44 * scale, 9 * scale);

            // Distant glowing desert campfire on alternate mesas
            if (idx % 2 === 0) {
                const fx = sx + mw * 0.56;
                const fy = groundScreenY - 26 * scale;
                const flicker = 0.8 + Math.sin(time * 5.2 + idx) * 0.2;
                drawSoftHalo(
                    ctx,
                    fx,
                    fy,
                    24 * scale * flicker,
                    'rgba(255, 198, 96, 0.72)',
                    'rgba(200, 109, 81, 0.26)',
                    'rgba(200, 109, 81, 0)'
                );
                ctx.fillStyle = '#FFE499';
                ctx.beginPath();
                ctx.arc(fx, fy, 3.0 * scale * flicker, 0, TAU);
                ctx.fill();
            }
        }

        // Midground canyon arches & rocky ledges (0.35x parallax)
        const midCam = camX * 0.35;
        const archPeriod = 540;
        const firstArch = Math.floor((midCam - 220) / archPeriod) * archPeriod;

        for (let ax = firstArch; ax < midCam + visibleWorldW + 300; ax += archPeriod) {
            const idx = Math.round(ax / archPeriod);
            const sx = (ax - midCam) * scale;
            const h = hash01(idx * 7.1 + 3.4);
            const aw = (165 + h * 65) * scale;
            const ah = (92 + h * 54) * scale;
            const topY = groundScreenY - ah;

            if (idx % 2 === 0) {
                // Storybook canyon rock arch
                ctx.fillStyle = scenery.midColorA;
                ctx.strokeStyle = scenery.midLine;
                ctx.lineWidth = 2.0;
                ctx.beginPath();
                ctx.moveTo(sx, groundScreenY + 4);
                ctx.lineTo(sx + 16 * scale, topY + 20 * scale);
                ctx.quadraticCurveTo(sx + aw * 0.5, topY - 12 * scale, sx + aw - 14 * scale, topY + 22 * scale);
                ctx.lineTo(sx + aw, groundScreenY + 4);
                ctx.lineTo(sx + aw - 36 * scale, groundScreenY + 4);
                ctx.quadraticCurveTo(sx + aw - 40 * scale, topY + 34 * scale, sx + aw * 0.5, topY + 30 * scale);
                ctx.quadraticCurveTo(sx + 40 * scale, topY + 34 * scale, sx + 36 * scale, groundScreenY + 4);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            } else {
                // Stepped sandstone ledge
                ctx.fillStyle = scenery.midColorB;
                ctx.strokeStyle = scenery.midLine;
                ctx.lineWidth = 1.8;
                ctx.beginPath();
                ctx.moveTo(sx, groundScreenY + 4);
                ctx.lineTo(sx + 12 * scale, topY + 28 * scale);
                ctx.lineTo(sx + aw * 0.52, topY + 28 * scale);
                ctx.lineTo(sx + aw * 0.56, topY);
                ctx.lineTo(sx + aw - 18 * scale, topY);
                ctx.lineTo(sx + aw, groundScreenY + 4);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            }
        }
        ctx.restore();
    }

    function drawScenery3Parallax(scenery, camX, time, stageId) {
        // Far rolling Judean olive hills (0.12x parallax)
        const farShift = camX * 0.12 * scale;
        const step = 36;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(-20, groundScreenY + 4);
        for (let sx = -20; sx <= cssW + step; sx += step) {
            const wx = (sx + farShift) / scale;
            const hy = groundScreenY - (118 + Math.sin(wx * 0.0026) * 32 + Math.cos(wx * 0.0014 + 0.8) * 20) * scale;
            ctx.lineTo(sx, hy);
        }
        ctx.lineTo(cssW + step, groundScreenY + 4);
        ctx.closePath();
        ctx.fillStyle = scenery.farColorB;
        ctx.fill();
        ctx.strokeStyle = scenery.farLine;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // On Stage 15, show tiny distant warm Bethlehem lights sparkling on the horizon!
        if (stageId === 15) {
            const bxBase = cssW * 0.72;
            const byBase = groundScreenY - 126 * scale;
            drawSoftHalo(
                ctx,
                bxBase + 40 * scale,
                byBase,
                92 * scale,
                'rgba(255, 214, 102, 0.25)',
                'rgba(224, 159, 62, 0.08)',
                'rgba(224, 159, 62, 0)'
            );
            for (let i = 0; i < 11; i++) {
                const lx = bxBase + (i - 2) * 14 * scale;
                const ly = byBase + (hash01(i * 4.1) * 18 - 6) * scale;
                const tw = 0.72 + Math.sin(time * 2.5 + i) * 0.28;
                ctx.fillStyle = `rgba(255, 224, 128, ${tw.toFixed(3)})`;
                ctx.fillRect(lx, ly, 4.5 * scale, 5.5 * scale);
            }
        }

        // Midground olive hills + terrace walls + gnarled olive trees (0.35x parallax)
        const midShift = camX * 0.35 * scale;
        ctx.beginPath();
        ctx.moveTo(-20, groundScreenY + 4);
        for (let sx = -20; sx <= cssW + step; sx += step) {
            const wx = (sx + midShift) / scale;
            const hy = groundScreenY - (64 + Math.sin(wx * 0.0038 + 2.0) * 18 + Math.cos(wx * 0.002) * 12) * scale;
            ctx.lineTo(sx, hy);
        }
        ctx.lineTo(cssW + step, groundScreenY + 4);
        ctx.closePath();
        ctx.fillStyle = scenery.midColorA;
        ctx.fill();
        ctx.strokeStyle = scenery.midLine;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Low limestone terrace wall bands + olive trees
        const propPeriod = 290;
        const midCam = camX * 0.35;
        const firstProp = Math.floor((midCam - 180) / propPeriod) * propPeriod;
        for (let px = firstProp; px < midCam + visibleWorldW + 220; px += propPeriod) {
            const idx = Math.round(px / propPeriod);
            const h = hash01(idx * 6.3 + 2.1);
            const sx = (px - midCam + h * 70) * scale;
            const wx = px + h * 70;
            const baseY = groundScreenY - (56 + Math.sin(wx * 0.0038 + 2.0) * 16) * scale;

            if (idx % 2 === 0) {
                // Low limestone terrace wall
                ctx.fillStyle = '#C9B99F';
                ctx.strokeStyle = 'rgba(43, 29, 20, 0.52)';
                ctx.lineWidth = 1.4;
                drawRoundedRect(ctx, sx - 58 * scale, baseY + 12 * scale, 116 * scale, 14 * scale, 4 * scale);
                ctx.fill();
                ctx.stroke();
            }

            // Gnarled olive tree
            const trunkH = (42 + h * 24) * scale;
            ctx.strokeStyle = '#524030';
            ctx.lineWidth = 8.5 * scale;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(sx, baseY + 14 * scale);
            ctx.quadraticCurveTo(sx - 6 * scale, baseY - trunkH * 0.4, sx + 3 * scale, baseY - trunkH);
            ctx.stroke();

            // Multi-puff muted olive canopy
            const cy = baseY - trunkH - 12 * scale;
            ctx.fillStyle = '#5D744C';
            ctx.strokeStyle = 'rgba(22, 32, 20, 0.55)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.ellipse(sx, cy, 34 * scale, 22 * scale, 0, 0, TAU);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#758E62';
            ctx.beginPath();
            ctx.ellipse(sx - 16 * scale, cy + 5 * scale, 20 * scale, 14 * scale, -0.15, 0, TAU);
            ctx.ellipse(sx + 16 * scale, cy + 3 * scale, 21 * scale, 14 * scale, 0.15, 0, TAU);
            ctx.fill();
        }
        ctx.restore();
    }

    function drawScenery4Parallax(scenery, camX, time) {
        // Distant cream limestone Bethlehem village silhouette (0.14x parallax)
        const vCam = camX * 0.14;
        const blockPeriod = 360;
        const firstBlock = Math.floor((vCam - 220) / blockPeriod) * blockPeriod;

        ctx.save();
        for (let bx = firstBlock; bx < vCam + visibleWorldW + 260; bx += blockPeriod) {
            const idx = Math.round(bx / blockPeriod);
            const sx = (bx - vCam) * scale;
            const houses = [
                { dx: 0, w: 66, h: 74, dome: true },
                { dx: 62, w: 84, h: 96, dome: false },
                { dx: 142, w: 58, h: 66, dome: true },
                { dx: 196, w: 94, h: 86, dome: false },
                { dx: 286, w: 72, h: 62, dome: false },
            ];

            for (let j = 0; j < houses.length; j++) {
                const hs = houses[j];
                const jitter = hash01(idx * 13.7 + j * 4.9) * 20;
                const hx = sx + hs.dx * scale;
                const hw = hs.w * scale;
                const hh = (hs.h + jitter) * scale;
                const hy = groundScreenY - hh - 26 * scale;

                ctx.fillStyle = j % 2 === 0 ? '#B7A790' : '#968773';
                ctx.strokeStyle = 'rgba(28, 22, 18, 0.45)';
                ctx.lineWidth = 1.4;
                ctx.fillRect(hx, hy, hw, hh + 30 * scale);
                ctx.strokeRect(hx, hy, hw, hh + 30 * scale);

                if (hs.dome) {
                    ctx.fillStyle = '#C9B9A0';
                    ctx.beginPath();
                    ctx.arc(hx + hw * 0.5, hy, hw * 0.34, Math.PI, 0);
                    ctx.fill();
                    ctx.stroke();
                }

                // Glowing warm amber windows
                const winCount = hw > 70 * scale ? 2 : 1;
                for (let w = 0; w < winCount; w++) {
                    const wx = hx + hw * ((w + 1) / (winCount + 1)) - 4 * scale;
                    const wy = hy + 18 * scale;
                    const glow = 0.78 + Math.sin(time * 2.0 + idx + j + w) * 0.18;
                    ctx.fillStyle = `rgba(255, 214, 102, ${glow.toFixed(3)})`;
                    drawRoundedRect(ctx, wx, wy, 9 * scale, 13 * scale, 3 * scale);
                    ctx.fill();
                }
            }
        }

        // Midground stone arches, cypress trees & hanging village lanterns (0.38x parallax)
        const mCam = camX * 0.38;
        const mPeriod = 380;
        const firstM = Math.floor((mCam - 220) / mPeriod) * mPeriod;
        for (let mx = firstM; mx < mCam + visibleWorldW + 260; mx += mPeriod) {
            const idx = Math.round(mx / mPeriod);
            const sx = (mx - mCam) * scale;

            // Slender Mediterranean cypress tree
            const cx = sx + 22 * scale;
            const ch = (98 + (idx % 2) * 24) * scale;
            ctx.fillStyle = '#2F4636';
            ctx.strokeStyle = 'rgba(18, 26, 20, 0.58)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(cx, groundScreenY - ch);
            ctx.quadraticCurveTo(cx + 18 * scale, groundScreenY - ch * 0.45, cx + 12 * scale, groundScreenY - 12 * scale);
            ctx.lineTo(cx - 12 * scale, groundScreenY - 12 * scale);
            ctx.quadraticCurveTo(cx - 18 * scale, groundScreenY - ch * 0.45, cx, groundScreenY - ch);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Stone village arch + warm hanging lantern
            if (idx % 2 === 0) {
                const ax = sx + 160 * scale;
                const aw = 128 * scale;
                const ah = 108 * scale;
                const ay = groundScreenY - ah;

                ctx.fillStyle = '#8F7E68';
                ctx.strokeStyle = 'rgba(30, 22, 16, 0.55)';
                ctx.lineWidth = 1.8;
                ctx.beginPath();
                ctx.moveTo(ax, groundScreenY + 4);
                ctx.lineTo(ax, ay);
                ctx.lineTo(ax + aw, ay);
                ctx.lineTo(ax + aw, groundScreenY + 4);
                ctx.lineTo(ax + aw - 24 * scale, groundScreenY + 4);
                ctx.lineTo(ax + aw - 24 * scale, ay + 46 * scale);
                ctx.arc(ax + aw * 0.5, ay + 46 * scale, aw * 0.5 - 24 * scale, 0, Math.PI, true);
                ctx.lineTo(ax + 24 * scale, groundScreenY + 4);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                // Hanging village lantern in arch center
                const lx = ax + aw * 0.5;
                const ly = ay + 28 * scale;
                const pulse = 0.88 + Math.sin(time * 2.8 + idx) * 0.12;
                drawSoftHalo(
                    ctx,
                    lx,
                    ly + 6 * scale,
                    58 * scale * pulse,
                    'rgba(255, 228, 140, 0.55)',
                    'rgba(224, 159, 62, 0.18)',
                    'rgba(224, 159, 62, 0)'
                );
                ctx.fillStyle = PALETTE.goldBright;
                ctx.strokeStyle = PALETTE.ink;
                ctx.lineWidth = 1.4;
                drawRoundedRect(ctx, lx - 5 * scale, ly, 10 * scale, 13 * scale, 3 * scale);
                ctx.fill();
                ctx.stroke();
            }
        }
        ctx.restore();
    }

    function drawGround(scenery, camX, time) {
        const gH = cssH - groundScreenY + 6;
        const gGrad = ctx.createLinearGradient(0, groundScreenY, 0, cssH);
        gGrad.addColorStop(0, scenery.groundTop);
        gGrad.addColorStop(0.28, scenery.groundMid);
        gGrad.addColorStop(1, scenery.groundDeep);
        ctx.fillStyle = gGrad;
        ctx.fillRect(0, groundScreenY, cssW, gH);

        // Foreground surface detail per scenery
        const detailPeriod = 110;
        const firstD = Math.floor((camX - detailPeriod) / detailPeriod) * detailPeriod;

        ctx.save();
        if (scenery.id === 1) {
            // Golden sand ripples, soft pebbles & little grass tufts
            for (let wx = firstD; wx < camX + visibleWorldW + detailPeriod; wx += detailPeriod) {
                const idx = Math.round(wx / detailPeriod);
                const sx = worldLeftX + (wx - camX) * scale;
                const h = hash01(idx * 3.7 + 1.1);

                // Dune ripple
                ctx.strokeStyle = 'rgba(139, 86, 36, 0.25)';
                ctx.lineWidth = 2.0 * scale;
                ctx.beginPath();
                ctx.moveTo(sx, groundScreenY + (18 + h * 34) * scale);
                ctx.quadraticCurveTo(
                    sx + 28 * scale,
                    groundScreenY + (12 + h * 34) * scale,
                    sx + 56 * scale,
                    groundScreenY + (18 + h * 34) * scale
                );
                ctx.stroke();

                // Soft pebble
                ctx.fillStyle = '#C49A64';
                ctx.strokeStyle = 'rgba(43, 29, 20, 0.35)';
                ctx.lineWidth = 1.1;
                ctx.beginPath();
                ctx.ellipse(sx + 68 * scale, groundScreenY + (44 + h * 40) * scale, 9 * scale, 4.5 * scale, 0, 0, TAU);
                ctx.fill();
                ctx.stroke();

                // Occasional desert grass tuft
                if (idx % 2 === 0) {
                    const gx = sx + 24 * scale;
                    const gy = groundScreenY + 2 * scale;
                    ctx.strokeStyle = PALETTE.olive;
                    ctx.lineWidth = 2.2 * scale;
                    ctx.lineCap = 'round';
                    ctx.beginPath();
                    ctx.moveTo(gx, gy);
                    ctx.lineTo(gx - 5 * scale, gy - 11 * scale);
                    ctx.moveTo(gx, gy);
                    ctx.lineTo(gx + 1 * scale, gy - 13 * scale);
                    ctx.moveTo(gx, gy);
                    ctx.lineTo(gx + 6 * scale, gy - 10 * scale);
                    ctx.stroke();
                }
            }
        } else if (scenery.id === 2) {
            // Layered sedimentary canyon stripes & ochre pebbles
            const bandColors = ['rgba(122, 62, 42, 0.32)', 'rgba(214, 152, 106, 0.20)', 'rgba(72, 34, 24, 0.26)'];
            for (let b = 0; b < 3; b++) {
                ctx.fillStyle = bandColors[b];
                ctx.fillRect(0, groundScreenY + (22 + b * 28) * scale, cssW, (12 + b * 4) * scale);
            }
            for (let wx = firstD; wx < camX + visibleWorldW + detailPeriod; wx += detailPeriod) {
                const idx = Math.round(wx / detailPeriod);
                const sx = worldLeftX + (wx - camX) * scale;
                const h = hash01(idx * 5.9 + 2.3);
                ctx.fillStyle = '#8F4C34';
                ctx.strokeStyle = 'rgba(43, 29, 20, 0.42)';
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.ellipse(sx + 40 * scale, groundScreenY + (36 + h * 46) * scale, 11 * scale, 5.5 * scale, 0, 0, TAU);
                ctx.fill();
                ctx.stroke();
            }
        } else if (scenery.id === 3) {
            // Mossy meadow earth with tiny soft wildflowers
            for (let wx = firstD; wx < camX + visibleWorldW + detailPeriod; wx += detailPeriod) {
                const idx = Math.round(wx / detailPeriod);
                const sx = worldLeftX + (wx - camX) * scale;
                const h = hash01(idx * 7.3 + 4.1);
                const gx = sx + 22 * scale;
                const gy = groundScreenY + 2 * scale;
                ctx.strokeStyle = PALETTE.oliveLight;
                ctx.lineWidth = 2.0 * scale;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(gx, gy);
                ctx.lineTo(gx - 4 * scale, gy - 9 * scale);
                ctx.moveTo(gx, gy);
                ctx.lineTo(gx + 5 * scale, gy - 10 * scale);
                ctx.stroke();

                if (idx % 2 === 0) {
                    const fx = sx + 64 * scale;
                    const fy = groundScreenY + (14 + h * 34) * scale;
                    ctx.fillStyle = idx % 4 === 0 ? PALETTE.goldBright : PALETTE.parchment;
                    ctx.beginPath();
                    ctx.arc(fx, fy, 3.0 * scale, 0, TAU);
                    ctx.fill();
                }
            }
        } else {
            // Warm cobblestone road with mortar seams & soft golden lantern reflections
            const cobbleW = 54 * scale;
            const cobbleH = 18 * scale;
            const rowCount = Math.min(8, Math.ceil(gH / (cobbleH + 4 * scale)));
            for (let r = 0; r < rowCount; r++) {
                const ry = groundScreenY + 8 * scale + r * (cobbleH + 4 * scale);
                const stagger = (r % 2) * (cobbleW * 0.5);
                const startIdx = Math.floor((camX * scale - stagger) / (cobbleW + 6 * scale)) - 1;
                const count = Math.ceil(cssW / (cobbleW + 6 * scale)) + 3;
                for (let c = startIdx; c < startIdx + count; c++) {
                    const cx = c * (cobbleW + 6 * scale) + stagger - camX * scale;
                    const h = hash01(c * 7.1 + r * 13.3);
                    const shade = h > 0.65 ? '#D4C2A6' : h > 0.3 ? '#BFA98C' : '#A99276';
                    ctx.fillStyle = shade;
                    ctx.strokeStyle = 'rgba(43, 29, 20, 0.42)';
                    ctx.lineWidth = 1.4;
                    drawRoundedRect(ctx, cx, ry, cobbleW, cobbleH, 6 * scale);
                    ctx.fill();
                    ctx.stroke();
                }
            }

            // Soft golden lantern pools reflecting along the cobblestone road
            const poolPeriod = 280;
            const firstPool = Math.floor((camX - 180) / poolPeriod) * poolPeriod;
            for (let px = firstPool; px < camX + visibleWorldW + 220; px += poolPeriod) {
                const sx = worldLeftX + (px - camX) * scale;
                const pulse = 0.85 + Math.sin(time * 2.2 + px) * 0.15;
                ctx.fillStyle = `rgba(255, 224, 128, ${(0.14 * pulse).toFixed(3)})`;
                ctx.beginPath();
                ctx.ellipse(sx, groundScreenY + 26 * scale, 64 * scale, 16 * scale, 0, 0, TAU);
                ctx.fill();
            }
        }

        // Crisp storybook ground horizon ink outline
        ctx.strokeStyle = scenery.groundInk;
        ctx.lineWidth = 3.0 * Math.max(0.8, scale);
        ctx.beginPath();
        ctx.moveTo(0, groundScreenY);
        ctx.lineTo(cssW, groundScreenY);
        ctx.stroke();
        ctx.restore();
    }

    // ------------------------------------------------------------------
    // Shallow Pools (hazards)
    // ------------------------------------------------------------------
    function drawHazard(hazard, time) {
        const x = hazard.x;
        const w = hazard.w;
        const kind = hazard.kind || 'oasis_pool';

        ctx.save();
        if (kind === 'dry_stream') {
            ctx.fillStyle = '#E5D2AF';
            ctx.strokeStyle = PALETTE.ink;
            ctx.lineWidth = 2;
            drawRoundedRect(ctx, x, GROUND_Y - 3, w, 24, 10);
            ctx.fill();
            ctx.stroke();

            // Smooth river pebbles inside dry stream bed
            const count = Math.max(3, Math.floor(w / 28));
            for (let i = 0; i < count; i++) {
                const px = x + 16 + (i / Math.max(1, count - 1)) * (w - 32);
                const py = GROUND_Y + 7 + (i % 2) * 5;
                ctx.fillStyle = i % 2 === 0 ? '#BCA788' : '#A18A6E';
                ctx.beginPath();
                ctx.ellipse(px, py, 8, 4, 0, 0, TAU);
                ctx.fill();
            }
        } else {
            const isOasis = kind === 'oasis_pool';
            const baseCol = isOasis ? PALETTE.oasisWater : PALETTE.water;
            const rimCol = isOasis ? PALETTE.oasisHighlight : PALETTE.waterBright;

            // Sandy bank lip
            ctx.fillStyle = '#D9B982';
            ctx.strokeStyle = PALETTE.ink;
            ctx.lineWidth = 2.2;
            drawRoundedRect(ctx, x - 6, GROUND_Y - 3, w + 12, 26, 12);
            ctx.fill();
            ctx.stroke();

            // Translucent shallow water
            const wg = ctx.createLinearGradient(x, GROUND_Y - 1, x, GROUND_Y + 20);
            wg.addColorStop(0, rimCol);
            wg.addColorStop(0.45, baseCol);
            wg.addColorStop(1, '#315E6B');
            ctx.fillStyle = wg;
            drawRoundedRect(ctx, x, GROUND_Y - 1, w, 20, 9);
            ctx.fill();

            // Animated gentle surface ripples
            ctx.strokeStyle = 'rgba(250, 245, 234, 0.65)';
            ctx.lineWidth = 1.8;
            ctx.lineCap = 'round';
            const ripCount = Math.max(2, Math.floor(w / 46));
            for (let i = 0; i < ripCount; i++) {
                const rx = x + 22 + i * 44 + Math.sin(time * 2.2 + i * 1.4) * 8;
                const ry = GROUND_Y + 5 + (i % 2) * 6;
                if (rx + 14 < x + w) {
                    ctx.beginPath();
                    ctx.moveTo(rx - 10, ry);
                    ctx.quadraticCurveTo(rx, ry - 2, rx + 10, ry);
                    ctx.stroke();
                }
            }

            // Tiny swaying water reeds on left/right edges
            const drawReeds = (rx) => {
                const sway = Math.sin(time * 2.1 + rx) * 2.5;
                ctx.strokeStyle = PALETTE.oliveDark;
                ctx.lineWidth = 2.2;
                ctx.beginPath();
                ctx.moveTo(rx, GROUND_Y + 2);
                ctx.quadraticCurveTo(rx + sway, GROUND_Y - 14, rx + sway * 1.4, GROUND_Y - 22);
                ctx.stroke();
                ctx.strokeStyle = PALETTE.olive;
                ctx.beginPath();
                ctx.moveTo(rx + 5, GROUND_Y + 2);
                ctx.quadraticCurveTo(rx + 6 + sway, GROUND_Y - 10, rx + 8 + sway, GROUND_Y - 16);
                ctx.stroke();
            };
            drawReeds(x - 4);
            drawReeds(x + w - 2);
        }
        ctx.restore();
    }

    // ------------------------------------------------------------------
    // Platforms & Stepping Structures
    // ------------------------------------------------------------------
    function drawPlatform(p, time) {
        const { x, y, w, h, kind = 'sand_mound' } = p;
        const height = Math.max(16, h || 24);

        ctx.save();
        ctx.strokeStyle = PALETTE.ink;
        ctx.lineWidth = 2.4;
        ctx.lineJoin = 'round';

        if (kind === 'sand_mound') {
            const g = ctx.createLinearGradient(x, y, x, y + height + 18);
            g.addColorStop(0, '#F0D38E');
            g.addColorStop(0.55, '#D6986A');
            g.addColorStop(1, '#A66F3B');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.moveTo(x - 10, Math.min(GROUND_Y, y + height + 24));
            ctx.quadraticCurveTo(x + 8, y, x + 22, y);
            ctx.lineTo(x + w - 22, y);
            ctx.quadraticCurveTo(x + w - 8, y, x + w + 10, Math.min(GROUND_Y, y + height + 24));
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Sunlit rim highlight
            ctx.strokeStyle = 'rgba(255, 245, 214, 0.65)';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(x + 18, y + 3.5);
            ctx.lineTo(x + w - 18, y + 3.5);
            ctx.stroke();
        } else if (kind === 'wood_step') {
            // Support posts down softly if elevated
            if (y + height < GROUND_Y - 4) {
                ctx.fillStyle = '#6E4A2E';
                ctx.fillRect(x + 10, y + height - 4, 8, Math.min(48, GROUND_Y - y - height + 4));
                ctx.strokeRect(x + 10, y + height - 4, 8, Math.min(48, GROUND_Y - y - height + 4));
                ctx.fillRect(x + w - 18, y + height - 4, 8, Math.min(48, GROUND_Y - y - height + 4));
                ctx.strokeRect(x + w - 18, y + height - 4, 8, Math.min(48, GROUND_Y - y - height + 4));
            }
            ctx.fillStyle = '#A86E3B';
            drawRoundedRect(ctx, x, y, w, height, 6);
            ctx.fill();
            ctx.stroke();

            // Wood plank seam & warm highlight
            ctx.fillStyle = '#C48A52';
            drawRoundedRect(ctx, x + 3, y + 2, w - 6, height * 0.42, 4);
            ctx.fill();

            ctx.fillStyle = PALETTE.ink;
            ctx.beginPath();
            ctx.arc(x + 9, y + height * 0.5, 1.8, 0, TAU);
            ctx.arc(x + w - 9, y + height * 0.5, 1.8, 0, TAU);
            ctx.fill();
        } else if (kind === 'stepping_stone') {
            // Soft rounded river stone slab
            ctx.fillStyle = '#B8A995';
            drawRoundedRect(ctx, x, y, w, height, Math.min(12, height * 0.5));
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#DDD0BD';
            drawRoundedRect(ctx, x + 4, y + 2, w - 8, height * 0.42, 6);
            ctx.fill();
            // Tiny mossy side hint
            ctx.fillStyle = PALETTE.olive;
            ctx.beginPath();
            ctx.arc(x + 12, y + height - 4, 4, 0, TAU);
            ctx.arc(x + w - 14, y + height - 3, 3.5, 0, TAU);
            ctx.fill();
        } else if (kind === 'sandstone') {
            ctx.fillStyle = '#C86D51';
            drawRoundedRect(ctx, x, y, w, height, 7);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#E09F72';
            drawRoundedRect(ctx, x + 3, y + 2, w - 6, 8, 4);
            ctx.fill();

            // Sedimentary vertical lines
            ctx.strokeStyle = 'rgba(43, 29, 20, 0.30)';
            ctx.lineWidth = 1.4;
            for (let sx = x + 28; sx < x + w - 18; sx += 34) {
                ctx.beginPath();
                ctx.moveTo(sx, y + 10);
                ctx.lineTo(sx - 2, y + height - 2);
                ctx.stroke();
            }
        } else if (kind === 'bridge') {
            // Rope posts + draped hemp rope + wooden planks
            const postH = 26;
            ctx.fillStyle = '#6E4A2E';
            drawRoundedRect(ctx, x + 4, y - postH, 9, postH + 10, 3);
            ctx.fill();
            ctx.stroke();
            drawRoundedRect(ctx, x + w - 13, y - postH, 9, postH + 10, 3);
            ctx.fill();
            ctx.stroke();

            // Rope sag
            ctx.strokeStyle = '#C9A86A';
            ctx.lineWidth = 3.0;
            ctx.beginPath();
            ctx.moveTo(x + 10, y - postH + 8);
            ctx.quadraticCurveTo(x + w * 0.5, y - 4, x + w - 10, y - postH + 8);
            ctx.stroke();

            ctx.strokeStyle = PALETTE.ink;
            ctx.lineWidth = 2.2;
            ctx.fillStyle = '#9E6636';
            drawRoundedRect(ctx, x, y, w, height, 5);
            ctx.fill();
            ctx.stroke();

            // Plank divider lines
            ctx.strokeStyle = 'rgba(43, 29, 20, 0.45)';
            ctx.lineWidth = 1.6;
            for (let px = x + 18; px < x + w - 10; px += 18) {
                ctx.beginPath();
                ctx.moveTo(px, y + 2);
                ctx.lineTo(px, y + height - 2);
                ctx.stroke();
            }
        } else if (kind === 'terrace') {
            // Stacked limestone terrace wall + mossy olive grass lip
            ctx.fillStyle = '#B8A890';
            drawRoundedRect(ctx, x, y + 6, w, height - 4, 5);
            ctx.fill();
            ctx.stroke();

            ctx.strokeStyle = 'rgba(43, 29, 20, 0.35)';
            ctx.lineWidth = 1.4;
            for (let sx = x + 26; sx < x + w - 10; sx += 28) {
                ctx.beginPath();
                ctx.moveTo(sx, y + 7);
                ctx.lineTo(sx, y + height);
                ctx.stroke();
            }

            // Mossy grass cap
            ctx.fillStyle = PALETTE.olive;
            ctx.strokeStyle = PALETTE.ink;
            ctx.lineWidth = 2.0;
            drawRoundedRect(ctx, x - 2, y, w + 4, 10, 5);
            ctx.fill();
            ctx.stroke();
        } else {
            // 'village_step' | 'lantern_ledge'
            ctx.fillStyle = '#CFC0A7';
            drawRoundedRect(ctx, x, y, w, height, 6);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#EDE2CF';
            drawRoundedRect(ctx, x + 2, y + 2, w - 4, 7, 3);
            ctx.fill();

            ctx.strokeStyle = 'rgba(43, 29, 20, 0.30)';
            ctx.lineWidth = 1.3;
            for (let sx = x + 32; sx < x + w - 14; sx += 34) {
                ctx.beginPath();
                ctx.moveTo(sx, y + 9);
                ctx.lineTo(sx, y + height - 1);
                ctx.stroke();
            }

            if (kind === 'lantern_ledge') {
                drawLanternGlowPost(ctx, x + w - 24, y, 42, time, x * 0.02, 0.9);
            }
        }
        ctx.restore();
    }

    // ------------------------------------------------------------------
    // Friendly Zero-Damage Obstacles
    // ------------------------------------------------------------------
    function drawObstacle(ob) {
        const { x, y, w, h, kind = 'stone' } = ob;
        const cx = x + w * 0.5;
        const bottomY = y + h;

        ctx.save();
        ctx.strokeStyle = PALETTE.ink;
        ctx.lineWidth = 2.4;
        ctx.lineJoin = 'round';

        if (kind === 'cactus') {
            // Cute plump friendly cactus (no sharp spikes!)
            const bodyW = Math.min(w * 0.52, 24);
            ctx.fillStyle = '#6B8F5E';

            // Left arm
            drawRoundedRect(ctx, cx - bodyW * 0.5 - 12, y + h * 0.32, 14, h * 0.32, 7);
            ctx.fill();
            ctx.stroke();
            // Right arm
            drawRoundedRect(ctx, cx + bodyW * 0.5 - 2, y + h * 0.22, 13, h * 0.34, 6.5);
            ctx.fill();
            ctx.stroke();
            // Main column
            drawRoundedRect(ctx, cx - bodyW * 0.5, y + 3, bodyW, h - 3, bodyW * 0.5);
            ctx.fill();
            ctx.stroke();

            // Soft rib highlight
            ctx.fillStyle = '#89AD79';
            drawRoundedRect(ctx, cx - bodyW * 0.2, y + 10, bodyW * 0.32, h - 18, 4);
            ctx.fill();

            // Cute tiny peach desert blossom on top
            ctx.fillStyle = '#F4A28C';
            ctx.strokeStyle = PALETTE.ink;
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.arc(cx - 2, y + 2, 5.5, 0, TAU);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = PALETTE.goldBright;
            ctx.beginPath();
            ctx.arc(cx - 2, y + 2, 2.2, 0, TAU);
            ctx.fill();

            // Gentle friendly smiling face
            ctx.fillStyle = PALETTE.ink;
            ctx.beginPath();
            ctx.arc(cx - 4, y + h * 0.38, 1.5, 0, TAU);
            ctx.arc(cx + 4, y + h * 0.38, 1.5, 0, TAU);
            ctx.fill();
            ctx.strokeStyle = PALETTE.ink;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(cx - 3.5, y + h * 0.45);
            ctx.quadraticCurveTo(cx, y + h * 0.49, cx + 3.5, y + h * 0.45);
            ctx.stroke();
        } else if (kind === 'boulder') {
            ctx.fillStyle = '#9E6248';
            ctx.beginPath();
            ctx.moveTo(x + 4, bottomY);
            ctx.quadraticCurveTo(x - 4, y + h * 0.36, x + w * 0.32, y + 4);
            ctx.quadraticCurveTo(x + w * 0.72, y - 4, x + w - 2, y + h * 0.48);
            ctx.quadraticCurveTo(x + w + 2, bottomY, x + w - 6, bottomY);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#BE7D5C';
            ctx.beginPath();
            ctx.ellipse(x + w * 0.38, y + h * 0.34, w * 0.24, h * 0.20, -0.25, 0, TAU);
            ctx.fill();
        } else if (kind === 'wall') {
            ctx.fillStyle = '#C6B49B';
            drawRoundedRect(ctx, x, y + 6, w, h - 6, 4);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#E6DAC6';
            drawRoundedRect(ctx, x - 3, y, w + 6, 10, 4);
            ctx.fill();
            ctx.stroke();
        } else if (kind === 'planter') {
            // Terracotta pot with cheerful flowers
            ctx.fillStyle = PALETTE.terracotta;
            ctx.beginPath();
            ctx.moveTo(x + 4, y + h * 0.42);
            ctx.lineTo(x + w - 4, y + h * 0.42);
            ctx.lineTo(x + w - 9, bottomY);
            ctx.lineTo(x + 9, bottomY);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#D97E60';
            drawRoundedRect(ctx, x + 2, y + h * 0.34, w - 4, 9, 4);
            ctx.fill();
            ctx.stroke();

            // Leaves & flowers
            ctx.fillStyle = PALETTE.olive;
            ctx.beginPath();
            ctx.ellipse(cx, y + h * 0.30, w * 0.42, 10, 0, 0, TAU);
            ctx.fill();
            ctx.stroke();

            const flowerCols = [PALETTE.goldBright, PALETTE.parchment, '#F4A28C'];
            for (let i = 0; i < 3; i++) {
                ctx.fillStyle = flowerCols[i];
                ctx.beginPath();
                ctx.arc(x + 12 + i * (w - 24) * 0.5, y + h * 0.24 - (i === 1 ? 5 : 0), 5.5, 0, TAU);
                ctx.fill();
                ctx.stroke();
            }
        } else if (kind === 'bush') {
            ctx.fillStyle = PALETTE.oliveDark;
            ctx.beginPath();
            ctx.ellipse(cx, bottomY - h * 0.40, w * 0.52, h * 0.44, 0, 0, TAU);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = PALETTE.olive;
            ctx.beginPath();
            ctx.ellipse(cx - w * 0.16, bottomY - h * 0.52, w * 0.30, h * 0.30, 0, 0, TAU);
            ctx.ellipse(cx + w * 0.18, bottomY - h * 0.46, w * 0.26, h * 0.26, 0, 0, TAU);
            ctx.fill();

            // Tiny warm berries
            ctx.fillStyle = PALETTE.goldBright;
            ctx.beginPath();
            ctx.arc(cx - 8, bottomY - h * 0.48, 2.5, 0, TAU);
            ctx.arc(cx + 9, bottomY - h * 0.38, 2.5, 0, TAU);
            ctx.arc(cx + 2, bottomY - h * 0.62, 2.2, 0, TAU);
            ctx.fill();
        } else {
            // Friendly rounded stone
            ctx.fillStyle = '#B8A893';
            ctx.beginPath();
            ctx.moveTo(x + 4, bottomY);
            ctx.quadraticCurveTo(x - 2, y + h * 0.28, cx, y);
            ctx.quadraticCurveTo(x + w + 2, y + h * 0.28, x + w - 4, bottomY);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#DDD0BE';
            ctx.beginPath();
            ctx.ellipse(cx - w * 0.10, y + h * 0.32, w * 0.24, h * 0.20, -0.25, 0, TAU);
            ctx.fill();
        }
        ctx.restore();
    }

    // ------------------------------------------------------------------
    // Gentle Rollers (tumbleweed / wind_leaf / basket)
    // ------------------------------------------------------------------
    function drawRoller(r, time) {
        const rx = r.x ?? r.startX ?? 0;
        const radius = r.radius || 20;
        const ry = r.y ?? (GROUND_Y - radius);
        const angle = typeof r.rotation === 'number' ? r.rotation : rx / Math.max(8, radius);

        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(angle);

        if (r.type === 'wind_leaf') {
            // Graceful swirling olive-gold leaves
            for (let i = 0; i < 3; i++) {
                ctx.save();
                ctx.rotate((i * TAU) / 3 + Math.sin(time * 2) * 0.2);
                ctx.fillStyle = i % 2 === 0 ? PALETTE.goldBright : PALETTE.oliveLight;
                ctx.strokeStyle = PALETTE.ink;
                ctx.lineWidth = 1.8;
                ctx.beginPath();
                ctx.ellipse(0, -radius * 0.42, radius * 0.56, radius * 0.32, 0.3, 0, TAU);
                ctx.fill();
                ctx.stroke();
                ctx.restore();
            }
        } else if (r.type === 'basket') {
            // Woven reed spice basket
            ctx.fillStyle = '#C99658';
            ctx.strokeStyle = PALETTE.ink;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.arc(0, 0, radius, 0, TAU);
            ctx.fill();
            ctx.stroke();

            ctx.strokeStyle = '#7A4F26';
            ctx.lineWidth = 1.6;
            for (let d = -1; d <= 1; d++) {
                ctx.beginPath();
                ctx.arc(0, d * radius * 0.38, Math.sqrt(Math.max(0.2, 1 - (d * 0.38) ** 2)) * radius, 0, Math.PI);
                ctx.stroke();
            }
            ctx.fillStyle = PALETTE.terracotta;
            ctx.beginPath();
            ctx.arc(0, 0, radius * 0.22, 0, TAU);
            ctx.fill();
        } else {
            // Cozy woven desert tumbleweed
            ctx.fillStyle = '#C8A16B';
            ctx.strokeStyle = PALETTE.ink;
            ctx.lineWidth = 2.0;
            ctx.beginPath();
            ctx.arc(0, 0, radius, 0, TAU);
            ctx.fill();
            ctx.stroke();

            ctx.strokeStyle = '#78522E';
            ctx.lineWidth = 1.8;
            for (let i = 0; i < 4; i++) {
                ctx.beginPath();
                ctx.ellipse(0, 0, radius * 0.85, radius * 0.42, (i * Math.PI) / 4, 0, TAU);
                ctx.stroke();
            }
        }
        ctx.restore();
    }

    // ------------------------------------------------------------------
    // Collectibles: Star Sparkles & 3 Royal Gifts
    // ------------------------------------------------------------------
    function drawSparkle(s, time) {
        if (s.collected) {
            return;
        }
        const phase = (s.x || 0) * 0.03;
        const bob = Math.sin(time * 3.1 + phase) * 5;
        const pulse = 0.88 + Math.sin(time * 4.2 + phase) * 0.14;
        const sx = s.x;
        const sy = s.y + bob;

        ctx.save();
        drawSoftHalo(
            ctx,
            sx,
            sy,
            24 * pulse,
            'rgba(255, 243, 209, 0.72)',
            'rgba(255, 209, 102, 0.25)',
            'rgba(255, 209, 102, 0)'
        );
        drawFourPointStar(ctx, sx, sy, 13 * pulse, 4.2 * pulse, PALETTE.goldBright, 1.8);
        drawFourPointStar(ctx, sx, sy, 7 * pulse, 2.5 * pulse, PALETTE.goldCore);
        ctx.restore();
    }

    function drawRoyalGift(gift, time) {
        if (gift.collected) {
            return;
        }
        const phase = (gift.x || 0) * 0.02 + (gift.type === 'gold' ? 0 : gift.type === 'frankincense' ? 2.1 : 4.2);
        const bob = Math.sin(time * 2.4 + phase) * 6;
        const gx = gift.x;
        const gy = gift.y + bob;
        const pulse = 0.92 + Math.sin(time * 3.4 + phase) * 0.08;

        ctx.save();
        // Radiant unmistakably golden halo around every royal gift
        drawSoftHalo(
            ctx,
            gx,
            gy,
            42 * pulse,
            'rgba(255, 244, 212, 0.75)',
            'rgba(255, 209, 102, 0.30)',
            'rgba(224, 159, 62, 0)'
        );

        // Orbiting little twinkles
        for (let i = 0; i < 2; i++) {
            const oa = time * 1.9 + i * Math.PI + phase;
            drawFourPointStar(
                ctx,
                gx + Math.cos(oa) * 26,
                gy + Math.sin(oa) * 18,
                5.5,
                1.8,
                PALETTE.goldCore
            );
        }

        ctx.translate(gx, gy);
        ctx.strokeStyle = PALETTE.ink;
        ctx.lineWidth = 2.2;
        ctx.lineJoin = 'round';

        if (gift.type === 'gold') {
            // Ornate Golden Treasure Chest
            ctx.fillStyle = PALETTE.gold;
            drawRoundedRect(ctx, -18, -4, 36, 20, 4);
            ctx.fill();
            ctx.stroke();

            // Domed lid
            ctx.fillStyle = PALETTE.goldBright;
            ctx.beginPath();
            ctx.moveTo(-19, -4);
            ctx.quadraticCurveTo(-18, -19, 0, -19);
            ctx.quadraticCurveTo(18, -19, 19, -4);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Decorative dark brass bands
            ctx.strokeStyle = PALETTE.sandstoneDark;
            ctx.lineWidth = 3.0;
            ctx.beginPath();
            ctx.moveTo(-10, -16);
            ctx.lineTo(-10, 15);
            ctx.moveTo(10, -16);
            ctx.lineTo(10, 15);
            ctx.stroke();

            // Shimmering clasp lock
            ctx.fillStyle = PALETTE.goldCore;
            ctx.strokeStyle = PALETTE.ink;
            ctx.lineWidth = 1.6;
            drawRoundedRect(ctx, -4.5, -7, 9, 10, 2);
            ctx.fill();
            ctx.stroke();
        } else if (gift.type === 'frankincense') {
            // Glowing cream-and-gold Frankincense Incense Jar with swirling wisp
            const wisp = Math.sin(time * 3.0 + phase) * 4;
            ctx.strokeStyle = 'rgba(255, 248, 224, 0.85)';
            ctx.lineWidth = 2.8;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(0, -18);
            ctx.bezierCurveTo(6 + wisp, -25, -6 - wisp, -31, wisp * 0.6, -38);
            ctx.stroke();

            // Pedestal foot
            ctx.fillStyle = PALETTE.gold;
            ctx.strokeStyle = PALETTE.ink;
            ctx.lineWidth = 2.0;
            drawRoundedRect(ctx, -9, 11, 18, 6, 3);
            ctx.fill();
            ctx.stroke();

            // Cream jar bulb
            ctx.fillStyle = PALETTE.parchment;
            ctx.beginPath();
            ctx.ellipse(0, -1, 13, 14, 0, 0, TAU);
            ctx.fill();
            ctx.stroke();

            // Gold belly band
            ctx.fillStyle = PALETTE.goldBright;
            drawRoundedRect(ctx, -12, -3, 24, 5.5, 2);
            ctx.fill();
            ctx.stroke();

            // Pointed finial lid
            ctx.fillStyle = PALETTE.gold;
            ctx.beginPath();
            ctx.moveTo(-7, -12);
            ctx.lineTo(0, -21);
            ctx.lineTo(7, -12);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        } else {
            // Warm plum / terracotta Myrrh Alabaster Bottle with golden ribbon
            ctx.fillStyle = PALETTE.plumLight;
            ctx.beginPath();
            ctx.ellipse(0, 4, 13, 13, 0, 0, TAU);
            ctx.fill();
            ctx.stroke();

            // Tapered neck
            ctx.fillStyle = PALETTE.terracotta;
            drawRoundedRect(ctx, -5.5, -15, 11, 12, 3);
            ctx.fill();
            ctx.stroke();

            // Gold rim & stopper
            ctx.fillStyle = PALETTE.goldBright;
            drawRoundedRect(ctx, -7, -19, 14, 5, 2.5);
            ctx.fill();
            ctx.stroke();

            // Flowing cream ribbon tie on neck
            ctx.strokeStyle = PALETTE.goldGlow;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(-5, -8);
            ctx.quadraticCurveTo(-13, -3, -11, 4);
            ctx.moveTo(5, -8);
            ctx.quadraticCurveTo(13, -3, 11, 4);
            ctx.stroke();

            // Alabaster specular shine
            ctx.fillStyle = 'rgba(255, 243, 209, 0.55)';
            ctx.beginPath();
            ctx.ellipse(-4.5, 1, 3.2, 5.5, -0.35, 0, TAU);
            ctx.fill();
        }

        ctx.restore();
    }

    // ------------------------------------------------------------------
    // Stage Arrival Landmarks (oasis / arch / overlook / village / stable)
    // ------------------------------------------------------------------
    function drawLandmark(finishX, landmarkType, time, isGrandFinale) {
        const type = isGrandFinale ? 'stable' : (landmarkType || 'oasis');
        ctx.save();
        ctx.translate(finishX, GROUND_Y);

        if (type === 'stable') {
            // Stage 20 Grand Finale: Glowing Wooden Stable of Bethlehem!
            const pulse = 0.92 + Math.sin(time * 2.2) * 0.08;

            // Warm golden manger radiance beaming outward
            drawSoftHalo(
                ctx,
                0,
                -74,
                195 * pulse,
                'rgba(255, 232, 148, 0.62)',
                'rgba(224, 159, 62, 0.24)',
                'rgba(224, 159, 62, 0)'
            );

            // Soft welcoming doorway light fan spilling forward onto cobblestones
            const beam = ctx.createLinearGradient(0, -60, -190, 0);
            beam.addColorStop(0, 'rgba(255, 236, 166, 0.44)');
            beam.addColorStop(1, 'rgba(255, 214, 102, 0)');
            ctx.fillStyle = beam;
            ctx.beginPath();
            ctx.moveTo(-42, -108);
            ctx.lineTo(-220, 4);
            ctx.lineTo(10, 4);
            ctx.lineTo(42, -108);
            ctx.closePath();
            ctx.fill();

            // Wooden back wall shaded warm amber inside
            const innerG = ctx.createLinearGradient(0, -120, 0, 0);
            innerG.addColorStop(0, '#FFF1B8');
            innerG.addColorStop(0.55, '#F0B64A');
            innerG.addColorStop(1, '#C97B36');
            ctx.fillStyle = innerG;
            ctx.strokeStyle = PALETTE.ink;
            ctx.lineWidth = 3.0;
            drawRoundedRect(ctx, -84, -128, 168, 128, 6);
            ctx.fill();
            ctx.stroke();

            // Sturdy wooden posts & crossbeams
            ctx.fillStyle = '#7A4C2A';
            ctx.fillRect(-90, -132, 16, 132);
            ctx.strokeRect(-90, -132, 16, 132);
            ctx.fillRect(74, -132, 16, 132);
            ctx.strokeRect(74, -132, 16, 132);

            // Cozy little glowing wooden manger crib in the center
            ctx.fillStyle = PALETTE.goldBright;
            ctx.beginPath();
            ctx.ellipse(0, -28, 28, 11, 0, 0, TAU);
            ctx.fill();
            ctx.strokeStyle = '#9C6226';
            ctx.lineWidth = 2.0;
            ctx.stroke();

            ctx.fillStyle = '#6E4222';
            ctx.strokeStyle = PALETTE.ink;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(-26, -26);
            ctx.lineTo(26, -26);
            ctx.lineTo(18, -8);
            ctx.lineTo(-18, -8);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(-16, -20);
            ctx.lineTo(-22, 0);
            ctx.moveTo(16, -20);
            ctx.lineTo(22, 0);
            ctx.stroke();

            // Tiny bright manger glow halo
            drawSoftHalo(
                ctx,
                0,
                -34,
                46 * pulse,
                'rgba(255, 253, 244, 0.85)',
                'rgba(255, 214, 102, 0.35)',
                'rgba(255, 214, 102, 0)'
            );

            // Pitched timber roof with golden straw eaves
            ctx.fillStyle = '#5E391F';
            ctx.strokeStyle = PALETTE.ink;
            ctx.lineWidth = 3.0;
            ctx.beginPath();
            ctx.moveTo(-116, -120);
            ctx.lineTo(0, -184);
            ctx.lineTo(116, -120);
            ctx.lineTo(106, -108);
            ctx.lineTo(0, -162);
            ctx.lineTo(-106, -108);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Straw thatch trim along roof peak
            ctx.strokeStyle = PALETTE.goldBright;
            ctx.lineWidth = 4.0;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(-102, -112);
            ctx.lineTo(0, -166);
            ctx.lineTo(102, -112);
            ctx.stroke();

            // Soft celebratory twinkles drifting around the stable
            for (let i = 0; i < 6; i++) {
                const tx = -95 + i * 38;
                const ty = -140 - Math.sin(time * 2.2 + i * 1.3) * 18;
                drawFourPointStar(ctx, tx, ty, 6.5, 2, PALETTE.goldCore);
            }
        } else if (type === 'village') {
            // Bethlehem limestone welcome arch & cozy glowing house
            drawSoftHalo(ctx, 40, -68, 120, 'rgba(255, 224, 138, 0.34)', 'rgba(224, 159, 62, 0.12)', 'rgba(224, 159, 62, 0)');
            ctx.fillStyle = '#D9C9AE';
            ctx.strokeStyle = PALETTE.ink;
            ctx.lineWidth = 2.6;
            drawRoundedRect(ctx, 18, -118, 114, 118, 8);
            ctx.fill();
            ctx.stroke();
            // Arched glowing window & doorway
            ctx.fillStyle = PALETTE.goldBright;
            drawRoundedRect(ctx, 42, -92, 24, 30, 10);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#8C5832';
            drawRoundedRect(ctx, 78, -56, 32, 56, 14);
            ctx.fill();
            ctx.stroke();

            // Welcome archway post
            drawLanternGlowPost(ctx, -28, 0, 96, time, 1.2, 1.1);
        } else if (type === 'overlook') {
            // Carved stone overlook pillar & glowing beacon
            drawSoftHalo(ctx, 0, -110, 108, 'rgba(255, 232, 152, 0.45)', 'rgba(224, 159, 62, 0.16)', 'rgba(224, 159, 62, 0)');
            ctx.fillStyle = '#CFC1AB';
            ctx.strokeStyle = PALETTE.ink;
            ctx.lineWidth = 2.6;
            drawRoundedRect(ctx, -22, -96, 44, 96, 6);
            ctx.fill();
            ctx.stroke();
            drawRoundedRect(ctx, -30, -108, 60, 16, 4);
            ctx.fill();
            ctx.stroke();
            // Brass beacon bowl & gentle warm flame
            ctx.fillStyle = PALETTE.gold;
            ctx.beginPath();
            ctx.moveTo(-20, -108);
            ctx.lineTo(20, -108);
            ctx.lineTo(13, -98);
            ctx.lineTo(-13, -98);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            const fPulse = 0.88 + Math.sin(time * 4.0) * 0.12;
            ctx.fillStyle = PALETTE.goldBright;
            ctx.beginPath();
            ctx.ellipse(0, -120 * fPulse, 10 * fPulse, 18 * fPulse, 0, 0, TAU);
            ctx.fill();
            ctx.fillStyle = PALETTE.goldCore;
            ctx.beginPath();
            ctx.ellipse(0, -116, 5, 9, 0, 0, TAU);
            ctx.fill();
        } else if (type === 'arch') {
            // Sandstone canyon archway with hanging lanterns
            ctx.fillStyle = '#C86D51';
            ctx.strokeStyle = PALETTE.ink;
            ctx.lineWidth = 2.8;
            ctx.beginPath();
            ctx.moveTo(-64, 0);
            ctx.lineTo(-56, -138);
            ctx.lineTo(56, -138);
            ctx.lineTo(64, 0);
            ctx.lineTo(36, 0);
            ctx.lineTo(36, -68);
            ctx.arc(0, -68, 36, 0, Math.PI, true);
            ctx.lineTo(-36, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Twin glowing lanterns
            drawLanternGlowPost(ctx, -56, -110, 16, time, 0.4, 0.9);
            drawLanternGlowPost(ctx, 24, -110, 16, time, 1.9, 0.9);
        } else {
            // 'oasis': Warm wooden banner arch with festive golden pennant & lanterns
            ctx.fillStyle = '#7A4C2A';
            ctx.strokeStyle = PALETTE.ink;
            ctx.lineWidth = 2.6;
            drawRoundedRect(ctx, -56, -136, 12, 136, 4);
            ctx.fill();
            ctx.stroke();
            drawRoundedRect(ctx, 44, -136, 12, 136, 4);
            ctx.fill();
            ctx.stroke();
            drawRoundedRect(ctx, -64, -138, 128, 14, 5);
            ctx.fill();
            ctx.stroke();

            // Warm cream-gold celebration pennant flags
            const cols = [PALETTE.goldBright, PALETTE.parchment, PALETTE.terracotta, PALETTE.goldBright];
            for (let i = 0; i < 4; i++) {
                const fx = -44 + i * 22;
                ctx.fillStyle = cols[i];
                ctx.beginPath();
                ctx.moveTo(fx, -124);
                ctx.lineTo(fx + 22, -124);
                ctx.lineTo(fx + 11, -98);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            }
            drawSoftHalo(ctx, 0, -104, 88, 'rgba(255, 232, 148, 0.30)', 'rgba(224, 159, 62, 0.12)', 'rgba(224, 159, 62, 0)');
        }
        ctx.restore();
    }

    // ------------------------------------------------------------------
    // Particles & Ambient Life
    // ------------------------------------------------------------------
    function drawParticles(particles) {
        if (!Array.isArray(particles) || particles.length === 0) {
            return;
        }
        ctx.save();
        for (let i = 0; i < particles.length; i++) {
            const pt = particles[i];
            if (!pt) {
                continue;
            }
            const maxLife = Math.max(0.01, pt.maxLife || pt.duration || 1);
            const life = Math.max(0, pt.life ?? 0);
            const progress = clamp(life / maxLife, 0, 1);
            const remaining = 1 - progress;
            const alpha = clamp(typeof pt.alpha === 'number' ? pt.alpha : remaining, 0, 1);
            if (alpha <= 0.01) {
                continue;
            }
            const size = pt.size || pt.radius || 5;

            ctx.globalAlpha = alpha;
            if (pt.type === 'ring') {
                const ringR = typeof pt.radius === 'number' ? pt.radius : size;
                ctx.strokeStyle = pt.color || PALETTE.goldBright;
                ctx.lineWidth = Math.max(1.2, 3.6 * remaining);
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, ringR, 0, TAU);
                ctx.stroke();
            } else if (pt.type === 'lostStar') {
                ctx.save();
                ctx.translate(pt.x, pt.y);
                ctx.rotate(pt.rotation || 0);
                const rOuter = 13 * (pt.scale || 1);
                const rInner = rOuter * 0.46;
                ctx.beginPath();
                for (let k = 0; k < 10; k += 1) {
                    const ang = (k * Math.PI) / 5 - Math.PI / 2;
                    const rr = k % 2 === 0 ? rOuter : rInner;
                    const sx = Math.cos(ang) * rr;
                    const sy = Math.sin(ang) * rr;
                    if (k === 0) {
                        ctx.moveTo(sx, sy);
                    } else {
                        ctx.lineTo(sx, sy);
                    }
                }
                ctx.closePath();
                ctx.fillStyle = pt.color || PALETTE.goldBright;
                ctx.fill();
                ctx.strokeStyle = '#4A3525';
                ctx.lineWidth = 2.0;
                ctx.lineJoin = 'round';
                ctx.stroke();
                ctx.restore();
            } else if (pt.type === 'floatingText') {
                ctx.save();
                ctx.font = '800 22px Nunito, system-ui, sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.lineWidth = 4.5;
                ctx.lineJoin = 'round';
                ctx.strokeStyle = '#FAF5EA';
                ctx.strokeText(pt.text || '-1 ★', pt.x, pt.y);
                ctx.fillStyle = pt.color || '#D4654C';
                ctx.fillText(pt.text || '-1 ★', pt.x, pt.y);
                ctx.restore();
            } else if (pt.type === 'sparkle' || pt.type === 'gift') {
                drawFourPointStar(ctx, pt.x, pt.y, size * 1.4, size * 0.42, pt.color || PALETTE.goldBright);
            } else if (pt.type === 'droplet' || pt.type === 'water' || pt.type === 'splash') {
                ctx.fillStyle = pt.color || PALETTE.waterBright;
                ctx.beginPath();
                ctx.ellipse(pt.x, pt.y, size * 0.85, size * 1.15, 0, 0, TAU);
                ctx.fill();
            } else {
                // Soft dust puff / gentle mote
                ctx.fillStyle = pt.color || 'rgba(242, 230, 208, 0.82)';
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, size, 0, TAU);
                ctx.fill();
            }
        }
        ctx.restore();
    }

    function drawAmbientLife(scenery, ambientLife, time) {
        ctx.save();
        if (scenery.ambientMode === 'fireflies') {
            for (let i = 0; i < FALLBACK_AMBIENT.length; i++) {
                const a = FALLBACK_AMBIENT[i];
                const sx = ((a.x * (cssW + 120) + time * a.speedX * 0.6) % (cssW + 120)) - 60;
                const sy = a.y * groundScreenY + Math.sin(time * a.bobSpeed + a.phase) * a.bobAmp;
                const glow = 0.45 + 0.55 * Math.sin(time * (1.8 + a.bobSpeed * 0.5) + a.phase);
                drawSoftHalo(
                    ctx,
                    sx,
                    sy,
                    a.size * 5.2,
                    `rgba(255, 240, 168, ${(0.55 * glow).toFixed(3)})`,
                    `rgba(255, 209, 102, ${(0.18 * glow).toFixed(3)})`,
                    'rgba(255, 209, 102, 0)'
                );
                ctx.fillStyle = `rgba(255, 250, 224, ${(0.9 * glow).toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(sx, sy, a.size * 0.72, 0, TAU);
                ctx.fill();
            }
        } else {
            // Soft golden drifting dust motes for oasis & canyon
            for (let i = 0; i < 16; i++) {
                const a = FALLBACK_AMBIENT[i];
                const sx = ((a.x * (cssW + 100) + time * a.speedX) % (cssW + 100)) - 50;
                const sy = a.y * groundScreenY + Math.sin(time * a.bobSpeed + a.phase) * a.bobAmp * 0.7;
                const alpha = 0.16 + 0.18 * Math.sin(time * 1.4 + a.phase);
                ctx.fillStyle = `rgba(255, 243, 209, ${alpha.toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(sx, sy, a.size * 0.9, 0, TAU);
                ctx.fill();
            }
        }

        // Also gently draw any engine-provided ambientLife array in world space
        if (Array.isArray(ambientLife)) {
            for (let i = 0; i < ambientLife.length; i++) {
                const m = ambientLife[i];
                if (!m || typeof m.x !== 'number' || typeof m.y !== 'number') {
                    continue;
                }
                const pulse = 0.5 + 0.5 * Math.sin(time * 2.6 + (m.phase || i));
                ctx.fillStyle = m.color || `rgba(255, 238, 178, ${(0.45 * pulse).toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(m.x, m.y, m.size || 2.4, 0, TAU);
                ctx.fill();
            }
        }
        ctx.restore();
    }

    function drawVignette(scenery) {
        const vg = ctx.createRadialGradient(
            cssW * 0.5,
            cssH * 0.45,
            Math.min(cssW, cssH) * 0.36,
            cssW * 0.5,
            cssH * 0.5,
            Math.max(cssW, cssH) * 0.78
        );
        vg.addColorStop(0, 'rgba(0,0,0,0)');
        vg.addColorStop(1, scenery.vignette);
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, cssW, cssH);
    }

    // ------------------------------------------------------------------
    // Helper: Find vertical ground/platform surface under player for shadow
    // ------------------------------------------------------------------
    function findShadowSurfaceY(player, platforms, obstacles) {
        let bestY = GROUND_Y;
        const px = player.x;
        const py = player.y;

        if (Array.isArray(platforms)) {
            for (let i = 0; i < platforms.length; i++) {
                const p = platforms[i];
                if (p && px >= p.x - 10 && px <= p.x + p.w + 10 && p.y >= py - 2 && p.y < bestY) {
                    bestY = p.y;
                }
            }
        }
        if (Array.isArray(obstacles)) {
            for (let i = 0; i < obstacles.length; i++) {
                const ob = obstacles[i];
                if (ob && px >= ob.x - 6 && px <= ob.x + ob.w + 6 && ob.y >= py - 2 && ob.y < bestY) {
                    bestY = ob.y;
                }
            }
        }
        return bestY;
    }

    // ------------------------------------------------------------------
    // Main Frame Render
    // ------------------------------------------------------------------
    function render(snapshot) {
        if (!snapshot) {
            return;
        }

        const time = typeof snapshot.time === 'number' ? snapshot.time : 0;
        const stage = snapshot.stage || {};
        const sceneryId = clamp(Number(snapshot.scenery?.id ?? stage.sceneryId ?? 1), 1, 4);
        const scenery = SCENERY_CONFIG[sceneryId] || SCENERY_CONFIG[1];
        const stageLength = Math.max(LOGICAL_W, Number(stage.length) || 3000);
        const finishX = typeof snapshot.finishX === 'number' ? snapshot.finishX : stageLength - 200;
        const isFinale = Boolean(stage.isGrandFinale || stage.id === 20);
        const player = snapshot.player || {
            x: 140,
            y: GROUND_Y,
            vx: 0,
            vy: 0,
            facing: 1,
            onGround: true,
            walkCycle: 0,
            jumpSquash: 0,
            bumpTimer: 0,
            jumpHintTimer: 0,
        };

        // Keep player smoothly framed on narrow portrait devices while matching engine cameraX on desktop
        let camX = Number(snapshot.cameraX) || 0;
        if (visibleWorldW < LOGICAL_W - 4) {
            const targetPortraitCam = player.x - visibleWorldW * 0.28;
            camX = clamp(targetPortraitCam, 0, Math.max(0, stageLength - visibleWorldW));
        }

        ctx.save();
        if (ctx.setTransform) {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        // 1. Sky gradient, twinkling stars, crescent moon / dusk clouds
        drawSky(scenery, time);

        // 2. Guiding Star of Bethlehem overhead (beams down toward finish / stable!)
        drawGuidingStar(scenery, time, camX, finishX, isFinale);

        // 3. Multi-layer parallax horizons per scenery
        if (scenery.id === 1) {
            drawScenery1Parallax(scenery, camX, time);
        } else if (scenery.id === 2) {
            drawScenery2Parallax(scenery, camX, time);
        } else if (scenery.id === 3) {
            drawScenery3Parallax(scenery, camX, time, stage.id);
        } else {
            drawScenery4Parallax(scenery, camX, time);
        }

        // 4. Foreground ground surface & horizon line
        drawGround(scenery, camX, time);

        // 5. Screen-space ambient fireflies / motes behind foreground actors
        drawAmbientLife(scenery, null, time);

        // 6. Enter logical world coordinate transform for all interactive entities
        ctx.save();
        ctx.translate(worldLeftX - camX * scale, worldTopY);
        ctx.scale(scale, scale);

        const viewMinX = camX - 180;
        const viewMaxX = camX + visibleWorldW + 220;

        // Shallow water pools at GROUND_Y
        const hazards = Array.isArray(snapshot.hazards) ? snapshot.hazards : [];
        for (let i = 0; i < hazards.length; i++) {
            const h = hazards[i];
            if (h && h.x + h.w >= viewMinX && h.x <= viewMaxX) {
                drawHazard(h, time);
            }
        }

        // Stage arrival landmark
        if (finishX >= viewMinX - 240 && finishX <= viewMaxX + 240) {
            drawLandmark(finishX, stage.landmarkType, time, isFinale);
        }

        // Platforms & stepping structures
        const platforms = Array.isArray(snapshot.platforms) ? snapshot.platforms : [];
        for (let i = 0; i < platforms.length; i++) {
            const p = platforms[i];
            if (p && p.x + p.w >= viewMinX && p.x <= viewMaxX) {
                drawPlatform(p, time);
            }
        }

        // Obstacles
        const obstacles = Array.isArray(snapshot.obstacles) ? snapshot.obstacles : [];
        for (let i = 0; i < obstacles.length; i++) {
            const ob = obstacles[i];
            if (ob && ob.x + ob.w >= viewMinX && ob.x <= viewMaxX) {
                drawObstacle(ob);
            }
        }

        // Gentle rollers
        const rollers = Array.isArray(snapshot.rollers) ? snapshot.rollers : [];
        for (let i = 0; i < rollers.length; i++) {
            const r = rollers[i];
            const rx = r?.x ?? r?.startX ?? 0;
            if (r && rx >= viewMinX && rx <= viewMaxX) {
                drawRoller(r, time);
            }
        }

        // Collectibles: Star Sparkles
        const sparkles = Array.isArray(snapshot.sparkles) ? snapshot.sparkles : [];
        for (let i = 0; i < sparkles.length; i++) {
            const sp = sparkles[i];
            if (sp && !sp.collected && sp.x >= viewMinX && sp.x <= viewMaxX) {
                drawSparkle(sp, time);
            }
        }

        // Collectibles: 3 Royal Gifts
        const gifts = Array.isArray(snapshot.gifts) ? snapshot.gifts : [];
        for (let i = 0; i < gifts.length; i++) {
            const g = gifts[i];
            if (g && !g.collected && g.x >= viewMinX && g.x <= viewMaxX) {
                drawRoyalGift(g, time);
            }
        }

        // Engine-managed ambient particles in world space
        if (Array.isArray(snapshot.ambientLife) && snapshot.ambientLife.length > 0) {
            for (let i = 0; i < snapshot.ambientLife.length; i++) {
                const m = snapshot.ambientLife[i];
                if (!m || typeof m.x !== 'number' || typeof m.y !== 'number') {
                    continue;
                }
                if (m.x < viewMinX || m.x > viewMaxX) {
                    continue;
                }
                const pulse = 0.55 + 0.45 * Math.sin(time * 2.6 + (m.phase || i));
                ctx.fillStyle = m.color || `rgba(255, 240, 178, ${(0.55 * pulse).toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(m.x, m.y, m.size || 2.5, 0, TAU);
                ctx.fill();
            }
        }

        // Friendly Wise Man riding Camel
        const shadowY = findShadowSurfaceY(player, platforms, obstacles);
        drawWiseManCamel(ctx, player, time, {
            shadowY,
            lanternStrength: scenery.lanternHaloStrength,
            facingRight: (player.facing ?? 1) >= 0,
            jumpLabel: snapshot.jumpLabel || defaultJumpLabel,
        });

        // Particle effects (dust puffs, sparkles, gift rings, water droplets)
        drawParticles(snapshot.particles);

        ctx.restore(); // exit world transform

        // 7. Gentle picture-book vignette finish
        drawVignette(scenery);

        ctx.restore();
    }

    return {
        resize,
        render,
    };
}
