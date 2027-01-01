/**
 * The Good Shepherd's Path — Core Game Engine (20-Level Edition)
 * Pure standalone ES module with zero external dependencies and safe headless guards.
 *
 * Supports:
 * - Variable world sizes with smooth lerped clamped camera
 * - Smooth 8-dir keyboard + touch controls & 2-pass tangent-sliding collision
 * - Wandering sheep (ping-pong or loop patrols with optional flower pauses)
 * - Shy sheep (gently trot away unless calmed by the Flute nearby)
 * - Wooden gates & floor switches / post bells (bell also rings via Flute)
 * - Muddy / tall-grass slow zones with wooden plank detours
 * - Large-flock chain comfort limit with Flute settling (Levels 16+)
 * - Cozy roaming sleepy fox / gentle breeze side-path patrols (Levels 17+)
 * - Firefly hint trails toward distant sheep on twilight maps (Levels 14+)
 * - Level 20 Grand Starlight Finale celebration
 */

const SHEPHERD_RADIUS = 18;
const SHEPHERD_SPEED = 195;
const WORLD_MARGIN = 28;
const FENCE_THICKNESS = 8;
const STREAM_RADIUS_FACTOR = 0.65;
const BRIDGE_EXPAND = 8;
const COLLISION_PASSES = 2;

const FLUTE_COOLDOWN = 0.9;
const FLUTE_PAUSE_DURATION = 0.42;
const FLUTE_REPLY_DELAY = 0.45;
const FLUTE_REPLY_RANGE = 680;
const FLUTE_CALM_RANGE = 320;
const FLUTE_CALM_DURATION = 10.5;
const FLUTE_BELL_RANGE = 115;

const OFFSCREEN_INSET = 42;
const OFFSCREEN_HINT_DURATION = 3.0;

const RESCUE_RADIUS = 65;
const SHY_CORNER_RESCUE_RADIUS = 36;
const SHY_FLEE_RANGE = 150;
const SHY_FLEE_SPEED = 118;
const BREADCRUMB_SPACING = 6;
const BREADCRUMB_MAX_LENGTH = 720;
const BREADCRUMB_SHEEP_GAP = 8;
const SHEEP_FOLLOW_LERP = 8.5;
const SHEEP_SAFE_TROT_LERP = 5.5;

const FLOCK_CALM_MAX = 14.0;
const FLOCK_ALERT_THRESHOLD = 4.5;
const HAZARD_NUDGE_RADIUS = 52;
const FIREFLY_HINT_INTERVAL = 3.6;

const CAMERA_LERP = 6.5;
const COMPLETION_DELAY = 1.0;
const FINALE_COMPLETION_DELAY = 1.45;
const MAX_DT = 0.05;

const RESCUE_TOAST_KEYS = [
    { key: 'adventures.good_shepherd.toasts.rescue_1', fallback: 'You found a little lamb! Guide it home.' },
    { key: 'adventures.good_shepherd.toasts.rescue_2', fallback: 'Another sweet lamb is following you!' },
    { key: 'adventures.good_shepherd.toasts.rescue_3', fallback: 'Look how happy that little sheep is!' },
    { key: 'adventures.good_shepherd.toasts.rescue_4', fallback: 'Well done, gentle shepherd!' },
    { key: 'adventures.good_shepherd.toasts.rescue_5', fallback: 'Every little lamb knows your voice!' },
];

const BUTTERFLY_COLORS = ['#FFF3D1', '#F5D594', '#B6D3E6', '#F4C6A8', '#FAF5EA'];
const FIREFLY_COLORS = ['#FFE89E', '#FFD166', '#FFF3D1'];

const SCROLL_LOCK_CODES = new Set([
    'ArrowUp',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'Space',
]);

function clamp(value, min, max) {
    if (min > max) {
        return (min + max) * 0.5;
    }

    return Math.max(min, Math.min(max, value));
}

function isInsideRect(x, y, rect) {
    if (!rect) {
        return false;
    }

    return (
        x >= rect.x &&
        x <= rect.x + rect.width &&
        y >= rect.y &&
        y <= rect.y + rect.height
    );
}

function isPointOnExpandedBridge(x, y, bridge, includePlanks = false) {
    if (!bridge) {
        return false;
    }
    if (!includePlanks && bridge.style === 'plank') {
        return false;
    }

    const isHorizontal =
        bridge.orientation === 'horizontal' ||
        (bridge.orientation !== 'vertical' && bridge.width >= bridge.height);

    const expandX = isHorizontal ? BRIDGE_EXPAND : 0;
    const expandY = isHorizontal ? 0 : BRIDGE_EXPAND;

    return (
        x >= bridge.x - expandX &&
        x <= bridge.x + bridge.width + expandX &&
        y >= bridge.y - expandY &&
        y <= bridge.y + bridge.height + expandY
    );
}

function closestPointOnSegment(px, py, ax, ay, bx, by) {
    const abx = bx - ax;
    const aby = by - ay;
    const abLenSq = abx * abx + aby * aby;

    if (abLenSq <= 0.000001) {
        return { x: ax, y: ay, t: 0 };
    }

    const t = clamp(((px - ax) * abx + (py - ay) * aby) / abLenSq, 0, 1);

    return {
        x: ax + abx * t,
        y: ay + aby * t,
        t,
    };
}

function buildFenceSegments(sheepfold) {
    if (!sheepfold) {
        return [];
    }

    const { x, y, width, height, gateSide = 'right', gateOpening } = sheepfold;
    const left = x;
    const right = x + width;
    const top = y;
    const bottom = y + height;
    const segments = [];

    if (gateSide === 'top' && gateOpening) {
        if (gateOpening.min > left) {
            segments.push({ ax: left, ay: top, bx: gateOpening.min, by: top });
        }
        if (gateOpening.max < right) {
            segments.push({ ax: gateOpening.max, ay: top, bx: right, by: top });
        }
    } else {
        segments.push({ ax: left, ay: top, bx: right, by: top });
    }

    if (gateSide === 'bottom' && gateOpening) {
        if (gateOpening.min > left) {
            segments.push({ ax: left, ay: bottom, bx: gateOpening.min, by: bottom });
        }
        if (gateOpening.max < right) {
            segments.push({ ax: gateOpening.max, ay: bottom, bx: right, by: bottom });
        }
    } else {
        segments.push({ ax: left, ay: bottom, bx: right, by: bottom });
    }

    if (gateSide === 'left' && gateOpening) {
        if (gateOpening.min > top) {
            segments.push({ ax: left, ay: top, bx: left, by: gateOpening.min });
        }
        if (gateOpening.max < bottom) {
            segments.push({ ax: left, ay: gateOpening.max, bx: left, by: bottom });
        }
    } else {
        segments.push({ ax: left, ay: top, bx: left, by: bottom });
    }

    if (gateSide === 'right' && gateOpening) {
        if (gateOpening.min > top) {
            segments.push({ ax: right, ay: top, bx: right, by: gateOpening.min });
        }
        if (gateOpening.max < bottom) {
            segments.push({ ax: right, ay: gateOpening.max, bx: right, by: bottom });
        }
    } else {
        segments.push({ ax: right, ay: top, bx: right, by: bottom });
    }

    return segments;
}

function isEditableTarget(target) {
    if (!target) {
        return false;
    }

    const tagName = typeof target.tagName === 'string' ? target.tagName.toUpperCase() : '';

    return (
        tagName === 'INPUT' ||
        tagName === 'TEXTAREA' ||
        tagName === 'SELECT' ||
        Boolean(target.isContentEditable)
    );
}

function createSeededRandom(seed) {
    let state = (seed >>> 0) || 1;

    return () => {
        state = (state * 1664525 + 1013904223) >>> 0;

        return state / 4294967296;
    };
}

