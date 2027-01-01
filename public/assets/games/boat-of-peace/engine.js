/**
 * The Boat of Peace — Standalone 2D Side-Scrolling Game Engine
 * Pure ES module with zero imports and headless Node.js compatibility.
 *
 * Logical coordinate space:
 *   LOGICAL_W = 1280, LOGICAL_H = 720
 *   Horizontal coordinates: x in [0, 1280]
 *   Vertical water coordinates: laneY in [0, 1] (boat clamped to [0.06, 0.94])
 */

const LOGICAL_W = 1280;
const LOGICAL_H = 720;
const WATER_HEIGHT_PX = 390;
const CAMERA_ANCHOR_X = 240;

const BOAT_MIN_X = 85;
const BOAT_MAX_X = 1195;
const BOAT_MIN_LANE_Y = 0.06;
const BOAT_MAX_LANE_Y = 0.94;
const BOAT_ARRIVAL_X = 620;
const BOAT_ARRIVAL_LANE_Y = 0.52;
const WHIRLPOOL_PULL_RADIUS = 235;

const MAX_DT = 0.05;
const SPAWN_AHEAD_MIN = 0;
const SPAWN_AHEAD_MAX = 1480;
const DESPAWN_LEFT_X = -180;
const ARRIVAL_DURATION = 1.65;
const MAX_PARTICLES = 150;
const STATE_EMIT_INTERVAL = 0.08;

const DEFAULT_DIFFICULTY = {
    id: 'normal',
    name: 'Brave Explorer',
    speedMultiplier: 1.0,
    densityMultiplier: 1.0,
    peaceRadiusMultiplier: 1.0,
    peaceCooldown: 2.0,
    starMagnetRadius: 50,
    bonusStarTrails: false,
};

const DEFAULT_STAGE = {
    id: 1,
    chapterId: 1,
    name: 'First Sail',
    subtitle: 'Steering & Star Arcs',
    distance: 6200,
    baseSpeed: 170,
    lanternGlow: 0.25,
    rainIntensity: 0,
    dovesEnabled: false,
    isGrandFinale: false,
    spawnConfig: {
        waveCount: 2,
        gustCount: 0,
        reedCount: 0,
        cloudCount: 0,
        starArcs: 5,
        formations: ['single'],
    },
    verse: {
        text: 'He said to the waves, "Quiet! Be still!" Then the wind died down. It was completely calm.',
        reference: 'Mark 4:39 (NIrV)',
    },
    familyTalkQuestion: 'Who can you talk to when you feel worried or afraid?',
    stickerReward: null,
};

const PREVENT_DEFAULT_CODES = new Set([
    'ArrowUp',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'Space',
]);

function clamp(value, min, max) {
    return value < min ? min : value > max ? max : value;
}

function lerp(a, b, t) {
    return a + (b - a) * t;
}

function hashSeed(input) {
    const str = String(input);
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i += 1) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

function createRng(seed) {
    let state = (seed >>> 0) || 1;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function isEditableTarget(target) {
    if (!target || typeof target !== 'object') {
        return false;
    }
    const tag = typeof target.tagName === 'string' ? target.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        return true;
    }
    return Boolean(target.isContentEditable);
}

function normalizeDifficulty(raw) {
    const source = raw && typeof raw === 'object' ? raw : {};
    return {
        ...DEFAULT_DIFFICULTY,
        ...source,
        speedMultiplier: Number.isFinite(source.speedMultiplier)
            ? Math.max(0.4, source.speedMultiplier)
            : DEFAULT_DIFFICULTY.speedMultiplier,
        densityMultiplier: Number.isFinite(source.densityMultiplier)
            ? Math.max(0.3, source.densityMultiplier)
            : DEFAULT_DIFFICULTY.densityMultiplier,
        peaceRadiusMultiplier: Number.isFinite(source.peaceRadiusMultiplier)
            ? Math.max(0.5, source.peaceRadiusMultiplier)
            : DEFAULT_DIFFICULTY.peaceRadiusMultiplier,
        peaceCooldown: Number.isFinite(source.peaceCooldown)
            ? Math.max(0.2, source.peaceCooldown)
            : DEFAULT_DIFFICULTY.peaceCooldown,
        starMagnetRadius: Number.isFinite(source.starMagnetRadius)
            ? Math.max(0, source.starMagnetRadius)
            : DEFAULT_DIFFICULTY.starMagnetRadius,
        bonusStarTrails: Boolean(source.bonusStarTrails),
    };
}

function normalizeStage(raw) {
    const source = raw && typeof raw === 'object' ? raw : {};
    const rawSpawn = source.spawnConfig && typeof source.spawnConfig === 'object'
        ? source.spawnConfig
        : {};
    const formations = Array.isArray(rawSpawn.formations) && rawSpawn.formations.length > 0
        ? rawSpawn.formations.slice()
        : DEFAULT_STAGE.spawnConfig.formations.slice();

    return {
        ...DEFAULT_STAGE,
        ...source,
        id: Number.isFinite(Number(source.id)) ? Number(source.id) : DEFAULT_STAGE.id,
        chapterId: Number.isFinite(Number(source.chapterId))
            ? Number(source.chapterId)
            : DEFAULT_STAGE.chapterId,
        distance: Number.isFinite(source.distance)
            ? Math.max(2000, source.distance)
            : DEFAULT_STAGE.distance,
        baseSpeed: Number.isFinite(source.baseSpeed)
            ? Math.max(60, source.baseSpeed)
            : DEFAULT_STAGE.baseSpeed,
        lanternGlow: Number.isFinite(source.lanternGlow)
            ? clamp(source.lanternGlow, 0, 1)
            : DEFAULT_STAGE.lanternGlow,
        rainIntensity: Number.isFinite(source.rainIntensity)
            ? clamp(source.rainIntensity, 0, 1)
            : DEFAULT_STAGE.rainIntensity,
        dovesEnabled: Boolean(source.dovesEnabled),
        isGrandFinale: Boolean(source.isGrandFinale),
        spawnConfig: {
            waveCount: Number.isFinite(rawSpawn.waveCount) ? Math.max(0, Math.round(rawSpawn.waveCount)) : 2,
            gustCount: Number.isFinite(rawSpawn.gustCount) ? Math.max(0, Math.round(rawSpawn.gustCount)) : 0,
            reedCount: Number.isFinite(rawSpawn.reedCount) ? Math.max(0, Math.round(rawSpawn.reedCount)) : 0,
            cloudCount: Number.isFinite(rawSpawn.cloudCount) ? Math.max(0, Math.round(rawSpawn.cloudCount)) : 0,
            rockCount: Number.isFinite(rawSpawn.rockCount) ? Math.max(0, Math.round(rawSpawn.rockCount)) : 0,
            whirlpoolCount: Number.isFinite(rawSpawn.whirlpoolCount) ? Math.max(0, Math.round(rawSpawn.whirlpoolCount)) : 0,
            starArcs: Number.isFinite(rawSpawn.starArcs) ? Math.max(1, Math.round(rawSpawn.starArcs)) : 5,
            formations,
        },
    };
}