function createAmbientEntities(level) {
    const count = Math.max(0, Number(level?.ambientCount) || 0);
    const width = level?.world?.width || 1600;
    const height = level?.world?.height || 1100;
    const isFireflies = level?.ambientType === 'fireflies';
    const colors = isFireflies ? FIREFLY_COLORS : BUTTERFLY_COLORS;
    const rand = createSeededRandom((Number(level?.id) || 1) * 7919 + 137);
    const entities = [];

    for (let i = 0; i < count; i += 1) {
        const baseX = 70 + rand() * Math.max(100, width - 140);
        const baseY = 70 + rand() * Math.max(100, height - 140);

        entities.push({
            x: baseX,
            y: baseY,
            baseX,
            baseY,
            phase: rand() * Math.PI * 2,
            speed: isFireflies ? 0.55 + rand() * 0.55 : 0.7 + rand() * 0.6,
            color: colors[i % colors.length],
            size: isFireflies ? 2.8 + rand() * 2.2 : 4.2 + rand() * 2.6,
            driftX: isFireflies ? 28 + rand() * 38 : 42 + rand() * 54,
            driftY: isFireflies ? 22 + rand() * 28 : 26 + rand() * 38,
        });
    }

    return entities;
}

function findClosestWaypointIndex(x, y, path) {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < path.length; i += 1) {
        const d = Math.hypot(x - path[i].x, y - path[i].y);
        if (d < bestDist) {
            bestDist = d;
            bestIdx = i;
        }
    }
    return bestIdx;
}

function createSheepList(level) {
    const spawns = Array.isArray(level?.sheepSpawns) ? level.sheepSpawns : [];

    return spawns.map((spawn, index) => {
        const patrolPath = Array.isArray(spawn.patrolPath)
            ? spawn.patrolPath.map((p) => ({ x: p.x, y: p.y }))
            : [];
        const startIdx =
            patrolPath.length >= 2
                ? (findClosestWaypointIndex(spawn.x, spawn.y, patrolPath) + 1) % patrolPath.length
                : 0;

        return {
            id: spawn.id ?? `sheep-${index + 1}`,
            name: spawn.name ?? `Lamb ${index + 1}`,
            x: spawn.x,
            y: spawn.y,
            spawnX: spawn.x,
            spawnY: spawn.y,
            facing: spawn.facing === 1 ? 1 : -1,
            state: 'lost',
            behavior: spawn.behavior || 'static',
            isGoldenLamb: Boolean(spawn.isGoldenLamb),
            patrolPath,
            patrolLoop: Boolean(spawn.patrolLoop),
            patrolSpeed: Number(spawn.patrolSpeed) || 46,
            pauseAtFlowers: Boolean(spawn.pauseAtFlowers),
            patrolIndex: startIdx,
            patrolDir: 1,
            pauseTimer: 0,
            calmedTimer: 0,
            startledTimer: 0,
            startledCooldown: 0,
            cornerCalmTimer: 0,
            needsFlute: false,
            hopPhase: index * 1.1,
            blinkTimer: 1.5 + (index % 4) * 0.85,
            earWagPhase: index * 0.9,
            nibblePhase: index * 1.4,
            restSpot: null,
            happyTimer: 0,
        };
    });
}

function createGatesList(level) {
    const raw = Array.isArray(level?.gates) ? level.gates : [];
    return raw.map((g) => ({
        ...g,
        open: false,
        openProgress: 0,
    }));
}

function createSwitchesList(level) {
    const raw = Array.isArray(level?.switches) ? level.switches : [];
    return raw.map((sw, i) => ({
        ...sw,
        active: false,
        pulsePhase: i * 1.3,
    }));
}

function createHazardsList(level) {
    const raw = Array.isArray(level?.hazards) ? level.hazards : [];
    return raw.map((h, i) => {
        const patrolPath = Array.isArray(h.patrolPath)
            ? h.patrolPath.map((p) => ({ x: p.x, y: p.y }))
            : [];
        const start = patrolPath[0] || { x: 0, y: 0 };
        return {
            id: h.id || `hazard-${i + 1}`,
            type: h.type || 'fox',
            x: start.x,
            y: start.y,
            facing: 1,
            radius: Number(h.radius) || 24,
            speed: Number(h.speed) || 64,
            loop: h.loop !== false,
            patrolPath,
            patrolIndex: patrolPath.length > 1 ? 1 : 0,
            patrolDir: 1,
            phase: i * 1.7,
        };
    });
}

function createFallbackRestSpot(sheepfold, index) {
    const safeX = sheepfold?.x ?? 100;
    const safeY = sheepfold?.y ?? 410;
    const width = sheepfold?.width ?? 228;
    const height = sheepfold?.height ?? 236;
    const cols = 3;
    const col = index % cols;
    const row = Math.floor(index / cols);

    return {
        x: clamp(safeX + 46 + col * 62, safeX + 34, safeX + width - 42),
        y: clamp(safeY + 48 + row * 50, safeY + 38, safeY + height - 38),
    };
}

/**
 * Creates a calm, deterministic 2D game engine controller for "The Good Shepherd's Path".
 */