function getObstacleRadius(type) {
    switch (type) {
        case 'gust':
            return 42;
        case 'reed':
            return 36;
        case 'rock':
            return 38;
        case 'whirlpool':
            return 46;
        case 'cloud':
            return 44;
        case 'wave':
        default:
            return 40;
    }
}

/**
 * Picks a lane at least `minGap` away from `safeLane` within [0.14, 0.86].
 */
function pickLaneAwayFrom(safeLane, minGap, preferSide, rng) {
    const lowMin = 0.14;
    const lowMax = safeLane - minGap;
    const highMin = safeLane + minGap;
    const highMax = 0.86;

    const canLow = lowMax >= lowMin;
    const canHigh = highMax >= highMin;

    let chooseLow = preferSide === 'top';
    if (preferSide === 'auto') {
        if (canLow && canHigh) {
            chooseLow = rng() < 0.5;
        } else {
            chooseLow = canLow;
        }
    } else if (chooseLow && !canLow) {
        chooseLow = false;
    } else if (!chooseLow && !canHigh) {
        chooseLow = true;
    }

    if (chooseLow && canLow) {
        return lerp(lowMin, lowMax, rng());
    }
    if (canHigh) {
        return lerp(highMin, highMax, rng());
    }
    return safeLane > 0.5 ? 0.16 : 0.84;
}

/**
 * Builds deterministic obstacle and golden star timelines for a stage + difficulty.
 */
function buildTimeline(stage, difficulty) {
    const seed = hashSeed(`bop-stage-${stage.id}-diff-${difficulty.id}`);
    const rng = createRng(seed);

    const minDist = 700;
    const maxDist = Math.max(minDist + 750, stage.distance - 550);
    const span = maxDist - minDist;
    const density = difficulty.densityMultiplier;
    const cfg = stage.spawnConfig;

    // Scale obstacle counts with difficulty, always keeping at least 1 wave on S1+.
    const waveCount = Math.max(1, Math.round(cfg.waveCount * density));
    const gustCount = cfg.gustCount > 0 ? Math.max(1, Math.round(cfg.gustCount * density)) : 0;
    const reedCount = cfg.reedCount > 0 ? Math.max(1, Math.round(cfg.reedCount * density)) : 0;
    const cloudCount = cfg.cloudCount > 0 ? Math.max(1, Math.round(cfg.cloudCount * density)) : 0;
    const rockCount = cfg.rockCount > 0 ? Math.max(1, Math.round(cfg.rockCount * density)) : 0;
    const whirlpoolCount = cfg.whirlpoolCount > 0 ? Math.max(1, Math.round(cfg.whirlpoolCount * density)) : 0;

    const typePool = [];
    for (let i = 0; i < waveCount; i += 1) {
        typePool.push('wave');
    }
    for (let i = 0; i < gustCount; i += 1) {
        typePool.push('gust');
    }
    for (let i = 0; i < reedCount; i += 1) {
        typePool.push('reed');
    }
    for (let i = 0; i < cloudCount; i += 1) {
        typePool.push('cloud');
    }
    for (let i = 0; i < rockCount; i += 1) {
        typePool.push('rock');
    }
    for (let i = 0; i < whirlpoolCount; i += 1) {
        typePool.push('whirlpool');
    }

    // Deterministic Fisher-Yates shuffle.
    for (let i = typePool.length - 1; i > 0; i -= 1) {
        const j = Math.floor(rng() * (i + 1));
        const tmp = typePool[i];
        typePool[i] = typePool[j];
        typePool[j] = tmp;
    }

    // For early stages, lead with a gentle wave for immediate clarity.
    if (stage.id <= 2 && typePool.length > 0 && typePool[0] !== 'wave') {
        const waveIdx = typePool.indexOf('wave');
        if (waveIdx > 0) {
            typePool[waveIdx] = typePool[0];
            typePool[0] = 'wave';
        }
    }

    const plannedObstacles = [];
    const safeWaypoints = [];
    let nextId = 1;
    let cursor = 0;
    let safeLane = 0.5;
    const formations = cfg.formations.length > 0 ? cfg.formations : ['single'];

    // Plan formation groups until the pool is empty.
    const groups = [];
    while (cursor < typePool.length) {
        const remaining = typePool.length - cursor;
        const form = formations[(groups.length + Math.floor(rng() * formations.length)) % formations.length];
        let count = 1;
        if (form === 'twin') {
            count = Math.min(2, remaining);
        } else if (form === 'staggered3') {
            count = Math.min(3, remaining);
        } else if (form === 'corridor') {
            count = Math.min(remaining >= 4 ? 4 : 2, remaining);
        } else if (form === 'cluster') {
            count = Math.min(3, remaining);
        }
        groups.push({ form, types: typePool.slice(cursor, cursor + count) });
        cursor += count;
    }

    const slotStep = groups.length > 1 ? span / (groups.length - 1) : 0;
    const safeGap = difficulty.id === 'easy' ? 0.28 : 0.24;

    const makeObstacle = (type, worldDist, laneY) => {
        const clampedDist = clamp(worldDist, minDist, maxDist);
        const clampedLane = clamp(laneY, 0.12, 0.88);
        const isGust = type === 'gust';
        const driftSign = rng() < 0.5 ? -1 : 1;
        const driftSpeed = isGust ? (0.048 + rng() * 0.042) * driftSign : 0;

        return {
            id: nextId++,
            type,
            worldDist: clampedDist,
            laneY: clampedLane,
            radius: getObstacleRadius(type),
            driftVy: driftSpeed,
            driftMin: 0.14,
            driftMax: 0.86,
            bumped: false,
            calmed: false,
            phase: rng() * Math.PI * 2,
        };
    };

    for (let g = 0; g < groups.length; g += 1) {
        const { form, types } = groups[g];
        const baseDist = groups.length === 1
            ? minDist + span * 0.45
            : minDist + g * slotStep;
        const jitter = groups.length > 2 ? (rng() - 0.5) * Math.min(90, slotStep * 0.18) : 0;
        const dist = clamp(baseDist + jitter, minDist, maxDist);

        // Shift the guaranteed navigable corridor smoothly between groups.
        const shift = (rng() - 0.5) * 0.46;
        safeLane = clamp(safeLane + shift, 0.22, 0.78);
        safeWaypoints.push({ worldDist: dist, laneY: safeLane });

        if (form === 'twin' && types.length >= 2) {
            // Two obstacles framing the safe lane (or well separated on opposite sides).
            const topLane = pickLaneAwayFrom(safeLane, safeGap, 'top', rng);
            const botLane = pickLaneAwayFrom(safeLane, safeGap, 'bottom', rng);
            // If both ended up on the same side of safeLane, separate them clearly.
            let finalA = topLane;
            let finalB = botLane;
            if (Math.abs(finalA - finalB) < 0.26) {
                if (safeLane < 0.42) {
                    finalA = clamp(safeLane + safeGap, 0.50, 0.66);
                    finalB = clamp(finalA + 0.22, 0.72, 0.88);
                } else {
                    finalA = clamp(safeLane - safeGap, 0.34, 0.50);
                    finalB = clamp(finalA - 0.22, 0.12, 0.28);
                }
            }
            plannedObstacles.push(makeObstacle(types[0], dist, finalA));
            plannedObstacles.push(makeObstacle(types[1], dist, finalB));
        } else if (form === 'corridor' && types.length >= 2) {
            // Wide gentle corridor centered on safeLane.
            const corridorSafe = clamp(safeLane, 0.38, 0.62);
            safeWaypoints[safeWaypoints.length - 1].laneY = corridorSafe;
            const halfWidth = 0.30;
            const topWall = clamp(corridorSafe - halfWidth, 0.12, 0.28);
            const botWall = clamp(corridorSafe + halfWidth, 0.72, 0.88);
            for (let i = 0; i < types.length; i += 1) {
                const pairIndex = Math.floor(i / 2);
                const side = i % 2 === 0 ? topWall : botWall;
                const dOffset = pairIndex * 230;
                plannedObstacles.push(makeObstacle(types[i], dist + dOffset, side));
            }
        } else if (form === 'staggered3') {
            for (let i = 0; i < types.length; i += 1) {
                const dOffset = (i - (types.length - 1) / 2) * 195;
                const side = i % 2 === 0 ? 'top' : 'bottom';
                const lane = pickLaneAwayFrom(safeLane, safeGap, side, rng);
                plannedObstacles.push(makeObstacle(types[i], dist + dOffset, lane));
            }
        } else if (form === 'cluster') {
            for (let i = 0; i < types.length; i += 1) {
                const dOffset = (i - (types.length - 1) / 2) * 135;
                const side = i % 2 === 0 ? 'auto' : (rng() < 0.5 ? 'top' : 'bottom');
                const lane = pickLaneAwayFrom(safeLane, safeGap, side, rng);
                plannedObstacles.push(makeObstacle(types[i], dist + dOffset, lane));
            }
        } else {
            const lane = pickLaneAwayFrom(safeLane, safeGap, 'auto', rng);
            plannedObstacles.push(makeObstacle(types[0], dist, lane));
        }
    }

    plannedObstacles.sort((a, b) => a.worldDist - b.worldDist);

    // Helper: estimate guaranteed safe lane near a given worldDist.
    const getSafeLaneAt = (worldDist) => {
        if (safeWaypoints.length === 0) {
            return 0.5;
        }
        if (worldDist <= safeWaypoints[0].worldDist) {
            return safeWaypoints[0].laneY;
        }
        for (let i = 0; i < safeWaypoints.length - 1; i += 1) {
            const a = safeWaypoints[i];
            const b = safeWaypoints[i + 1];
            if (worldDist >= a.worldDist && worldDist <= b.worldDist) {
                const t = b.worldDist === a.worldDist ? 0 : (worldDist - a.worldDist) / (b.worldDist - a.worldDist);
                return lerp(a.laneY, b.laneY, t);
            }
        }
        return safeWaypoints[safeWaypoints.length - 1].laneY;
    };

    // Build Golden Star arcs & sine trails.
    const baseArcCount = Math.max(3, cfg.starArcs);
    const bonusArcs = difficulty.bonusStarTrails ? 2 : 0;
    const totalArcs = baseArcCount + bonusArcs;
    const starMinDist = Math.max(580, minDist - 120);
    const starMaxDist = Math.max(starMinDist + 900, maxDist + 100);
    const arcStep = totalArcs > 1 ? (starMaxDist - starMinDist) / totalArcs : starMaxDist - starMinDist;

    const plannedStars = [];

    const addStarTrail = (centerDist, pattern, count, baseLane, amplitude) => {
        const spacing = pattern === 'arc' ? 105 : 98;
        const startD = centerDist - ((count - 1) * spacing) / 2;
        for (let i = 0; i < count; i += 1) {
            const frac = count > 1 ? i / (count - 1) : 0.5;
            const offset = pattern === 'arc'
                ? -Math.sin(frac * Math.PI) * amplitude
                : Math.sin(frac * Math.PI * 2) * amplitude;
            const d = clamp(startD + i * spacing, 520, stage.distance - 380);
            const y = clamp(baseLane + offset, 0.14, 0.86);
            plannedStars.push({
                id: nextId++,
                worldDist: d,
                laneY: y,
                baseLaneY: y,
                bonus: false,
                collected: false,
                magnetized: false,
                phase: rng() * Math.PI * 2,
            });
        }
    };

    for (let a = 0; a < totalArcs; a += 1) {
        const centerDist = starMinDist + (a + 0.5) * arcStep + (rng() - 0.5) * Math.min(90, arcStep * 0.18);
        const guideLane = clamp(getSafeLaneAt(centerDist) + (rng() - 0.5) * 0.14, 0.24, 0.76);
        const pattern = a % 2 === 0 ? 'arc' : 'sine';
        const count = 3 + Math.floor(rng() * 3); // 3–5 stars per trail
        const amp = pattern === 'arc' ? (0.12 + rng() * 0.08) : (0.09 + rng() * 0.07);
        const arcDir = guideLane < 0.35 ? -1 : 1;
        addStarTrail(centerDist, pattern, count, guideLane, amp * arcDir);
    }

    // Guarantee at least 10 stars on every stage.
    let guard = 0;
    while (plannedStars.length < 10 && guard < 4) {
        const centerDist = lerp(starMinDist, starMaxDist, 0.2 + guard * 0.22);
        addStarTrail(centerDist, 'arc', 4, 0.5, 0.12);
        guard += 1;
    }

    plannedStars.sort((a, b) => a.worldDist - b.worldDist);

    return {
        plannedObstacles,
        plannedStars,
        totalStars: plannedStars.length,
        seed,
    };
}

/**
 * Creates a standalone Boat of Peace game engine instance.
 *
 * @param {object} config
 * @param {object} config.stage
 * @param {object} config.difficulty
 * @param {object} [config.audio]
 * @param {function} [config.onStateChange]
 * @param {function} [config.onToast]
 * @param {function} [config.onStageComplete]
 */