export function createGameEngine({
    level: initialLevel,
    audio,
    onStateChange,
    onToast,
    onLevelComplete,
    t,
} = {}) {
    function tr(key, fallback, params) {
        if (typeof t === 'function') {
            const value = t(key, params);
            if (typeof value === 'string' && value !== '' && value !== key) {
                return value;
            }
        }
        if (params && typeof params === 'object') {
            return String(fallback).replace(/\{([a-zA-Z0-9_]+)\}/g, (match, token) =>
                Object.prototype.hasOwnProperty.call(params, token) ? String(params[token]) : match,
            );
        }
        return fallback;
    }

    let currentLevel = null;
    let fenceSegments = [];

    let time = 0;
    let paused = false;
    let completed = false;
    let destroyed = false;
    let running = false;

    let rafId = null;
    let lastTimestamp = null;
    let listenersAttached = false;
    let hasUnlockedAudio = false;

    const viewport = { width: 960, height: 640 };
    const camera = { x: 0, y: 0 };

    const shepherd = {
        x: 0,
        y: 0,
        radius: SHEPHERD_RADIUS,
        facing: 1,
        isWalking: false,
        walkPhase: 0,
        fluteTimer: 0,
        fluteCooldown: 0,
        inSlowZone: null,
    };

    let sheep = [];
    let gates = [];
    let switches = [];
    let hazards = [];
    let rescueOrder = [];
    let usedRestSpotCount = 0;
    let rescueToastCount = 0;

    let breadcrumbs = [];
    let effects = [];
    let ambient = [];
    let offscreenHint = null;

    let fluteReplyTimer = 0;
    let flockCalmTimer = FLOCK_CALM_MAX;
    let flockAlert = false;
    let fireflyHintTimer = 1.6;
    let completionTimer = null;

    const pressedKeys = new Set();
    const virtualDir = { x: 0, y: 0 };

    function getCounts() {
        let lost = 0;
        let following = 0;
        let safe = 0;

        for (let i = 0; i < sheep.length; i += 1) {
            const state = sheep[i].state;

            if (state === 'lost') {
                lost += 1;
            } else if (state === 'following') {
                following += 1;
            } else if (state === 'safe') {
                safe += 1;
            }
        }

        return {
            total: sheep.length,
            lost,
            following,
            safe,
        };
    }

    function getCameraTarget() {
        const worldWidth = currentLevel?.world?.width ?? 1600;
        const worldHeight = currentLevel?.world?.height ?? 1100;

        const targetX =
            viewport.width >= worldWidth
                ? (worldWidth - viewport.width) * 0.5
                : clamp(shepherd.x - viewport.width * 0.5, 0, worldWidth - viewport.width);

        const targetY =
            viewport.height >= worldHeight
                ? (worldHeight - viewport.height) * 0.5
                : clamp(shepherd.y - viewport.height * 0.5, 0, worldHeight - viewport.height);

        return { x: targetX, y: targetY };
    }

    function snapCamera() {
        const target = getCameraTarget();
        camera.x = target.x;
        camera.y = target.y;
    }

    function clearInput() {
        pressedKeys.clear();
        virtualDir.x = 0;
        virtualDir.y = 0;
    }

    function unlockAudioOnce() {
        if (hasUnlockedAudio) {
            return;
        }

        hasUnlockedAudio = true;
        audio?.unlock?.();
    }

    function normalizeKeyCode(event) {
        if (event?.code) {
            return event.code;
        }

        const key = event?.key;

        if (key === ' ') {
            return 'Space';
        }
        if (key === 'w' || key === 'W') {
            return 'KeyW';
        }
        if (key === 'a' || key === 'A') {
            return 'KeyA';
        }
        if (key === 's' || key === 'S') {
            return 'KeyS';
        }
        if (key === 'd' || key === 'D') {
            return 'KeyD';
        }

        return key || '';
    }

    function handleKeyDown(event) {
        if (destroyed || isEditableTarget(event?.target)) {
            return;
        }

        unlockAudioOnce();

        const code = normalizeKeyCode(event);

        if (!paused && !completed && SCROLL_LOCK_CODES.has(code)) {
            event.preventDefault?.();
        }

        if (code === 'Space' || code === 'Enter') {
            if (!event.repeat && !paused && !completed) {
                triggerFlute();
            }

            return;
        }

        pressedKeys.add(code);
    }

    function handleKeyUp(event) {
        const code = normalizeKeyCode(event);
        pressedKeys.delete(code);
    }

    function handleWindowBlur() {
        clearInput();
    }

    function handleVisibilityChange() {
        if (typeof document !== 'undefined' && document.hidden) {
            clearInput();
        }
    }

    function attachListeners() {
        if (listenersAttached || typeof window === 'undefined') {
            return;
        }

        window.addEventListener('keydown', handleKeyDown, { passive: false });
        window.addEventListener('keyup', handleKeyUp);
        window.addEventListener('blur', handleWindowBlur);

        if (typeof document !== 'undefined') {
            document.addEventListener('visibilitychange', handleVisibilityChange);
        }

        listenersAttached = true;
    }

    function detachListeners() {
        if (!listenersAttached || typeof window === 'undefined') {
            return;
        }

        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
        window.removeEventListener('blur', handleWindowBlur);

        if (typeof document !== 'undefined') {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        }

        listenersAttached = false;
    }

    function readMovementInput() {
        let dx = 0;
        let dy = 0;

        if (pressedKeys.has('ArrowLeft') || pressedKeys.has('KeyA')) {
            dx -= 1;
        }
        if (pressedKeys.has('ArrowRight') || pressedKeys.has('KeyD')) {
            dx += 1;
        }
        if (pressedKeys.has('ArrowUp') || pressedKeys.has('KeyW')) {
            dy -= 1;
        }
        if (pressedKeys.has('ArrowDown') || pressedKeys.has('KeyS')) {
            dy += 1;
        }

        dx += virtualDir.x;
        dy += virtualDir.y;

        const len = Math.hypot(dx, dy);

        if (len > 1) {
            dx /= len;
            dy /= len;
        }

        return { dx, dy };
    }

    function getActiveSlowZone(x, y) {
        const zones = currentLevel?.slowZones;
        if (!Array.isArray(zones) || zones.length === 0) {
            return null;
        }

        // Standing on any bridge/plank walkway bypasses mud/tall-grass slowing cleanly
        const bridges = Array.isArray(currentLevel?.bridges) ? currentLevel.bridges : [];
        for (let b = 0; b < bridges.length; b += 1) {
            if (isPointOnExpandedBridge(x, y, bridges[b], true)) {
                return null;
            }
        }

        for (let i = 0; i < zones.length; i += 1) {
            const z = zones[i];
            const rx = Math.max(10, Number(z.rx) || 80);
            const ry = Math.max(10, Number(z.ry) || 60);
            const nx = (x - z.x) / rx;
            const ny = (y - z.y) / ry;
            if (nx * nx + ny * ny <= 1) {
                return z;
            }
        }

        return null;
    }

    function clampShepherdToWorld() {
        const worldWidth = currentLevel?.world?.width ?? 1600;
        const worldHeight = currentLevel?.world?.height ?? 1100;

        shepherd.x = clamp(shepherd.x, WORLD_MARGIN, worldWidth - WORLD_MARGIN);
        shepherd.y = clamp(shepherd.y, WORLD_MARGIN, worldHeight - WORLD_MARGIN);
    }

    function resolveObstacles() {
        const obstacles = currentLevel?.obstacles;

        if (!Array.isArray(obstacles)) {
            return;
        }

        for (let i = 0; i < obstacles.length; i += 1) {
            const obs = obstacles[i];
            const minDist = shepherd.radius + (obs.radius || 0);
            const dx = shepherd.x - obs.x;
            const dy = shepherd.y - obs.y;
            const dist = Math.hypot(dx, dy);

            if (dist < minDist) {
                if (dist < 0.001) {
                    shepherd.x = obs.x + minDist;
                    shepherd.y = obs.y;
                } else {
                    const scale = minDist / dist;
                    shepherd.x = obs.x + dx * scale;
                    shepherd.y = obs.y + dy * scale;
                }
            }
        }
    }

    function resolveFences() {
        if (fenceSegments.length === 0) {
            return;
        }

        const minDist = shepherd.radius + FENCE_THICKNESS * 0.5;

        for (let i = 0; i < fenceSegments.length; i += 1) {
            const seg = fenceSegments[i];
            const closest = closestPointOnSegment(
                shepherd.x,
                shepherd.y,
                seg.ax,
                seg.ay,
                seg.bx,
                seg.by,
            );

            const dx = shepherd.x - closest.x;
            const dy = shepherd.y - closest.y;
            const dist = Math.hypot(dx, dy);

            if (dist < minDist) {
                if (dist < 0.001) {
                    const segDx = seg.bx - seg.ax;
                    const segDy = seg.by - seg.ay;
                    const segLen = Math.hypot(segDx, segDy);

                    if (segLen > 0.001) {
                        shepherd.x = closest.x + (-segDy / segLen) * minDist;
                        shepherd.y = closest.y + (segDx / segLen) * minDist;
                    } else {
                        shepherd.x = closest.x + minDist;
                    }
                } else {
                    const scale = minDist / dist;
                    shepherd.x = closest.x + dx * scale;
                    shepherd.y = closest.y + dy * scale;
                }
            }
        }
    }

    function resolveGates() {
        for (let i = 0; i < gates.length; i += 1) {
            const gate = gates[i];
            if (gate.open) {
                continue;
            }

            const cx = clamp(shepherd.x, gate.x, gate.x + gate.width);
            const cy = clamp(shepherd.y, gate.y, gate.y + gate.height);
            const dx = shepherd.x - cx;
            const dy = shepherd.y - cy;
            const dist = Math.hypot(dx, dy);

            if (dist < shepherd.radius) {
                if (dist < 0.001) {
                    const gateMidX = gate.x + gate.width * 0.5;
                    shepherd.x = shepherd.x <= gateMidX ? gate.x - shepherd.radius : gate.x + gate.width + shepherd.radius;
                } else {
                    const scale = shepherd.radius / dist;
                    shepherd.x = cx + dx * scale;
                    shepherd.y = cy + dy * scale;
                }
            }
        }
    }

    function resolveStreams() {
        const streams = currentLevel?.streams;

        if (!Array.isArray(streams) || streams.length === 0) {
            return;
        }

        const bridges = Array.isArray(currentLevel?.bridges) ? currentLevel.bridges : [];

        for (let b = 0; b < bridges.length; b += 1) {
            if (isPointOnExpandedBridge(shepherd.x, shepherd.y, bridges[b], false)) {
                return;
            }
        }

        for (let s = 0; s < streams.length; s += 1) {
            const stream = streams[s];
            const points = stream?.points;

            if (!Array.isArray(points) || points.length < 2) {
                continue;
            }

            const threshold = (stream.width || 0) * 0.5 + shepherd.radius * STREAM_RADIUS_FACTOR;

            for (let p = 0; p < points.length - 1; p += 1) {
                const a = points[p];
                const b = points[p + 1];
                const closest = closestPointOnSegment(shepherd.x, shepherd.y, a.x, a.y, b.x, b.y);
                const dx = shepherd.x - closest.x;
                const dy = shepherd.y - closest.y;
                const dist = Math.hypot(dx, dy);

                if (dist < threshold) {
                    if (dist < 0.001) {
                        const segDx = b.x - a.x;
                        const segDy = b.y - a.y;
                        const segLen = Math.hypot(segDx, segDy);

                        if (segLen > 0.001) {
                            shepherd.x = closest.x + (-segDy / segLen) * threshold;
                            shepherd.y = closest.y + (segDx / segLen) * threshold;
                        } else {
                            shepherd.x = closest.x + threshold;
                        }
                    } else {
                        const scale = threshold / dist;
                        shepherd.x = closest.x + dx * scale;
                        shepherd.y = closest.y + dy * scale;
                    }
                }
            }
        }
    }

    function resolveCollisions() {
        for (let pass = 0; pass < COLLISION_PASSES; pass += 1) {
            resolveObstacles();
            resolveFences();
            resolveGates();
            resolveStreams();
            clampShepherdToWorld();
        }
    }

    function recordBreadcrumb() {
        if (breadcrumbs.length === 0) {
            breadcrumbs.unshift({ x: shepherd.x, y: shepherd.y });

            return;
        }

        const latest = breadcrumbs[0];
        const dist = Math.hypot(shepherd.x - latest.x, shepherd.y - latest.y);

        if (dist >= BREADCRUMB_SPACING) {
            breadcrumbs.unshift({ x: shepherd.x, y: shepherd.y });

            if (breadcrumbs.length > BREADCRUMB_MAX_LENGTH) {
                breadcrumbs.length = BREADCRUMB_MAX_LENGTH;
            }
        }
    }

    function spawnEffect(effect) {
        effects.push(effect);
    }

    function spawnDeliverySparkles(x, y) {
        const offsets = [
            { dx: -14, dy: -20, vx: -12, vy: -28 },
            { dx: 12, dy: -24, vx: 14, vy: -32 },
            { dx: 0, dy: -32, vx: 0, vy: -38 },
        ];

        for (let i = 0; i < offsets.length; i += 1) {
            const o = offsets[i];

            spawnEffect({
                type: 'sparkle',
                x: x + o.dx,
                y: y + o.dy,
                vx: o.vx,
                vy: o.vy,
                age: 0,
                maxAge: 0.95 + i * 0.1,
                color: i === 1 ? '#FFF3D1' : '#E09F3E',
                scale: 0.9 + (i % 2) * 0.25,
            });
        }
    }

    function spawnFinaleLanterns() {
        const fold = currentLevel?.sheepfold;
        if (!fold) {
            return;
        }
        const cx = fold.x + fold.width * 0.5;
        const cy = fold.y + fold.height * 0.5;
        for (let i = 0; i < 16; i += 1) {
            const angle = (i / 16) * Math.PI * 2;
            const r = 35 + (i % 3) * 42;
            spawnEffect({
                type: 'lantern',
                x: cx + Math.cos(angle) * r,
                y: cy + Math.sin(angle) * r * 0.65,
                vx: Math.cos(angle) * 18,
                vy: -42 - (i % 4) * 14,
                age: 0,
                maxAge: 2.2 + (i % 3) * 0.35,
                color: i % 2 === 0 ? '#FFD166' : '#FFF3D1',
                scale: 0.9 + (i % 3) * 0.22,
            });
        }
    }

    function activateSwitch(sw) {
        if (sw.active) {
            return;
        }
        sw.active = true;
        audio?.playGateOpen?.();
        spawnDeliverySparkles(sw.x, sw.y);

        let openedGate = null;
        for (let i = 0; i < gates.length; i += 1) {
            if (gates[i].id === sw.targetGateId && !gates[i].open) {
                gates[i].open = true;
                openedGate = gates[i];
                spawnDeliverySparkles(
                    gates[i].x + gates[i].width * 0.5,
                    gates[i].y + gates[i].height * 0.5,
                );
            }
        }

        if (openedGate) {
            const gateKey = openedGate.id
                ? `adventures.good_shepherd.gates.${String(openedGate.id).replace(/-/g, '_')}`
                : '';
            const defaultGate = tr('adventures.good_shepherd.toasts.gate_default', 'The wooden gate');
            const gateLabel = gateKey
                ? tr(gateKey, openedGate.label || defaultGate)
                : openedGate.label || defaultGate;
            onToast?.(
                sw.type === 'bell'
                    ? tr('adventures.good_shepherd.toasts.gate_bell', 'Ding-dong! {gate} swung open!', { gate: gateLabel })
                    : tr('adventures.good_shepherd.toasts.gate_switch', 'Click! {gate} swung open!', { gate: gateLabel }),
            );
        }
        onStateChange?.(getCounts());
    }

    function updateSwitchesAndGates(dt) {
        for (let i = 0; i < switches.length; i += 1) {
            const sw = switches[i];
            sw.pulsePhase += dt * 3.6;
            if (!sw.active) {
                const dist = Math.hypot(shepherd.x - sw.x, shepherd.y - sw.y);
                if (dist <= (sw.radius || 34) + shepherd.radius) {
                    activateSwitch(sw);
                }
            }
        }

        for (let i = 0; i < gates.length; i += 1) {
            const gate = gates[i];
            if (gate.open && gate.openProgress < 1) {
                gate.openProgress = Math.min(1, gate.openProgress + dt * 2.2);
            }
        }
    }

    function calmNearbyShySheep(range) {
        let calmedAny = false;
        for (let i = 0; i < sheep.length; i += 1) {
            const lamb = sheep[i];
            if (lamb.state !== 'lost' || lamb.behavior !== 'shy') {
                continue;
            }
            const dist = Math.hypot(lamb.x - shepherd.x, lamb.y - shepherd.y);
            if (dist <= range) {
                const wasUncalmed = lamb.calmedTimer <= 0;
                lamb.calmedTimer = FLUTE_CALM_DURATION;
                lamb.startledTimer = 0;
                if (wasUncalmed) {
                    calmedAny = true;
                }
                spawnEffect({
                    type: 'sheepRipple',
                    x: lamb.x,
                    y: lamb.y,
                    age: 0,
                    maxAge: 1.0,
                    startRadius: 10,
                    radius: 10,
                    maxRadius: 58,
                    color: '#FFE08A',
                });
                spawnEffect({
                    type: 'musicNote',
                    x: lamb.x + 8,
                    y: lamb.y - 28,
                    vx: 6,
                    vy: -30,
                    age: 0,
                    maxAge: 1.1,
                    color: '#E09F3E',
                    scale: 1,
                });
            }
        }

        if (calmedAny) {
            audio?.playCalmChime?.();
            onToast?.(
                tr('adventures.good_shepherd.toasts.shy_calmed', 'The sweet flute calmed the shy lamb!'),
            );
        }
    }

    function triggerFluteReply() {
        const lostSheep = [];

        for (let i = 0; i < sheep.length; i += 1) {
            const lamb = sheep[i];

            if (lamb.state === 'lost') {
                lostSheep.push({
                    lamb,
                    dist: Math.hypot(lamb.x - shepherd.x, lamb.y - shepherd.y),
                });
            }
        }

        // Also calm shy sheep at reply pulse if player moved slightly closer
        calmNearbyShySheep(FLUTE_CALM_RANGE);

        if (lostSheep.length === 0) {
            return;
        }

        lostSheep.sort((a, b) => a.dist - b.dist);
        audio?.playSheepBaa?.();

        for (let i = 0; i < lostSheep.length; i += 1) {
            const entry = lostSheep[i];

            if (i === 0 || entry.dist <= FLUTE_REPLY_RANGE) {
                const lamb = entry.lamb;
                lamb.earWagPhase += Math.PI * 0.9;

                spawnEffect({
                    type: 'sheepRipple',
                    x: lamb.x,
                    y: lamb.y,
                    age: 0,
                    maxAge: 0.85,
                    startRadius: 12,
                    radius: 12,
                    maxRadius: 68,
                    color: lamb.isGoldenLamb ? '#FFD166' : '#E09F3E',
                });

                spawnEffect({
                    type: 'musicNote',
                    x: lamb.x + (i % 2 === 0 ? 6 : -6),
                    y: lamb.y - 26,
                    vx: i % 2 === 0 ? 8 : -8,
                    vy: -34,
                    age: 0,
                    maxAge: 1.15,
                    color: lamb.isGoldenLamb ? '#FFD166' : '#E09F3E',
                    scale: 1,
                });
            }
        }

        const nearest = lostSheep[0].lamb;
        const inView =
            nearest.x >= camera.x + OFFSCREEN_INSET &&
            nearest.x <= camera.x + viewport.width - OFFSCREEN_INSET &&
            nearest.y >= camera.y + OFFSCREEN_INSET &&
            nearest.y <= camera.y + viewport.height - OFFSCREEN_INSET;

        if (!inView) {
            offscreenHint = {
                sheepId: nearest.id,
                x: nearest.x,
                y: nearest.y,
                timer: OFFSCREEN_HINT_DURATION,
                maxTimer: OFFSCREEN_HINT_DURATION,
            };
        } else {
            offscreenHint = null;
        }
    }

    function checkSheepDiscovery(dt) {
        for (let i = 0; i < sheep.length; i += 1) {
            const lamb = sheep[i];

            if (lamb.state !== 'lost') {
                continue;
            }

            const dist = Math.hypot(shepherd.x - lamb.x, shepherd.y - lamb.y);
            const isShyUncalmed = lamb.behavior === 'shy' && lamb.calmedTimer <= 0;

            if (isShyUncalmed) {
                if (dist <= SHY_CORNER_RESCUE_RADIUS) {
                    lamb.cornerCalmTimer += dt;
                    if (lamb.cornerCalmTimer < 0.35) {
                        continue;
                    }
                    lamb.calmedTimer = FLUTE_CALM_DURATION;
                } else {
                    lamb.cornerCalmTimer = Math.max(0, lamb.cornerCalmTimer - dt);
                    continue;
                }
            }

            if (dist <= RESCUE_RADIUS) {
                lamb.state = 'following';
                lamb.happyTimer = 1.0;
                lamb.startledTimer = 0;
                lamb.needsFlute = false;

                if (!rescueOrder.includes(lamb.id)) {
                    rescueOrder.push(lamb.id);
                }

                // Reset flock calm timer nicely when adding a lamb
                flockCalmTimer = FLOCK_CALM_MAX;

                audio?.playRescueChime?.();

                spawnEffect({
                    type: 'heart',
                    x: lamb.x,
                    y: lamb.y - 24,
                    vx: 0,
                    vy: -30,
                    age: 0,
                    maxAge: 1.15,
                    color: lamb.isGoldenLamb ? '#FFD166' : '#E09F3E',
                    scale: lamb.isGoldenLamb ? 1.25 : 1,
                });

                if (offscreenHint && offscreenHint.sheepId === lamb.id) {
                    offscreenHint = null;
                }

                const toastEntry = RESCUE_TOAST_KEYS[rescueToastCount % RESCUE_TOAST_KEYS.length];
                const message = lamb.isGoldenLamb
                    ? tr(
                          'adventures.good_shepherd.toasts.rescue_golden',
                          'You found Goldie, the special golden lamb! Lead her home!',
                      )
                    : tr(toastEntry.key, toastEntry.fallback);
                rescueToastCount += 1;
                onToast?.(message);
                onStateChange?.(getCounts());
            }
        }
    }

    function advancePatrol(entity, speed, dt) {
        const path = entity.patrolPath;
        if (!Array.isArray(path) || path.length < 2) {
            return false;
        }

        const target = path[entity.patrolIndex] || path[0];
        const dx = target.x - entity.x;
        const dy = target.y - entity.y;
        const dist = Math.hypot(dx, dy);

        if (dist <= 4) {
            if (entity.pauseAtFlowers) {
                entity.pauseTimer = 1.65;
            }
            if (entity.patrolLoop) {
                entity.patrolIndex = (entity.patrolIndex + 1) % path.length;
            } else {
                const next = entity.patrolIndex + entity.patrolDir;
                if (next >= path.length || next < 0) {
                    entity.patrolDir *= -1;
                    entity.patrolIndex = clamp(entity.patrolIndex + entity.patrolDir, 0, path.length - 1);
                } else {
                    entity.patrolIndex = next;
                }
            }
            return false;
        }

        const move = Math.min(dist, speed * dt);
        entity.x += (dx / dist) * move;
        entity.y += (dy / dist) * move;
        if (Math.abs(dx) > 0.5) {
            entity.facing = dx >= 0 ? 1 : -1;
        }
        return true;
    }

    function fleeAlongPatrol(lamb, dt) {
        const path = lamb.patrolPath;
        if (!Array.isArray(path) || path.length < 2) {
            return false;
        }

        // Pick the waypoint that maximizes distance from the shepherd
        let bestWp = path[0];
        let bestScore = -Infinity;
        for (let i = 0; i < path.length; i += 1) {
            const wp = path[i];
            const distFromShepherd = Math.hypot(wp.x - shepherd.x, wp.y - shepherd.y);
            const distFromLamb = Math.hypot(wp.x - lamb.x, wp.y - lamb.y);
            if (distFromLamb < 14) {
                continue;
            }
            if (distFromShepherd > bestScore) {
                bestScore = distFromShepherd;
                bestWp = wp;
            }
        }

        const dx = bestWp.x - lamb.x;
        const dy = bestWp.y - lamb.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= 6) {
            return false;
        }

        const move = Math.min(dist, SHY_FLEE_SPEED * dt);
        lamb.x += (dx / dist) * move;
        lamb.y += (dy / dist) * move;
        if (Math.abs(dx) > 0.5) {
            lamb.facing = dx >= 0 ? 1 : -1;
        }
        return true;
    }

    function updateFlockChainComfort(dt) {
        const maxChain = currentLevel?.maxComfortableChain;
        if (!maxChain || maxChain <= 0) {
            flockAlert = false;
            for (let i = 0; i < sheep.length; i += 1) {
                sheep[i].needsFlute = false;
            }
            return;
        }

        if (rescueOrder.length <= maxChain) {
            flockCalmTimer = FLOCK_CALM_MAX;
            flockAlert = false;
            for (let i = 0; i < sheep.length; i += 1) {
                sheep[i].needsFlute = false;
            }
            return;
        }

        flockCalmTimer = Math.max(0, flockCalmTimer - dt);
        flockAlert = flockCalmTimer <= FLOCK_ALERT_THRESHOLD;

        for (let i = 0; i < sheep.length; i += 1) {
            const lamb = sheep[i];
            const rank = rescueOrder.indexOf(lamb.id);
            lamb.needsFlute = flockAlert && rank >= maxChain;
        }

        if (flockCalmTimer <= 0) {
            // Gently let only the very last lamb hop out to rest until called again
            const tailId = rescueOrder.pop();
            const tailLamb = sheep.find((s) => s.id === tailId);
            if (tailLamb) {
                tailLamb.state = 'lost';
                tailLamb.needsFlute = false;
                tailLamb.startledTimer = 1.4;
                tailLamb.startledCooldown = 2.5;
                spawnEffect({
                    type: 'musicNote',
                    x: tailLamb.x,
                    y: tailLamb.y - 28,
                    vx: 0,
                    vy: -26,
                    age: 0,
                    maxAge: 1.1,
                    color: '#E09F3E',
                    scale: 1,
                });
                onToast?.(
                    tr(
                        'adventures.good_shepherd.toasts.flock_keep_together',
                        'Play your Flute to keep a big flock together!',
                    ),
                );
                onStateChange?.(getCounts());
            }
            flockCalmTimer = 10.0;
        }
    }

    function updateHazards(dt) {
        if (hazards.length === 0) {
            return;
        }

        for (let i = 0; i < hazards.length; i += 1) {
            const h = hazards[i];
            h.phase += dt * 4.5;
            advancePatrol(h, h.speed, dt);

            for (let j = 0; j < sheep.length; j += 1) {
                const lamb = sheep[j];
                if (lamb.state !== 'following' || lamb.startledCooldown > 0) {
                    continue;
                }
                const dist = Math.hypot(lamb.x - h.x, lamb.y - h.y);
                if (dist <= h.radius + 30) {
                    // Gentle playful nudge — never hurts the child or player
                    const orderIdx = rescueOrder.indexOf(lamb.id);
                    if (orderIdx !== -1) {
                        rescueOrder.splice(orderIdx, 1);
                    }
                    lamb.state = 'lost';
                    lamb.startledTimer = 1.8;
                    lamb.startledCooldown = 4.0;
                    lamb.needsFlute = false;

                    // Softly hop toward its home waypoint / spawn
                    const targetX = lamb.patrolPath[0]?.x ?? lamb.spawnX;
                    const targetY = lamb.patrolPath[0]?.y ?? lamb.spawnY;
                    const dx = targetX - lamb.x;
                    const dy = targetY - lamb.y;
                    const len = Math.hypot(dx, dy);
                    if (len > 4) {
                        const nudge = Math.min(55, len);
                        lamb.x += (dx / len) * nudge;
                        lamb.y += (dy / len) * nudge;
                    }

                    audio?.playGentleStartle?.();
                    spawnEffect({
                        type: 'sheepRipple',
                        x: lamb.x,
                        y: lamb.y,
                        age: 0,
                        maxAge: 0.75,
                        startRadius: 10,
                        radius: 10,
                        maxRadius: 52,
                        color: '#F4B942',
                    });
                    onToast?.(
                        h.type === 'fox'
                            ? tr(
                                  'adventures.good_shepherd.toasts.fox_nudge',
                                  'A sleepy fox surprised a lamb! Call it back gently.',
                              )
                            : tr(
                                  'adventures.good_shepherd.toasts.breeze_nudge',
                                  'A playful breeze nudged a lamb! Guide it back.',
                              ),
                    );
                    onStateChange?.(getCounts());
                }
            }
        }
    }

    function updateFireflyHints(dt) {
        if (!currentLevel?.fireflyHints || completed) {
            return;
        }
        fireflyHintTimer -= dt;
        if (fireflyHintTimer > 0) {
            return;
        }
        fireflyHintTimer = FIREFLY_HINT_INTERVAL;

        let nearest = null;
        let nearestDist = Infinity;
        for (let i = 0; i < sheep.length; i += 1) {
            const lamb = sheep[i];
            if (lamb.state !== 'lost') {
                continue;
            }
            const d = Math.hypot(lamb.x - shepherd.x, lamb.y - shepherd.y);
            if (d < nearestDist) {
                nearestDist = d;
                nearest = lamb;
            }
        }

        if (!nearest || nearestDist < 190) {
            return;
        }

        const dirX = (nearest.x - shepherd.x) / nearestDist;
        const dirY = (nearest.y - shepherd.y) / nearestDist;
        for (let i = 0; i < 3; i += 1) {
            const spread = (i - 1) * 0.22;
            const cos = Math.cos(spread);
            const sin = Math.sin(spread);
            const vx = (dirX * cos - dirY * sin) * (76 + i * 16);
            const vy = (dirX * sin + dirY * cos) * (76 + i * 16);
            spawnEffect({
                type: 'sparkle',
                x: shepherd.x + dirX * (28 + i * 14),
                y: shepherd.y - 14 + dirY * (28 + i * 14),
                vx,
                vy,
                age: 0,
                maxAge: 1.9 + i * 0.25,
                color: '#FFE89E',
                scale: 0.72,
            });
        }
    }

    function updateSheep(dt) {
        const followRate = 1 - Math.exp(-SHEEP_FOLLOW_LERP * dt);
        const safeTrotRate = 1 - Math.exp(-SHEEP_SAFE_TROT_LERP * dt);

        for (let i = 0; i < sheep.length; i += 1) {
            const lamb = sheep[i];

            lamb.earWagPhase += dt * (lamb.state === 'following' ? 5.2 : 2.6);
            lamb.blinkTimer -= dt;

            if (lamb.blinkTimer <= -0.14) {
                lamb.blinkTimer = 2.4 + ((i * 0.73 + time * 0.31) % 2.4);
            }

            if (lamb.happyTimer > 0) {
                lamb.happyTimer = Math.max(0, lamb.happyTimer - dt);
            }
            if (lamb.calmedTimer > 0) {
                lamb.calmedTimer = Math.max(0, lamb.calmedTimer - dt);
            }
            if (lamb.startledTimer > 0) {
                lamb.startledTimer = Math.max(0, lamb.startledTimer - dt);
            }
            if (lamb.startledCooldown > 0) {
                lamb.startledCooldown = Math.max(0, lamb.startledCooldown - dt);
            }

            if (lamb.state === 'following') {
                const rank = Math.max(0, rescueOrder.indexOf(lamb.id));
                const targetIndex =
                    breadcrumbs.length > 0
                        ? Math.min(breadcrumbs.length - 1, (rank + 1) * BREADCRUMB_SHEEP_GAP)
                        : 0;
                const target = breadcrumbs[targetIndex] ?? shepherd;

                const dx = target.x - lamb.x;
                const dy = target.y - lamb.y;
                const dist = Math.hypot(dx, dy);

                if (Math.abs(dx) > 1.5) {
                    lamb.facing = dx >= 0 ? 1 : -1;
                }

                lamb.x += dx * followRate;
                lamb.y += dy * followRate;

                if (dist > 3) {
                    lamb.hopPhase += dt * 11;
                } else {
                    lamb.hopPhase += dt * 2.5;
                }
            } else if (lamb.state === 'safe') {
                const spot = lamb.restSpot;

                if (spot) {
                    const dx = spot.x - lamb.x;
                    const dy = spot.y - lamb.y;
                    const dist = Math.hypot(dx, dy);

                    if (dist > 2) {
                        if (Math.abs(dx) > 1) {
                            lamb.facing = dx >= 0 ? 1 : -1;
                        }

                        lamb.x += dx * safeTrotRate;
                        lamb.y += dy * safeTrotRate;
                        lamb.hopPhase += dt * 9.5;
                    } else {
                        lamb.nibblePhase += dt * 1.9;
                        lamb.hopPhase += dt * 2.2;
                    }
                } else {
                    lamb.nibblePhase += dt * 1.9;
                }
            } else if (lamb.behavior === 'shy' && lamb.calmedTimer <= 0) {
                const distToShepherd = Math.hypot(shepherd.x - lamb.x, shepherd.y - lamb.y);
                let moved = false;
                if (distToShepherd < SHY_FLEE_RANGE) {
                    moved = fleeAlongPatrol(lamb, dt);
                } else if (lamb.pauseTimer > 0) {
                    lamb.pauseTimer = Math.max(0, lamb.pauseTimer - dt);
                } else {
                    moved = advancePatrol(lamb, lamb.patrolSpeed, dt);
                }
                if (moved) {
                    lamb.hopPhase += dt * 9.5;
                } else {
                    lamb.nibblePhase += dt * 1.7;
                }
            } else if (lamb.behavior === 'wander' && lamb.calmedTimer <= 0) {
                if (lamb.pauseTimer > 0) {
                    lamb.pauseTimer = Math.max(0, lamb.pauseTimer - dt);
                    lamb.nibblePhase += dt * 2.1;
                } else if (advancePatrol(lamb, lamb.patrolSpeed, dt)) {
                    lamb.hopPhase += dt * 8.2;
                } else {
                    lamb.nibblePhase += dt * 1.6;
                }
            } else {
                lamb.nibblePhase += dt * 1.6;
            }
        }
    }

    function assignNextRestSpot() {
        const restSpots = currentLevel?.sheepfold?.restSpots;

        if (Array.isArray(restSpots) && usedRestSpotCount < restSpots.length) {
            const spot = restSpots[usedRestSpotCount];
            usedRestSpotCount += 1;

            return { x: spot.x, y: spot.y };
        }

        const fallback = createFallbackRestSpot(currentLevel?.sheepfold, usedRestSpotCount);
        usedRestSpotCount += 1;

        return fallback;
    }

    function deliverSheepList(list) {
        if (list.length === 0) {
            return;
        }

        for (let i = 0; i < list.length; i += 1) {
            const lamb = list[i];
            lamb.state = 'safe';
            lamb.restSpot = assignNextRestSpot();
            lamb.happyTimer = 1.25;
            lamb.needsFlute = false;
            lamb.startledTimer = 0;

            const orderIdx = rescueOrder.indexOf(lamb.id);
            if (orderIdx !== -1) {
                rescueOrder.splice(orderIdx, 1);
            }

            audio?.playSafeChime?.();
            spawnDeliverySparkles(lamb.x, lamb.y);
        }

        const counts = getCounts();
        onStateChange?.(counts);

        if (counts.safe < counts.total) {
            onToast?.(
                list.length > 1
                    ? tr('adventures.good_shepherd.toasts.safe_plural', 'Welcome home, little lambs!')
                    : tr('adventures.good_shepherd.toasts.safe_single', 'Safe inside the sheepfold!'),
            );
        } else if (counts.total > 0 && !completed && completionTimer === null) {
            if (currentLevel?.isGrandFinale) {
                completionTimer = FINALE_COMPLETION_DELAY;
                spawnFinaleLanterns();
                audio?.playGrandFinale?.();
            } else {
                completionTimer = COMPLETION_DELAY;
            }
        }
    }

    function checkSheepfoldDelivery() {
        const deliveryZone = currentLevel?.sheepfold?.deliveryZone;

        if (!deliveryZone) {
            return;
        }

        const followingSheep = sheep.filter((lamb) => lamb.state === 'following');
        const wanderedIn = sheep.filter(
            (lamb) => lamb.state === 'lost' && isInsideRect(lamb.x, lamb.y, deliveryZone),
        );

        const shepherdDelivered =
            followingSheep.length > 0 && isInsideRect(shepherd.x, shepherd.y, deliveryZone);
        const anyFollowingDelivered = followingSheep.some((lamb) =>
            isInsideRect(lamb.x, lamb.y, deliveryZone),
        );

        const toDeliver = [];
        if (shepherdDelivered || anyFollowingDelivered) {
            toDeliver.push(...followingSheep);
        }
        if (wanderedIn.length > 0) {
            toDeliver.push(...wanderedIn);
        }

        deliverSheepList(toDeliver);
    }

    function updateEffects(dt) {
        const alive = [];

        for (let i = 0; i < effects.length; i += 1) {
            const fx = effects[i];
            fx.age += dt;

            if (fx.age >= fx.maxAge) {
                continue;
            }

            const progress = fx.age / fx.maxAge;

            if (fx.type === 'fluteRing' || fx.type === 'sheepRipple') {
                const startRadius = fx.startRadius ?? 12;
                const maxRadius = fx.maxRadius ?? 120;
                const eased = 1 - (1 - progress) * (1 - progress);
                fx.radius = startRadius + (maxRadius - startRadius) * eased;
            } else {
                if (typeof fx.vx === 'number') {
                    fx.x += fx.vx * dt;
                }
                if (typeof fx.vy === 'number') {
                    fx.y += fx.vy * dt;
                }
            }

            alive.push(fx);
        }

        effects = alive;
    }

    function updateAmbient(dt) {
        const worldWidth = currentLevel?.world?.width ?? 1600;
        const worldHeight = currentLevel?.world?.height ?? 1100;

        for (let i = 0; i < ambient.length; i += 1) {
            const item = ambient[i];
            item.phase += dt * item.speed;

            const targetX = item.baseX + Math.sin(item.phase) * item.driftX;
            const targetY = item.baseY + Math.cos(item.phase * 1.35) * item.driftY;

            item.x = clamp(targetX, 24, worldWidth - 24);
            item.y = clamp(targetY, 24, worldHeight - 24);
        }
    }

    function updateCamera(dt) {
        const target = getCameraTarget();
        const factor = 1 - Math.exp(-CAMERA_LERP * dt);

        camera.x += (target.x - camera.x) * factor;
        camera.y += (target.y - camera.y) * factor;
    }

    function updateOffscreenHint(dt) {
        if (!offscreenHint) {
            return;
        }

        offscreenHint.timer -= dt;

        if (offscreenHint.timer <= 0) {
            offscreenHint = null;
        }
    }

    function triggerFlute() {
        if (destroyed || paused || completed || !currentLevel) {
            return;
        }

        if (shepherd.fluteCooldown > 0) {
            return;
        }

        unlockAudioOnce();
        audio?.playFluteCall?.();

        shepherd.fluteTimer = FLUTE_PAUSE_DURATION;
        shepherd.fluteCooldown = FLUTE_COOLDOWN;
        shepherd.isWalking = false;

        // Refresh large flock calm timer whenever the shepherd plays the Flute
        if (currentLevel?.maxComfortableChain && rescueOrder.length > currentLevel.maxComfortableChain) {
            flockCalmTimer = FLOCK_CALM_MAX;
            flockAlert = false;
            for (let i = 0; i < sheep.length; i += 1) {
                if (sheep[i].state === 'following') {
                    sheep[i].needsFlute = false;
                }
            }
            audio?.playCalmChime?.();
            onToast?.(
                tr(
                    'adventures.good_shepherd.toasts.flock_stays_close',
                    'Your gentle flock hears your Flute and stays close!',
                ),
            );
        }

        // Ring any bell switch within Flute range!
        for (let i = 0; i < switches.length; i += 1) {
            const sw = switches[i];
            if (!sw.active && sw.type === 'bell') {
                if (Math.hypot(shepherd.x - sw.x, shepherd.y - sw.y) <= FLUTE_BELL_RANGE) {
                    activateSwitch(sw);
                }
            }
        }

        calmNearbyShySheep(FLUTE_CALM_RANGE);

        spawnEffect({
            type: 'fluteRing',
            x: shepherd.x,
            y: shepherd.y,
            age: 0,
            maxAge: 0.95,
            startRadius: 14,
            radius: 14,
            maxRadius: 195,
            color: '#E09F3E',
        });

        fluteReplyTimer = FLUTE_REPLY_DELAY;
    }

    function step(rawDt) {
        if (destroyed || paused || !currentLevel) {
            return;
        }

        if (!Number.isFinite(rawDt) || rawDt <= 0) {
            return;
        }

        const dt = Math.min(rawDt, MAX_DT);
        time += dt;

        if (shepherd.fluteCooldown > 0) {
            shepherd.fluteCooldown = Math.max(0, shepherd.fluteCooldown - dt);
        }

        if (shepherd.fluteTimer > 0) {
            shepherd.fluteTimer = Math.max(0, shepherd.fluteTimer - dt);
        }

        if (fluteReplyTimer > 0) {
            fluteReplyTimer -= dt;

            if (fluteReplyTimer <= 0) {
                fluteReplyTimer = 0;
                triggerFluteReply();
            }
        }

        if (!completed) {
            const slowZone = getActiveSlowZone(shepherd.x, shepherd.y);
            shepherd.inSlowZone = slowZone ? slowZone.type : null;
            const speedMult = slowZone ? clamp(Number(slowZone.slowFactor) || 0.54, 0.35, 1) : 1;

            const { dx, dy } = readMovementInput();
            const isMoving = Math.abs(dx) > 0.001 || Math.abs(dy) > 0.001;

            if (shepherd.fluteTimer <= 0 && isMoving) {
                shepherd.x += dx * SHEPHERD_SPEED * speedMult * dt;
                shepherd.y += dy * SHEPHERD_SPEED * speedMult * dt;

                if (Math.abs(dx) > 0.05) {
                    shepherd.facing = dx >= 0 ? 1 : -1;
                }

                shepherd.isWalking = true;
                shepherd.walkPhase += dt * 11 * speedMult;

                resolveCollisions();
                recordBreadcrumb();
            } else {
                shepherd.isWalking = false;
            }

            updateSwitchesAndGates(dt);
            updateFlockChainComfort(dt);
            checkSheepDiscovery(dt);
            updateSheep(dt);
            updateHazards(dt);
            checkSheepfoldDelivery();
            updateFireflyHints(dt);

            if (completionTimer !== null && !completed) {
                completionTimer -= dt;

                if (completionTimer <= 0) {
                    completionTimer = 0;
                    completed = true;
                    clearInput();
                    shepherd.isWalking = false;
                    if (!currentLevel?.isGrandFinale) {
                        audio?.playLevelComplete?.();
                    }
                    onLevelComplete?.(currentLevel);
                }
            }
        } else {
            shepherd.isWalking = false;
            updateSheep(dt);
        }

        updateOffscreenHint(dt);
        updateEffects(dt);
        updateAmbient(dt);
        updateCamera(dt);
    }

    function loadLevel(nextLevel) {
        currentLevel = nextLevel || null;
        fenceSegments = buildFenceSegments(currentLevel?.sheepfold);

        time = 0;
        completed = false;
        completionTimer = null;
        fluteReplyTimer = 0;
        flockCalmTimer = FLOCK_CALM_MAX;
        flockAlert = false;
        fireflyHintTimer = 1.6;
        offscreenHint = null;
        effects = [];
        rescueOrder = [];
        usedRestSpotCount = 0;
        rescueToastCount = 0;

        clearInput();

        shepherd.x = currentLevel?.shepherdStart?.x ?? 0;
        shepherd.y = currentLevel?.shepherdStart?.y ?? 0;
        shepherd.radius = SHEPHERD_RADIUS;
        shepherd.facing = 1;
        shepherd.isWalking = false;
        shepherd.walkPhase = 0;
        shepherd.fluteTimer = 0;
        shepherd.fluteCooldown = 0;
        shepherd.inSlowZone = null;

        breadcrumbs = [{ x: shepherd.x, y: shepherd.y }];
        sheep = createSheepList(currentLevel);
        gates = createGatesList(currentLevel);
        switches = createSwitchesList(currentLevel);
        hazards = createHazardsList(currentLevel);
        ambient = createAmbientEntities(currentLevel);

        snapCamera();
        onStateChange?.(getCounts());
    }

    function setViewportSize(width, height) {
        const nextWidth = Number(width);
        const nextHeight = Number(height);

        if (Number.isFinite(nextWidth) && nextWidth > 0) {
            viewport.width = nextWidth;
        }
        if (Number.isFinite(nextHeight) && nextHeight > 0) {
            viewport.height = nextHeight;
        }

        snapCamera();
    }

    function setVirtualDirection(dx, dy) {
        const nextX = Number(dx);
        const nextY = Number(dy);

        virtualDir.x = Number.isFinite(nextX) ? clamp(nextX, -1, 1) : 0;
        virtualDir.y = Number.isFinite(nextY) ? clamp(nextY, -1, 1) : 0;
    }

    function setPaused(nextPaused) {
        paused = Boolean(nextPaused);

        if (paused) {
            clearInput();
            shepherd.isWalking = false;
        }
    }

    function tick(timestamp) {
        if (!running || destroyed) {
            return;
        }

        if (lastTimestamp === null) {
            lastTimestamp = timestamp;
        }

        const rawDt = Math.max(0, (timestamp - lastTimestamp) / 1000);
        lastTimestamp = timestamp;

        step(rawDt);

        if (running && !destroyed && typeof requestAnimationFrame === 'function') {
            rafId = requestAnimationFrame(tick);
        }
    }

    function start() {
        if (destroyed || running) {
            return;
        }

        running = true;
        lastTimestamp = null;
        attachListeners();

        if (typeof requestAnimationFrame === 'function') {
            rafId = requestAnimationFrame(tick);
        }
    }

    function stop() {
        running = false;
        lastTimestamp = null;

        if (rafId !== null && typeof cancelAnimationFrame === 'function') {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    function destroy() {
        if (destroyed) {
            return;
        }

        stop();
        detachListeners();
        clearInput();
        destroyed = true;
    }

    function getSnapshot() {
        return {
            level: currentLevel,
            time,
            paused,
            completed,
            flockAlert,
            viewport: { width: viewport.width, height: viewport.height },
            camera: { x: camera.x, y: camera.y },
            shepherd: {
                x: shepherd.x,
                y: shepherd.y,
                radius: shepherd.radius,
                facing: shepherd.facing,
                isWalking: shepherd.isWalking,
                walkPhase: shepherd.walkPhase,
                fluteTimer: shepherd.fluteTimer,
                fluteCooldown: shepherd.fluteCooldown,
                inSlowZone: shepherd.inSlowZone,
            },
            sheep,
            gates,
            switches,
            hazards,
            effects,
            ambient,
            offscreenHint,
            counts: getCounts(),
        };
    }

    loadLevel(initialLevel);

    return {
        start,
        stop,
        destroy,
        setPaused,
        loadLevel,
        setViewportSize,
        setVirtualDirection,
        triggerFlute,
        getSnapshot,
        step,
    };
}