export function createBoatEngine({
    stage: initialStage,
    difficulty: initialDifficulty,
    audio = null,
    t = null,
    onStateChange = null,
    onToast = null,
    onStageComplete = null,
} = {}) {
    function translate(key, params, fallback) {
        if (typeof t === 'function') {
            const value = t(key, params);
            if (typeof value === 'string' && value !== '' && value !== key) {
                return value;
            }
        }
        return fallback;
    }

    let stage = normalizeStage(initialStage);
    let difficulty = normalizeDifficulty(initialDifficulty);

    let time = 0;
    let paused = false;
    let phase = 'sailing'; // 'sailing' | 'arriving'
    let completed = false;
    let destroyed = false;
    let running = false;
    let rafId = null;
    let lastFrameTime = null;
    let stateEmitTimer = 0;

    let distanceTraveled = 0;
    let scrollOffset = 0;
    let progress = 0;
    let harborProgress = 0;
    let arrivalTimer = 0;

    let peaceCooldownTimer = 0;
    let starsCollected = 0;
    let totalStars = 0;
    let starCombo = 0;
    let starComboTimer = 0;

    let nextDynamicId = 10000;
    let ambientRng = createRng(hashSeed('bop-ambient-1'));
    let fishSpawnTimer = 1.8;
    let whirlpoolSoundCooldown = 0;
    let whirlpoolToastShown = false;

    let boat = createInitialBoat();
    let plannedObstacles = [];
    let plannedStars = [];
    let obstacleSpawnIndex = 0;
    let starSpawnIndex = 0;

    let obstacles = [];
    let stars = [];
    let peaceWaves = [];
    let particles = [];
    let ambientLife = [];

    const keys = new Set();
    let touchSteerY = 0;
    let touchSteerX = 0;
    let listenersBound = false;
    let audioUnlocked = false;
    let pendingStateEmit = false;

    function createInitialBoat() {
        return {
            x: CAMERA_ANCHOR_X,
            laneY: 0.5,
            vy: 0,
            vx: 0,
            pitch: 0,
            bobPhase: 0,
            rockTimer: 0,
            slowTimer: 0,
            ribbonTimer: 0,
            starLossTimer: 0,
            whirlpoolTimer: 0,
        };
    }

    function unlockAudioOnce() {
        if (!audioUnlocked && audio && typeof audio.unlock === 'function') {
            audioUnlocked = true;
            try {
                audio.unlock();
            } catch {
                // Keep sailing silently if audio cannot unlock.
            }
        }
    }

    function callAudio(method, ...args) {
        if (audio && typeof audio[method] === 'function') {
            try {
                audio[method](...args);
            } catch {
                // Audio errors must never interrupt gameplay.
            }
        }
    }

    function getPeaceReadyProgress() {
        const cd = Math.max(0.2, difficulty.peaceCooldown);
        if (peaceCooldownTimer <= 0) {
            return 1;
        }
        return clamp(1 - peaceCooldownTimer / cd, 0, 1);
    }

    function getSnapshot() {
        return {
            stage,
            difficulty,
            time,
            paused,
            phase,
            completed,
            progress,
            harborProgress,
            scrollOffset,
            boat: {
                x: boat.x,
                laneY: boat.laneY,
                vy: boat.vy,
                vx: boat.vx,
                pitch: boat.pitch,
                bobPhase: boat.bobPhase,
                rockTimer: boat.rockTimer,
                slowTimer: boat.slowTimer,
                ribbonTimer: boat.ribbonTimer,
                starLossTimer: boat.starLossTimer,
                whirlpoolTimer: boat.whirlpoolTimer,
            },
            obstacles: obstacles.map((obs) => ({
                id: obs.id,
                type: obs.type,
                x: obs.x,
                laneY: obs.laneY,
                radius: obs.radius,
                bumped: obs.bumped,
                calmed: obs.calmed,
                phase: obs.phase,
            })),
            stars: stars.map((star) => ({
                id: star.id,
                x: star.x,
                laneY: star.laneY,
                bonus: star.bonus,
                collected: star.collected,
                phase: star.phase,
            })),
            peaceWaves: peaceWaves.map((pw) => ({
                x: pw.x,
                laneY: pw.laneY,
                radius: pw.radius,
                maxRadius: pw.maxRadius,
                age: pw.age,
                maxAge: pw.maxAge,
            })),
            particles: particles.map((p) => ({
                type: p.type,
                x: p.x,
                laneY: p.laneY,
                vx: p.vx,
                vy: p.vy,
                age: p.age,
                maxAge: p.maxAge,
                color: p.color,
                scale: p.scale,
            })),
            ambientLife: ambientLife.map((item) => ({ ...item })),
            peaceReadyProgress: getPeaceReadyProgress(),
            starsCollected,
            totalStars,
        };
    }

    function emitStateChange() {
        if (typeof onStateChange === 'function' && !destroyed) {
            onStateChange(getSnapshot());
        }
        pendingStateEmit = false;
        stateEmitTimer = 0;
    }

    function pushParticle(particle) {
        if (particles.length >= MAX_PARTICLES) {
            particles.shift();
        }
        particles.push(particle);
    }

    function spawnSparkleBurst(x, laneY, count = 8) {
        const colors = ['#FFD166', '#FFF3D1', '#F4D06F'];
        for (let i = 0; i < count; i += 1) {
            const angle = (Math.PI * 2 * i) / count + (ambientRng() - 0.5) * 0.45;
            const speed = 42 + ambientRng() * 90;
            pushParticle({
                type: 'sparkle',
                x,
                laneY,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed * 0.65 - 18,
                age: 0,
                maxAge: 0.55 + ambientRng() * 0.35,
                color: colors[i % colors.length],
                scale: 0.75 + ambientRng() * 0.65,
            });
        }
    }

    function spawnCalmWaterBurst(x, laneY, count = 2) {
        for (let i = 0; i < count; i += 1) {
            pushParticle({
                type: 'calmWater',
                x,
                laneY,
                vx: 0,
                vy: 0,
                age: i * -0.09,
                maxAge: 0.75 + i * 0.22,
                color: i === 0 ? '#FFF3D1' : '#E6F4FA',
                scale: 0.85 + i * 0.35,
            });
        }
    }

    function spawnSplashBurst(x, laneY, count = 9) {
        const colors = ['#FAF5EA', '#D8EEF7', '#90B8D4'];
        for (let i = 0; i < count; i += 1) {
            const spread = -Math.PI * 0.15 - ambientRng() * Math.PI * 0.7;
            const speed = 55 + ambientRng() * 95;
            pushParticle({
                type: 'splash',
                x: x + (ambientRng() - 0.5) * 18,
                laneY: laneY + (ambientRng() - 0.5) * 0.03,
                vx: Math.cos(spread) * speed,
                vy: Math.sin(spread) * speed,
                age: 0,
                maxAge: 0.48 + ambientRng() * 0.26,
                color: colors[i % colors.length],
                scale: 0.7 + ambientRng() * 0.55,
            });
        }
    }

    function seedInitialDoves() {
        if (!stage.dovesEnabled) {
            return;
        }
        const count = stage.isGrandFinale ? 4 : 3;
        for (let i = 0; i < count; i += 1) {
            ambientLife.push({
                type: 'dove',
                x: 160 + i * 310 + ambientRng() * 110,
                y: 66 + ambientRng() * 120,
                vx: 24 + ambientRng() * 20,
                wingPhase: ambientRng() * Math.PI * 2,
            });
        }
    }

    function spawnUpcomingEntities() {
        while (obstacleSpawnIndex < plannedObstacles.length) {
            const spec = plannedObstacles[obstacleSpawnIndex];
            const ahead = spec.worldDist - distanceTraveled;
            if (ahead > SPAWN_AHEAD_MAX) {
                break;
            }
            if (ahead >= SPAWN_AHEAD_MIN) {
                obstacles.push({
                    ...spec,
                    x: boat.x + ahead,
                });
            } else {
                // If a large step or jump skipped past 0, still spawn near the screen edge only if visible.
                const screenX = CAMERA_ANCHOR_X + ahead;
                if (screenX > DESPAWN_LEFT_X) {
                    obstacles.push({
                        ...spec,
                        x: screenX,
                    });
                }
            }
            obstacleSpawnIndex += 1;
        }

        while (starSpawnIndex < plannedStars.length) {
            const spec = plannedStars[starSpawnIndex];
            const ahead = spec.worldDist - distanceTraveled;
            if (ahead > SPAWN_AHEAD_MAX) {
                break;
            }
            if (ahead >= SPAWN_AHEAD_MIN) {
                stars.push({
                    ...spec,
                    x: boat.x + ahead,
                });
            } else {
                const screenX = CAMERA_ANCHOR_X + ahead;
                if (screenX > DESPAWN_LEFT_X) {
                    stars.push({
                        ...spec,
                        x: screenX,
                    });
                }
            }
            starSpawnIndex += 1;
        }
    }

    function updateAmbientLife(dt) {
        fishSpawnTimer -= dt;
        const activeFishCount = ambientLife.reduce((sum, item) => sum + (item.type === 'fish' ? 1 : 0), 0);
        if (fishSpawnTimer <= 0 && activeFishCount < 3) {
            ambientLife.push({
                type: 'fish',
                x: 280 + ambientRng() * 900,
                laneY: 0.14 + ambientRng() * 0.72,
                age: 0,
                maxAge: 1.05 + ambientRng() * 0.4,
                jumpHeight: 28 + ambientRng() * 20,
            });
            fishSpawnTimer = 2.6 + ambientRng() * 2.4;
        }

        const nextAmbient = [];
        for (let i = 0; i < ambientLife.length; i += 1) {
            const item = ambientLife[i];
            if (item.type === 'fish') {
                item.age += dt;
                item.x -= 28 * dt;
                if (item.age < item.maxAge) {
                    nextAmbient.push(item);
                }
            } else if (item.type === 'dove') {
                item.x += item.vx * dt;
                item.wingPhase += dt * 4.4;
                if (item.x > LOGICAL_W + 90) {
                    item.x = -70;
                    item.y = 58 + ambientRng() * 130;
                    item.vx = 24 + ambientRng() * 22;
                } else if (item.x < -90) {
                    item.x = LOGICAL_W + 70;
                    item.y = 58 + ambientRng() * 130;
                }
                nextAmbient.push(item);
            }
        }
        ambientLife = nextAmbient;
    }

    function updateParticles(dt) {
        const nextParticles = [];
        for (let i = 0; i < particles.length; i += 1) {
            const p = particles[i];
            p.age += dt;
            if (p.age >= p.maxAge) {
                continue;
            }
            if (p.age >= 0) {
                if (p.type === 'splash') {
                    p.vy += 210 * dt;
                    p.x += p.vx * dt;
                    p.laneY += (p.vy * dt) / WATER_HEIGHT_PX;
                } else if (p.type === 'lostStar') {
                    p.vy += 320 * dt;
                    p.x += p.vx * dt;
                    p.laneY += (p.vy * dt) / WATER_HEIGHT_PX;
                    p.spin = (p.spin || 0) + (p.spinSpeed || 7) * dt;
                } else if (p.type === 'floatingText') {
                    p.laneY += (p.vy * dt) / WATER_HEIGHT_PX;
                } else if (p.type === 'sparkle') {
                    p.vx *= Math.pow(0.28, dt);
                    p.vy *= Math.pow(0.28, dt);
                    p.x += p.vx * dt;
                    p.laneY += (p.vy * dt) / WATER_HEIGHT_PX;
                }
            }
            nextParticles.push(p);
        }
        particles = nextParticles;
    }

    function updatePeaceWaves(dt) {
        const nextRings = [];
        for (let i = 0; i < peaceWaves.length; i += 1) {
            const ring = peaceWaves[i];
            ring.age += dt;
            if (ring.age >= ring.maxAge) {
                continue;
            }
            const t = clamp(ring.age / ring.maxAge, 0, 1);
            const eased = 1 - Math.pow(1 - t, 2.2);
            ring.radius = 20 + (ring.maxRadius - 20) * eased;

            // Check collisions against active obstacles.
            for (let j = 0; j < obstacles.length; j += 1) {
                const obs = obstacles[j];
                if (obs.calmed) {
                    continue;
                }
                const dx = obs.x - ring.x;
                const dy = (obs.laneY - ring.laneY) * WATER_HEIGHT_PX;
                const dist = Math.hypot(dx, dy);
                if (dist <= ring.radius + obs.radius * 0.85) {
                    if (obs.type === 'reed' || obs.type === 'rock') {
                        // Solid natural obstacles (reeds & rocks) emit only a gentle ripple.
                        if (!ring._rippledIds.has(obs.id)) {
                            ring._rippledIds.add(obs.id);
                            spawnCalmWaterBurst(obs.x, obs.laneY, 1);
                        }
                    } else {
                        obs.calmed = true;
                        spawnCalmWaterBurst(obs.x, obs.laneY, 2);
                        spawnSparkleBurst(obs.x, obs.laneY, 9);
                        // Release 1 joyful bonus glowing star (does NOT inflate totalStars).
                        stars.push({
                            id: nextDynamicId++,
                            worldDist: null,
                            x: obs.x,
                            laneY: obs.laneY,
                            baseLaneY: obs.laneY,
                            bonus: true,
                            collected: false,
                            magnetized: true,
                            phase: ambientRng() * Math.PI * 2,
                        });
                        callAudio('playCalmTransform');
                        pendingStateEmit = true;
                    }
                }
            }

            nextRings.push(ring);
        }
        peaceWaves = nextRings;
    }

    function updateBoatPhysics(dt) {
        const keyUp = keys.has('ArrowUp') || keys.has('KeyW');
        const keyDown = keys.has('ArrowDown') || keys.has('KeyS');
        const keyLeft = keys.has('ArrowLeft') || keys.has('KeyA');
        const keyRight = keys.has('ArrowRight') || keys.has('KeyD');

        const keyY = (keyDown ? 1 : 0) - (keyUp ? 1 : 0);
        const keyX = (keyRight ? 1 : 0) - (keyLeft ? 1 : 0);

        const inputY = keyY !== 0 ? keyY : touchSteerY;
        const inputX = keyX !== 0 ? keyX : touchSteerX;

        // Smooth aquatic acceleration and buoyancy damping with proportional analog scaling.
        const maxVy = 0.72; // laneY units/sec (~280 px/s vertically)
        const dampY = 5.4;

        if (inputY !== 0) {
            const targetVy = clamp(inputY, -1, 1) * maxVy;
            const blendY = clamp(dt * 7.5, 0, 1);
            boat.vy = lerp(boat.vy, targetVy, blendY);
        } else {
            const factor = Math.exp(-dampY * dt);
            boat.vy *= factor;
            if (Math.abs(boat.vy) < 0.002) {
                boat.vy = 0;
            }
        }

        boat.laneY += boat.vy * dt;
        if (boat.laneY < BOAT_MIN_LANE_Y) {
            boat.laneY = BOAT_MIN_LANE_Y;
            if (boat.vy < 0) {
                boat.vy = 0;
            }
        } else if (boat.laneY > BOAT_MAX_LANE_Y) {
            boat.laneY = BOAT_MAX_LANE_Y;
            if (boat.vy > 0) {
                boat.vy = 0;
            }
        }

        // Smooth full-screen horizontal navigation across the entire Sea of Galilee!
        const maxVx = 320;
        const dampX = 5.8;

        if (inputX !== 0) {
            const targetVx = clamp(inputX, -1, 1) * maxVx;
            const blendX = clamp(dt * 7.2, 0, 1);
            boat.vx = lerp(boat.vx, targetVx, blendX);
        } else {
            const factor = Math.exp(-dampX * dt);
            boat.vx *= factor;
            if (Math.abs(boat.vx) < 0.5) {
                boat.vx = 0;
            }
        }

        boat.x += boat.vx * dt;
        if (boat.x < BOAT_MIN_X) {
            boat.x = BOAT_MIN_X;
            if (boat.vx < 0) {
                boat.vx = 0;
            }
        } else if (boat.x > BOAT_MAX_X) {
            boat.x = BOAT_MAX_X;
            if (boat.vx > 0) {
                boat.vx = 0;
            }
        }

        // Smooth pitch tied to vertical steering + gentle wave bobbing.
        const targetPitch = clamp(boat.vy * 0.24, -0.18, 0.18);
        boat.pitch = lerp(boat.pitch, targetPitch, clamp(dt * 8, 0, 1));
    }

    function updateObstacles(dt, scrollDelta) {
        const nextObstacles = [];
        for (let i = 0; i < obstacles.length; i += 1) {
            const obs = obstacles[i];
            if (obs.calmed) {
                continue;
            }

            obs.phase += dt * (obs.type === 'gust' ? 2.6 : 1.7);
            if (obs.worldDist !== null && obs.worldDist !== undefined) {
                obs.x = CAMERA_ANCHOR_X + (obs.worldDist - distanceTraveled);
            } else {
                obs.x -= scrollDelta;
            }

            if (obs.type === 'gust' && obs.driftVy) {
                obs.laneY += obs.driftVy * dt;
                if (obs.laneY <= obs.driftMin) {
                    obs.laneY = obs.driftMin;
                    obs.driftVy = Math.abs(obs.driftVy);
                } else if (obs.laneY >= obs.driftMax) {
                    obs.laneY = obs.driftMax;
                    obs.driftVy = -Math.abs(obs.driftVy);
                }
            }

            // Whirlpool pulls & drags the boat away from nearby stars!
            if (obs.type === 'whirlpool' && !obs.calmed) {
                const wDx = boat.x - obs.x;
                const wDy = (boat.laneY - obs.laneY) * WATER_HEIGHT_PX;
                const wDist = Math.hypot(wDx, wDy);
                if (wDist < WHIRLPOOL_PULL_RADIUS) {
                    const intensity = Math.pow(1 - wDist / WHIRLPOOL_PULL_RADIUS, 1.15);

                    let nearestStar = null;
                    let nearestStarDist = 520;
                    for (let s = 0; s < stars.length; s += 1) {
                        const st = stars[s];
                        if (st.collected) {
                            continue;
                        }
                        const sd = Math.hypot(st.x - boat.x, (st.laneY - boat.laneY) * WATER_HEIGHT_PX);
                        if (sd < nearestStarDist) {
                            nearestStarDist = sd;
                            nearestStar = st;
                        }
                    }

                    const awayY = nearestStar
                        ? (nearestStar.laneY >= boat.laneY ? -1 : 1)
                        : (boat.laneY >= 0.5 ? -1 : 1);

                    boat.laneY = clamp(
                        boat.laneY + (awayY * 0.58 + Math.sin(time * 6.0) * 0.14) * intensity * dt,
                        BOAT_MIN_LANE_Y,
                        BOAT_MAX_LANE_Y,
                    );
                    boat.x = clamp(
                        boat.x - 215 * intensity * dt,
                        BOAT_MIN_X,
                        BOAT_MAX_X,
                    );
                    boat.whirlpoolTimer = 0.25;

                    if (whirlpoolSoundCooldown <= 0) {
                        whirlpoolSoundCooldown = 1.4;
                        callAudio('playWhirlpoolPull');
                        if (!whirlpoolToastShown && typeof onToast === 'function') {
                            whirlpoolToastShown = true;
                            onToast(translate(
                                'adventures.boat_of_peace.toasts.whirlpool_pull',
                                undefined,
                                'A whirlpool is pulling you off course! Use Peace Wave or steer wide!',
                            ));
                        }
                    }
                    pendingStateEmit = true;
                }
            }

            // Gentle bump collision (zero lives lost, zero game over).
            if (!obs.bumped && !obs.calmed && obs.type !== 'whirlpool') {
                const nx = (obs.x - boat.x) / (46 + obs.radius * 0.72);
                const ny = ((obs.laneY - boat.laneY) * WATER_HEIGHT_PX) / (26 + obs.radius * 0.62);
                if (nx * nx + ny * ny <= 1) {
                    obs.bumped = true;
                    boat.rockTimer = 0.85;
                    boat.slowTimer = 0.8;
                    spawnSplashBurst(boat.x + 28, boat.laneY, 9);
                    callAudio('playGentleSplash');

                    if (obs.type === 'rock' && starsCollected > 0) {
                        const loss = Math.min(starsCollected, difficulty.id === 'easy' ? 1 : 2);
                        starsCollected -= loss;
                        boat.starLossTimer = 0.9;

                        for (let k = 0; k < loss; k += 1) {
                            const spread = (k - (loss - 1) * 0.5) * 65 + (ambientRng() - 0.5) * 28;
                            particles.push({
                                type: 'lostStar',
                                x: boat.x,
                                laneY: boat.laneY - 0.04,
                                vx: spread - 40,
                                vy: -190 - k * 25,
                                spin: ambientRng() * Math.PI * 2,
                                spinSpeed: (k % 2 === 0 ? 1 : -1) * 8.5,
                                age: 0,
                                maxAge: 1.05,
                                color: '#FFD166',
                                scale: 1.05,
                            });
                        }

                        particles.push({
                            type: 'floatingText',
                            text: `-${loss} ★`,
                            x: boat.x,
                            laneY: boat.laneY - 0.14,
                            vx: 0,
                            vy: -54,
                            age: 0,
                            maxAge: 1.1,
                            color: '#D4654C',
                            scale: 1,
                        });

                        callAudio('playStarLoss');
                        if (typeof onToast === 'function') {
                            onToast(
                                loss === 1
                                    ? translate(
                                        'adventures.boat_of_peace.toasts.rock_drop_one',
                                        undefined,
                                        'Careful of the rocks! You dropped a star.',
                                    )
                                    : translate(
                                        'adventures.boat_of_peace.toasts.rock_drop_many',
                                        { count: loss },
                                        `Careful of the rocks! You dropped ${loss} stars.`,
                                    ),
                            );
                        }
                    }

                    pendingStateEmit = true;
                }
            }

            if (obs.x > DESPAWN_LEFT_X) {
                nextObstacles.push(obs);
            }
        }
        obstacles = nextObstacles;
    }

    function updateStars(dt, scrollDelta) {
        const magnetRadius = difficulty.starMagnetRadius;
        const nextStars = [];

        for (let i = 0; i < stars.length; i += 1) {
            const star = stars[i];
            if (star.collected) {
                continue;
            }

            star.phase += dt * 3.1;

            if (!star.magnetized && !star.bonus && star.worldDist !== null && star.worldDist !== undefined) {
                star.x = CAMERA_ANCHOR_X + (star.worldDist - distanceTraveled);
                star.laneY = clamp(
                    star.baseLaneY + Math.sin(star.phase * 0.85) * 0.012,
                    0.08,
                    0.92,
                );
            } else if (!star.magnetized) {
                star.x -= scrollDelta;
            }

            const dx = boat.x - star.x;
            const dy = (boat.laneY - star.laneY) * WATER_HEIGHT_PX;
            const dist = Math.hypot(dx, dy);

            if (star.bonus || star.magnetized || dist <= magnetRadius) {
                star.magnetized = true;
                const safeDist = dist > 0.001 ? dist : 1;
                const pullSpeed = star.bonus
                    ? 390
                    : 250 + (1 - clamp(dist / Math.max(magnetRadius, 1), 0, 1)) * 180;
                const stepDist = Math.min(safeDist, pullSpeed * dt);
                star.x += (dx / safeDist) * stepDist;
                star.laneY += ((dy / safeDist) * stepDist) / WATER_HEIGHT_PX;
            }

            const postDx = boat.x - star.x;
            const postDy = (boat.laneY - star.laneY) * WATER_HEIGHT_PX;
            const postDist = Math.hypot(postDx, postDy);

            if (postDist <= 54) {
                star.collected = true;
                starsCollected += 1;
                callAudio('playStarChime', starCombo);
                starCombo = (starCombo + 1) % 8;
                starComboTimer = 2.6;
                spawnSparkleBurst(star.x, star.laneY, star.bonus ? 10 : 7);
                pendingStateEmit = true;
                continue;
            }

            if (star.x > DESPAWN_LEFT_X || star.bonus) {
                nextStars.push(star);
            }
        }

        stars = nextStars;
    }

    function enterArrivalPhase() {
        phase = 'arriving';
        arrivalTimer = ARRIVAL_DURATION;
        harborProgress = 0;
        boat.slowTimer = 0;
        boat.vx = 0;
        boat.vy = 0;
        touchSteerY = 0;
        touchSteerX = 0;

        // Peacefully dissolve remaining active obstacles into golden sparkles.
        for (let i = 0; i < obstacles.length; i += 1) {
            const obs = obstacles[i];
            if (!obs.calmed) {
                spawnCalmWaterBurst(obs.x, obs.laneY, 1);
                spawnSparkleBurst(obs.x, obs.laneY, 7);
            }
        }
        obstacles = [];

        callAudio('playHarborArrival');
        emitStateChange();
    }

    function completeStage() {
        harborProgress = 1;
        completed = true;
        paused = true;
        phase = 'arriving';
        arrivalTimer = 0;
        keys.clear();
        touchSteerY = 0;
        touchSteerX = 0;

        const ratio = totalStars > 0 ? starsCollected / totalStars : 1;
        const earnedStars = Math.max(1, ratio >= 0.75 ? 3 : ratio >= 0.45 ? 2 : 1);

        emitStateChange();

        if (typeof onStageComplete === 'function' && !destroyed) {
            onStageComplete({
                stage,
                starsCollected,
                totalStars,
                earnedStars,
                difficulty,
            });
        }
    }

    function step(rawDt) {
        if (destroyed || paused || completed) {
            return;
        }

        const dt = clamp(Number.isFinite(rawDt) ? rawDt : 0, 0, MAX_DT);
        if (dt <= 0) {
            return;
        }

        time += dt;
        boat.bobPhase += dt * 2.4;

        if (boat.rockTimer > 0) {
            boat.rockTimer = Math.max(0, boat.rockTimer - dt);
        }
        if (boat.slowTimer > 0) {
            boat.slowTimer = Math.max(0, boat.slowTimer - dt);
        }
        if (boat.ribbonTimer > 0) {
            boat.ribbonTimer = Math.max(0, boat.ribbonTimer - dt);
        }
        if (boat.starLossTimer > 0) {
            boat.starLossTimer = Math.max(0, boat.starLossTimer - dt);
        }
        if (boat.whirlpoolTimer > 0) {
            boat.whirlpoolTimer = Math.max(0, boat.whirlpoolTimer - dt);
        }
        if (whirlpoolSoundCooldown > 0) {
            whirlpoolSoundCooldown = Math.max(0, whirlpoolSoundCooldown - dt);
        }
        if (peaceCooldownTimer > 0) {
            peaceCooldownTimer = Math.max(0, peaceCooldownTimer - dt);
        }
        if (starComboTimer > 0) {
            starComboTimer -= dt;
            if (starComboTimer <= 0) {
                starCombo = 0;
                starComboTimer = 0;
            }
        }

        if (phase === 'sailing') {
            const slowFactor = boat.slowTimer > 0 ? 0.68 : 1.0;
            const scrollSpeed = stage.baseSpeed * difficulty.speedMultiplier * slowFactor;
            const scrollDelta = scrollSpeed * dt;

            distanceTraveled += scrollDelta;
            scrollOffset += scrollDelta;
            progress = clamp(distanceTraveled / stage.distance, 0, 1);

            updateBoatPhysics(dt);
            spawnUpcomingEntities();
            updatePeaceWaves(dt);
            updateObstacles(dt, scrollDelta);
            updateStars(dt, scrollDelta);
            updateParticles(dt);
            updateAmbientLife(dt);

            if (progress >= 1) {
                enterArrivalPhase();
                return;
            }
        } else if (phase === 'arriving') {
            arrivalTimer = Math.max(0, arrivalTimer - dt);
            harborProgress = clamp(1 - arrivalTimer / ARRIVAL_DURATION, 0, 1);

            // Gently glide boat toward the welcoming wooden harbor dock.
            const glideRate = clamp(dt * 2.8, 0, 1);
            boat.x = lerp(boat.x, BOAT_ARRIVAL_X, glideRate);
            boat.laneY = lerp(boat.laneY, BOAT_ARRIVAL_LANE_Y, glideRate);
            boat.pitch = lerp(boat.pitch, 0, clamp(dt * 5, 0, 1));

            const easeScroll = (1 - harborProgress) * stage.baseSpeed * 0.32 * dt;
            scrollOffset += easeScroll;

            // Let any floating bonus stars catch up gracefully during arrival.
            updatePeaceWaves(dt);
            updateStars(dt, easeScroll);
            updateParticles(dt);
            updateAmbientLife(dt);

            if (arrivalTimer <= 0) {
                completeStage();
                return;
            }
        }

        stateEmitTimer += dt;
        if (pendingStateEmit || stateEmitTimer >= STATE_EMIT_INTERVAL) {
            emitStateChange();
        }
    }

    function triggerPeaceWave() {
        unlockAudioOnce();
        if (destroyed || paused || completed || phase !== 'sailing') {
            return false;
        }
        if (peaceCooldownTimer > 0) {
            return false;
        }

        peaceCooldownTimer = Math.max(0.2, difficulty.peaceCooldown);
        boat.ribbonTimer = 1.7;

        peaceWaves.push({
            x: boat.x + 42,
            laneY: boat.laneY,
            radius: 20,
            maxRadius: 270 * difficulty.peaceRadiusMultiplier,
            age: 0,
            maxAge: 0.95,
            _rippledIds: new Set(),
        });

        callAudio('playPeaceWave');
        emitStateChange();
        return true;
    }

    function loadStage(nextStage, nextDifficulty) {
        stage = normalizeStage(nextStage);
        if (nextDifficulty !== undefined && nextDifficulty !== null) {
            difficulty = normalizeDifficulty(nextDifficulty);
        }

        const timeline = buildTimeline(stage, difficulty);
        plannedObstacles = timeline.plannedObstacles;
        plannedStars = timeline.plannedStars;
        totalStars = timeline.totalStars;
        obstacleSpawnIndex = 0;
        starSpawnIndex = 0;

        ambientRng = createRng(hashSeed(`bop-ambient-${stage.id}-${difficulty.id}`));
        fishSpawnTimer = 1.8;

        time = 0;
        paused = false;
        phase = 'sailing';
        completed = false;
        distanceTraveled = 0;
        scrollOffset = 0;
        progress = 0;
        harborProgress = 0;
        arrivalTimer = 0;
        peaceCooldownTimer = 0;
        starsCollected = 0;
        starCombo = 0;
        starComboTimer = 0;
        stateEmitTimer = 0;
        pendingStateEmit = false;

        boat = createInitialBoat();
        obstacles = [];
        stars = [];
        peaceWaves = [];
        particles = [];
        ambientLife = [];
        keys.clear();
        touchSteerY = 0;
        touchSteerX = 0;
        whirlpoolSoundCooldown = 0;
        whirlpoolToastShown = false;

        seedInitialDoves();
        spawnUpcomingEntities();
        emitStateChange();
    }

    function setDifficulty(nextDifficulty) {
        difficulty = normalizeDifficulty(nextDifficulty);
        const maxCd = Math.max(0.2, difficulty.peaceCooldown);
        if (peaceCooldownTimer > maxCd) {
            peaceCooldownTimer = maxCd;
        }
        emitStateChange();
    }

    function setPaused(nextPaused) {
        const value = Boolean(nextPaused);
        if (paused === value) {
            return;
        }
        paused = value;
        if (paused) {
            keys.clear();
            touchSteerY = 0;
            touchSteerX = 0;
            lastFrameTime = null;
        }
        emitStateChange();
    }

    function setTouchSteer(dirY, dirX = 0) {
        unlockAudioOnce();
        const nextY = Number.isFinite(Number(dirY)) ? clamp(Number(dirY), -1, 1) : 0;
        const nextX = Number.isFinite(Number(dirX)) ? clamp(Number(dirX), -1, 1) : 0;
        touchSteerY = Math.abs(nextY) < 0.001 ? 0 : nextY;
        touchSteerX = Math.abs(nextX) < 0.001 ? 0 : nextX;
    }

    function handleKeyDown(e) {
        if (destroyed || isEditableTarget(e.target)) {
            return;
        }

        const code = e.code;
        if (PREVENT_DEFAULT_CODES.has(code) && !paused && !completed) {
            e.preventDefault();
        }

        if (
            code === 'ArrowUp'
            || code === 'ArrowDown'
            || code === 'ArrowLeft'
            || code === 'ArrowRight'
            || code === 'KeyW'
            || code === 'KeyS'
            || code === 'KeyA'
            || code === 'KeyD'
            || code === 'Space'
            || code === 'Enter'
        ) {
            unlockAudioOnce();
        }

        keys.add(code);

        if ((code === 'Space' || code === 'Enter') && !e.repeat && !paused && !completed) {
            triggerPeaceWave();
        }
    }

    function handleKeyUp(e) {
        keys.delete(e.code);
    }

    function clearHeldInputs() {
        keys.clear();
        touchSteerY = 0;
        touchSteerX = 0;
    }

    function handleVisibilityChange() {
        if (typeof document !== 'undefined' && document.hidden) {
            clearHeldInputs();
        }
    }

    function bindListeners() {
        if (listenersBound || typeof window === 'undefined') {
            return;
        }
        window.addEventListener('keydown', handleKeyDown, { passive: false });
        window.addEventListener('keyup', handleKeyUp);
        window.addEventListener('blur', clearHeldInputs);
        if (typeof document !== 'undefined') {
            document.addEventListener('visibilitychange', handleVisibilityChange);
        }
        listenersBound = true;
    }

    function unbindListeners() {
        if (!listenersBound || typeof window === 'undefined') {
            return;
        }
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
        window.removeEventListener('blur', clearHeldInputs);
        if (typeof document !== 'undefined') {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        }
        listenersBound = false;
    }

    function frameLoop(now) {
        if (!running || destroyed) {
            return;
        }
        if (lastFrameTime === null) {
            lastFrameTime = now;
        }
        const rawDt = Math.max(0, (now - lastFrameTime) / 1000);
        lastFrameTime = now;

        step(rawDt);

        if (running && !destroyed && typeof requestAnimationFrame === 'function') {
            rafId = requestAnimationFrame(frameLoop);
        }
    }

    function start() {
        if (destroyed) {
            return;
        }
        bindListeners();
        if (running) {
            return;
        }
        running = true;
        lastFrameTime = null;
        if (typeof requestAnimationFrame === 'function') {
            rafId = requestAnimationFrame(frameLoop);
        }
    }

    function stop() {
        running = false;
        lastFrameTime = null;
        if (rafId !== null && typeof cancelAnimationFrame === 'function') {
            cancelAnimationFrame(rafId);
        }
        rafId = null;
    }

    function destroy() {
        if (destroyed) {
            return;
        }
        stop();
        unbindListeners();
        clearHeldInputs();
        destroyed = true;
    }

    // Initialize timeline cleanly for the initial stage & difficulty.
    loadStage(stage, difficulty);

    return {
        start,
        stop,
        destroy,
        setPaused,
        loadStage,
        setDifficulty,
        setTouchSteer,
        triggerPeaceWave,
        getSnapshot,
        step,
    };
}
