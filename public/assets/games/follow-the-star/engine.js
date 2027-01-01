/**
 * Follow the Star — Standalone 2D Side-Scrolling Storybook Platformer Engine
 * Pure ES6 module with zero external URLs or dependencies.
 *
 * Logical viewport: LOGICAL_W (1280) x LOGICAL_H (720), GROUND_Y = 580.
 * Camel player feet sit at (player.x, player.y).
 */

import {
    LOGICAL_W,
    LOGICAL_H,
    GROUND_Y,
    getDifficultyById,
    getSceneryById,
    getStageById,
} from './levels.js';

const PLAYER_HALF_W = 34;
const PLAYER_HEIGHT = 76;
const PLAYER_CENTER_OFFSET_Y = 38;
const PLAYER_START_X = 140;

const CAMERA_ANCHOR_X = 360;
const CAMERA_LERP_RATE = 7.5;
const FINISH_OFFSET_FROM_END = 200;

const BASE_MOVE_SPEED = 275;
const GROUND_ACCEL = 1750;
const GROUND_DECEL = 1850;
const AIR_ACCEL = 1280;
const AIR_DECEL = 580;

const GRAVITY = 1520;
const BASE_JUMP_VY = -705;
const JUMP_CUT_VY_THRESHOLD = -240;
const JUMP_CUT_MULTIPLIER = 0.62;
const MAX_FALL_SPEED = 920;

const COYOTE_TIME = 0.12;
const JUMP_BUFFER = 0.12;
const PLATFORM_LAND_TOLERANCE = 14;
const PLATFORM_SIDE_FORGIVENESS = 6;

const SHALLOW_WATER_SPEED_FACTOR = 0.78;
const ROLLER_NUDGE_VX = 120;

const SPARKLE_COLLECT_RADIUS = 42;
const GIFT_COLLECT_RADIUS = 56;
const SPARKLE_COMBO_WINDOW = 1.8;

const BUMP_TIMER_DURATION = 0.55;
const JUMP_HINT_DURATION = 1.6;
const STAR_LOSS_DURATION = 0.9;
const OBSTACLE_BUMP_COOLDOWN = 1.05;
const CACTUS_LOSS_COOLDOWN = 1.2;
const ROLLER_BUMP_COOLDOWN = 0.9;

const STEP_SOUND_INTERVAL = 0.32;
const WATER_DRIP_INTERVAL = 0.14;
const ARRIVAL_DURATION = 1.2;
const STATE_EMIT_INTERVAL = 0.08;
const MAX_DT = 0.05;
const MAX_PARTICLES = 120;

const PREVENT_DEFAULT_CODES = new Set([
    'ArrowLeft',
    'ArrowRight',
    'ArrowUp',
    'ArrowDown',
    'Space',
]);

const GIFT_TOAST_LABELS = {
    gold: 'You found the Gift of Gold!',
    frankincense: 'You found the Gift of Frankincense!',
    myrrh: 'You found the Gift of Myrrh!',
};

const OBSTACLE_TOAST_LABELS = {
    stone: 'Tap Space or Up to hop over!',
    boulder: 'Tap Space or Up to hop over!',
    cactus: 'Hop gently over the cactus!',
    wall: 'Hop up onto the low wall!',
    planter: 'Hop gently over the flower planter!',
    bush: 'Hop gently over the bush!',
};

const ROLLER_TOAST_LABELS = {
    tumbleweed: 'Hop gently over the tumbleweed!',
    wind_leaf: 'Hop gently over the swirling leaf!',
    basket: 'Hop gently over the rolling basket!',
};

function clamp(value, min, max) {
    return value < min ? min : value > max ? max : value;
}

function lerp(a, b, t) {
    return a + (b - a) * t;
}

function easeOutCubic(t) {
    const inv = 1 - clamp(t, 0, 1);
    return 1 - inv * inv * inv;
}

function moveToward(current, target, maxDelta) {
    if (Math.abs(target - current) <= maxDelta) {
        return target;
    }
    return current + Math.sign(target - current) * maxDelta;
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

function resolveStage(rawStage) {
    if (rawStage && typeof rawStage === 'object' && typeof rawStage.length === 'number') {
        return rawStage;
    }
    return getStageById(rawStage ?? 1);
}

function resolveDifficulty(rawDifficulty) {
    if (
        rawDifficulty
        && typeof rawDifficulty === 'object'
        && typeof rawDifficulty.speedMultiplier === 'number'
    ) {
        return rawDifficulty;
    }
    return getDifficultyById(rawDifficulty ?? 'normal');
}

function createAmbientLife(sceneryId) {
    const isFireflies = sceneryId === 3 || sceneryId === 4;
    const count = isFireflies ? 20 : 22;
    const items = [];

    for (let i = 0; i < count; i += 1) {
        // Deterministic spread so headless runs and initial frames look balanced.
        const seedA = ((i * 73 + 19) % 97) / 97;
        const seedB = ((i * 41 + 11) % 89) / 89;
        const seedC = ((i * 29 + 7) % 53) / 53;

        items.push({
            id: `amb-${i}`,
            type: isFireflies ? 'firefly' : 'dust_mote',
            x: seedA * LOGICAL_W,
            y: isFireflies ? 120 + seedB * (GROUND_Y - 150) : 70 + seedB * (GROUND_Y - 100),
            vx: isFireflies ? (seedC - 0.5) * 20 : 12 + seedC * 18,
            vy: isFireflies ? (seedA - 0.5) * 10 : -4 + seedB * 8,
            size: isFireflies ? 2.4 + seedC * 2.2 : 1.6 + seedC * 2.2,
            alpha: isFireflies ? 0.35 + seedC * 0.45 : 0.2 + seedC * 0.3,
            phase: seedA * Math.PI * 2,
            color: isFireflies ? '#FFD166' : '#FFF3D1',
        });
    }

    return items;
}

function circleIntersectsBox(cx, cy, radius, minX, minY, maxX, maxY) {
    const nearestX = clamp(cx, minX, maxX);
    const nearestY = clamp(cy, minY, maxY);
    const dx = cx - nearestX;
    const dy = cy - nearestY;
    return dx * dx + dy * dy <= radius * radius;
}

export function createStarEngine({
    stage: initialStage,
    difficulty: initialDifficulty,
    audio = null,
    t = null,
    onStateChange = null,
    onToast = null,
    onStageComplete = null,
} = {}) {
    function tr(key, fallback, params) {
        if (typeof t === 'function') {
            const val = t(key, params);
            if (typeof val === 'string' && val !== '' && val !== key) {
                return val;
            }
        }
        if (params && typeof params === 'object') {
            return fallback.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, token) => (
                Object.prototype.hasOwnProperty.call(params, token) ? String(params[token]) : match
            ));
        }
        return fallback;
    }

    let initialized = false;
    let destroyed = false;
    let running = false;
    let rafId = null;
    let lastFrameTime = null;

    let stage = null;
    let scenery = null;
    let difficulty = null;
    let finishX = 0;

    let time = 0;
    let paused = false;
    let phase = 'playing'; // 'playing' | 'arriving' | 'complete'
    let cameraX = 0;

    let arrivalTimer = 0;
    let arrivalProgress = 0;
    let arrivalStartX = PLAYER_START_X;
    let arrivalStartY = GROUND_Y;
    let arrivalTargetX = PLAYER_START_X;
    let arrivalSparkleTimer = 0;
    let stageCompleteFired = false;

    let coyoteTimer = 0;
    let jumpBufferTimer = 0;
    let jumpCutApplied = false;
    let prevJumpHeld = false;

    let obstacleBumpCooldown = 0;
    let cactusLossCooldown = 0;
    let rollerBumpCooldown = 0;
    let stepSoundTimer = 0;
    let waterDripTimer = 0;

    let sparkleCombo = 0;
    let lastSparkleTime = -10;
    let emitAccumulator = 0;

    let player = {
        x: PLAYER_START_X,
        y: GROUND_Y,
        vx: 0,
        vy: 0,
        facing: 1,
        onGround: true,
        walkCycle: 0,
        jumpSquash: 0,
        bumpTimer: 0,
        jumpHintTimer: 0,
        inShallowWater: false,
    };

    let platforms = [];
    let obstacles = [];
    let hazards = [];
    let rollers = [];
    let sparkles = [];
    let gifts = [];
    let giftsFound = { gold: false, frankincense: false, myrrh: false };
    let giftsCollected = 0;
    let sparklesCollected = 0;
    let totalSparkles = 0;
    let particles = [];
    let ambientLife = [];

    const keys = {
        left: false,
        right: false,
        jump: false,
    };

    const touchInput = {
        left: false,
        right: false,
        moveX: 0,
        jump: false,
    };

    function getTargetCameraX(x) {
        const maxCam = Math.max(0, (stage?.length ?? LOGICAL_W) - LOGICAL_W);
        return clamp(x - CAMERA_ANCHOR_X, 0, maxCam);
    }

    function getProgress() {
        const span = Math.max(1, finishX - PLAYER_START_X);
        return clamp((player.x - PLAYER_START_X) / span, 0, 1);
    }

    function emitToast(message) {
        if (!initialized || typeof onToast !== 'function' || !message) {
            return;
        }
        onToast(message);
    }

    function emitState() {
        if (!initialized || typeof onStateChange !== 'function') {
            return;
        }
        onStateChange(getSnapshot());
    }

    function spawnParticle(particle) {
        if (particles.length >= MAX_PARTICLES) {
            particles.shift();
        }
        particles.push(particle);
    }

    function spawnDustBurst(x, y, count = 4, color = '#E9D3AA') {
        for (let i = 0; i < count; i += 1) {
            const spread = count > 1 ? i / (count - 1) - 0.5 : 0;
            spawnParticle({
                type: 'dust',
                x: x + spread * 26,
                y: y - 4,
                vx: spread * 95 + (Math.random() - 0.5) * 28,
                vy: -28 - Math.random() * 48,
                size: 5 + Math.random() * 5,
                life: 0,
                maxLife: 0.36 + Math.random() * 0.18,
                alpha: 0.65,
                color,
            });
        }
    }

    function spawnWaterDroplets(x, y, count = 2) {
        for (let i = 0; i < count; i += 1) {
            const dir = Math.random() > 0.5 ? 1 : -1;
            spawnParticle({
                type: 'droplet',
                x: x + (Math.random() - 0.5) * 28,
                y: y - 4,
                vx: dir * (25 + Math.random() * 55),
                vy: -95 - Math.random() * 75,
                size: 3 + Math.random() * 2.5,
                life: 0,
                maxLife: 0.38 + Math.random() * 0.18,
                alpha: 0.85,
                color: '#A8D8EA',
            });
        }
    }

    function spawnSparkleBurst(x, y, count = 7, color = '#FFD166') {
        for (let i = 0; i < count; i += 1) {
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
            const speed = 55 + Math.random() * 90;
            spawnParticle({
                type: 'sparkle',
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 20,
                size: 4 + Math.random() * 3.5,
                life: 0,
                maxLife: 0.48 + Math.random() * 0.25,
                alpha: 1,
                color,
            });
        }
    }

    function spawnGiftBurst(x, y) {
        spawnParticle({
            type: 'ring',
            x,
            y,
            vx: 0,
            vy: 0,
            size: 16,
            life: 0,
            maxLife: 0.65,
            alpha: 0.9,
            color: '#FFD166',
        });
        spawnSparkleBurst(x, y, 12, '#FFF3D1');
        spawnSparkleBurst(x, y, 8, '#E09F3E');
    }

    function isJumpHeld() {
        return Boolean(keys.jump || touchInput.jump);
    }

    function triggerJumpBuffer() {
        if (!paused && phase === 'playing') {
            jumpBufferTimer = JUMP_BUFFER;
        }
    }

    function applyJump() {
        const jumpMultiplier = difficulty?.jumpMultiplier ?? 1;
        player.vy = BASE_JUMP_VY * jumpMultiplier;
        player.onGround = false;
        coyoteTimer = 0;
        jumpBufferTimer = 0;
        jumpCutApplied = false;
        player.jumpSquash = -0.26;
        audio?.playJump?.();
        spawnDustBurst(player.x, player.y, 4, player.inShallowWater ? '#BFE6F2' : '#E9D3AA');
    }

    function updateParticles(dt) {
        for (let i = particles.length - 1; i >= 0; i -= 1) {
            const p = particles[i];
            p.life += dt;
            if (p.life >= p.maxLife) {
                particles.splice(i, 1);
                continue;
            }
            const t = p.life / p.maxLife;
            if (p.type === 'ring') {
                p.size += dt * 115;
                p.alpha = (1 - t) * 0.9;
            } else if (p.type === 'droplet') {
                p.vy += 420 * dt;
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.alpha = (1 - t) * 0.85;
            } else if (p.type === 'lostStar') {
                p.vy += 620 * dt;
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.rotation = (p.rotation || 0) + (p.spinSpeed || 9) * dt;
                p.alpha = Math.min(1, (1 - t) * 1.6);
            } else if (p.type === 'floatingText') {
                p.y += p.vy * dt;
                p.alpha = Math.min(1, (1 - t) * 1.5);
            } else if (p.type === 'dust') {
                p.vx *= 0.94;
                p.vy *= 0.94;
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.size += dt * 7;
                p.alpha = (1 - t) * 0.65;
            } else {
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.vy += 60 * dt;
                p.alpha = 1 - t;
            }
        }
    }

    function updateAmbientLife(dt) {
        for (let i = 0; i < ambientLife.length; i += 1) {
            const a = ambientLife[i];
            a.phase += dt * (a.type === 'firefly' ? 2.4 : 1.1);
            a.x += a.vx * dt;
            a.y += a.vy * dt + Math.sin(a.phase) * (a.type === 'firefly' ? 14 : 6) * dt;

            if (a.x < -20) {
                a.x = LOGICAL_W + 20;
            } else if (a.x > LOGICAL_W + 20) {
                a.x = -20;
            }

            if (a.y < 50) {
                a.y = GROUND_Y - 40;
            } else if (a.y > GROUND_Y - 12) {
                a.y = 70;
            }
        }
    }

    function updateRollers(dt) {
        const speedMult = difficulty?.rollingSpeedMultiplier ?? 1;

        for (let i = 0; i < rollers.length; i += 1) {
            const r = rollers[i];
            const minX = Math.min(r.minX, r.maxX);
            const maxX = Math.max(r.minX, r.maxX);
            const radius = r.radius || 20;
            const prevX = r.x;

            if (maxX > minX) {
                const moveSpeed = (r.speed || 70) * speedMult;
                r.x += r.dir * moveSpeed * dt;
                if (r.x >= maxX) {
                    r.x = maxX;
                    r.dir = -1;
                } else if (r.x <= minX) {
                    r.x = minX;
                    r.dir = 1;
                }
            }

            const deltaX = r.x - prevX;
            r.rotation += deltaX / Math.max(8, radius);
            r.y = GROUND_Y - radius;
        }
    }

    function handleCactusTouch(contactX, contactY) {
        player.bumpTimer = BUMP_TIMER_DURATION;
        player.jumpHintTimer = JUMP_HINT_DURATION;

        if (cactusLossCooldown > 0) {
            return;
        }
        cactusLossCooldown = CACTUS_LOSS_COOLDOWN;
        obstacleBumpCooldown = OBSTACLE_BUMP_COOLDOWN;

        if (sparklesCollected > 0) {
            sparklesCollected -= 1;
            player.starLossTimer = STAR_LOSS_DURATION;

            spawnParticle({
                type: 'lostStar',
                x: player.x,
                y: player.y - PLAYER_CENTER_OFFSET_Y - 14,
                vx: -55 * (player.facing || 1),
                vy: -250,
                rotation: 0,
                spinSpeed: (player.facing >= 0 ? -1 : 1) * 9,
                scale: 1.08,
                color: '#FFD166',
                life: 0,
                maxLife: 1.05,
                alpha: 1,
            });
            spawnParticle({
                type: 'floatingText',
                text: '-1 ★',
                x: player.x,
                y: player.y - PLAYER_HEIGHT - 16,
                vx: 0,
                vy: -58,
                color: '#D4654C',
                life: 0,
                maxLife: 1.1,
                alpha: 1,
            });

            audio?.playStarLoss?.();
            spawnDustBurst(contactX, contactY, 4, '#E9D3AA');
            emitToast(tr('adventures.follow_the_star.toasts.cactus_drop', 'Ouch! Prickly cactus — you dropped a star!'));
            emitState();
            emitAccumulator = 0;
        } else {
            audio?.playBump?.();
            spawnDustBurst(contactX, contactY, 3, '#E9D3AA');
            emitToast(tr('adventures.follow_the_star.toasts.cactus_careful', 'Careful of the prickly cactus! Hop right over it!'));
        }
    }

    function triggerObstacleBump(obstacleKind, contactX, contactY) {
        if (obstacleKind === 'cactus') {
            handleCactusTouch(contactX, contactY);
            return;
        }

        player.bumpTimer = BUMP_TIMER_DURATION;
        player.jumpHintTimer = JUMP_HINT_DURATION;

        if (obstacleBumpCooldown <= 0) {
            obstacleBumpCooldown = OBSTACLE_BUMP_COOLDOWN;
            audio?.playBump?.();
            spawnDustBurst(contactX, contactY, 3, '#E9D3AA');
            const obsKey = Object.prototype.hasOwnProperty.call(OBSTACLE_TOAST_LABELS, obstacleKind)
                ? obstacleKind
                : 'stone';
            emitToast(tr(`adventures.follow_the_star.toasts.obstacle_${obsKey}`, OBSTACLE_TOAST_LABELS[obsKey]));
        }
    }

    function checkRollerCollisions() {
        if (rollerBumpCooldown > 0) {
            return;
        }

        const pLeft = player.x - PLAYER_HALF_W + 6;
        const pRight = player.x + PLAYER_HALF_W - 6;
        const pTop = player.y - PLAYER_HEIGHT + 10;
        const pBottom = player.y - 2;

        for (let i = 0; i < rollers.length; i += 1) {
            const r = rollers[i];
            const radius = (r.radius || 20) * 0.85;
            if (circleIntersectsBox(r.x, r.y, radius, pLeft, pTop, pRight, pBottom)) {
                player.vx = player.x <= r.x ? -ROLLER_NUDGE_VX : ROLLER_NUDGE_VX;
                player.bumpTimer = BUMP_TIMER_DURATION;
                player.jumpHintTimer = JUMP_HINT_DURATION;
                rollerBumpCooldown = ROLLER_BUMP_COOLDOWN;

                audio?.playBump?.();
                spawnDustBurst(r.x, r.y + radius * 0.5, 5, '#E9D3AA');
                const rollerKey = Object.prototype.hasOwnProperty.call(ROLLER_TOAST_LABELS, r.type)
                    ? r.type
                    : 'tumbleweed';
                emitToast(tr(`adventures.follow_the_star.toasts.roller_${rollerKey}`, ROLLER_TOAST_LABELS[rollerKey]));
                break;
            }
        }
    }

    function checkShallowWater(dt) {
        let inWater = false;
        let activeHazardKind = null;

        if (player.y >= GROUND_Y - 2) {
            for (let i = 0; i < hazards.length; i += 1) {
                const h = hazards[i];
                if (player.x >= h.x && player.x <= h.x + h.w) {
                    inWater = true;
                    activeHazardKind = h.kind;
                    break;
                }
            }
        }

        player.inShallowWater = inWater;

        if (inWater && Math.abs(player.vx) > 25) {
            waterDripTimer -= dt;
            if (waterDripTimer <= 0) {
                waterDripTimer = WATER_DRIP_INTERVAL;
                if (activeHazardKind === 'dry_stream') {
                    spawnDustBurst(player.x, GROUND_Y, 2, '#DFC496');
                } else {
                    spawnWaterDroplets(player.x, GROUND_Y, 2);
                }
            }
        } else {
            waterDripTimer = Math.min(waterDripTimer, 0.04);
        }
    }

    function checkCollectibles() {
        const cx = player.x;
        const cy = player.y - PLAYER_CENTER_OFFSET_Y;
        const sparkleRadiusSq = SPARKLE_COLLECT_RADIUS * SPARKLE_COLLECT_RADIUS;
        const giftRadiusSq = GIFT_COLLECT_RADIUS * GIFT_COLLECT_RADIUS;
        let collectedSomething = false;

        for (let i = 0; i < sparkles.length; i += 1) {
            const s = sparkles[i];
            if (s.collected) {
                continue;
            }
            const dx = s.x - cx;
            const dy = s.y - cy;
            if (dx * dx + dy * dy <= sparkleRadiusSq) {
                s.collected = true;
                sparklesCollected += 1;

                if (time - lastSparkleTime <= SPARKLE_COMBO_WINDOW) {
                    sparkleCombo += 1;
                } else {
                    sparkleCombo = 0;
                }
                lastSparkleTime = time;

                audio?.playSparkle?.(sparkleCombo);
                spawnSparkleBurst(s.x, s.y, 7, '#FFD166');
                collectedSomething = true;
            }
        }

        for (let i = 0; i < gifts.length; i += 1) {
            const g = gifts[i];
            if (g.collected) {
                continue;
            }
            const dx = g.x - cx;
            const dy = g.y - cy;
            if (dx * dx + dy * dy <= giftRadiusSq) {
                g.collected = true;
                const giftKey = String(g.type || '').toLowerCase();
                if (Object.prototype.hasOwnProperty.call(giftsFound, giftKey)) {
                    giftsFound[giftKey] = true;
                }
                giftsCollected += 1;

                audio?.playGift?.(giftsCollected - 1);
                spawnGiftBurst(g.x, g.y);
                const giftToast = Object.prototype.hasOwnProperty.call(GIFT_TOAST_LABELS, giftKey)
                    ? tr(`adventures.follow_the_star.toasts.gift_${giftKey}`, GIFT_TOAST_LABELS[giftKey])
                    : tr('adventures.follow_the_star.toasts.gift_generic', 'You found the Gift of {name}!', {
                        name: g.name || tr('adventures.follow_the_star.toasts.gift_default_name', 'Joy'),
                    });
                emitToast(giftToast);
                collectedSomething = true;
            }
        }

        if (collectedSomething) {
            emitState();
            emitAccumulator = 0;
        }
    }

    function beginArrival() {
        phase = 'arriving';
        arrivalTimer = 0;
        arrivalProgress = 0;
        arrivalStartX = player.x;
        arrivalStartY = player.y;
        arrivalTargetX = Math.min(stage.length - 120, finishX + 75);
        arrivalSparkleTimer = 0;

        player.facing = 1;
        player.vx = 0;
        player.vy = 0;
        player.jumpHintTimer = 0;
        player.bumpTimer = 0;

        audio?.playStageComplete?.();
        spawnGiftBurst(player.x, player.y - PLAYER_CENTER_OFFSET_Y);
        spawnSparkleBurst(finishX + 40, GROUND_Y - 120, 14, '#FFD166');
        emitState();
        emitAccumulator = 0;
    }

    function updateArrival(dt) {
        arrivalTimer += dt;
        arrivalProgress = clamp(arrivalTimer / ARRIVAL_DURATION, 0, 1);
        const eased = easeOutCubic(arrivalProgress);

        const prevX = player.x;
        player.x = lerp(arrivalStartX, arrivalTargetX, eased);
        player.y = lerp(arrivalStartY, GROUND_Y, eased);
        player.onGround = Math.abs(player.y - GROUND_Y) < 1;
        player.facing = 1;

        const moveDist = Math.abs(player.x - prevX);
        if (moveDist > 0.01) {
            player.walkCycle += moveDist * 0.06;
        }

        player.jumpSquash = moveToward(player.jumpSquash, 0, dt * 2.2);

        arrivalSparkleTimer -= dt;
        if (arrivalSparkleTimer <= 0) {
            arrivalSparkleTimer = 0.22;
            spawnSparkleBurst(
                player.x + (Math.random() - 0.5) * 90,
                player.y - 40 - Math.random() * 60,
                5,
                '#FFD166',
            );
        }

        cameraX = lerp(cameraX, getTargetCameraX(player.x), 1 - Math.exp(-CAMERA_LERP_RATE * dt));

        if (arrivalTimer >= ARRIVAL_DURATION && !stageCompleteFired) {
            arrivalProgress = 1;
            phase = 'complete';
            stageCompleteFired = true;
            emitState();

            if (typeof onStageComplete === 'function') {
                onStageComplete({
                    stage,
                    giftsFound: { ...giftsFound },
                    giftsCollected,
                    sparklesCollected,
                    totalSparkles,
                    earnedStars: Math.max(1, giftsCollected),
                    difficulty,
                });
            }
        }
    }

    function updatePlaying(dt) {
        if (coyoteTimer > 0) {
            coyoteTimer = Math.max(0, coyoteTimer - dt);
        }
        if (jumpBufferTimer > 0) {
            jumpBufferTimer = Math.max(0, jumpBufferTimer - dt);
        }
        if (player.bumpTimer > 0) {
            player.bumpTimer = Math.max(0, player.bumpTimer - dt);
        }
        if (player.jumpHintTimer > 0) {
            player.jumpHintTimer = Math.max(0, player.jumpHintTimer - dt);
        }
        if (player.starLossTimer > 0) {
            player.starLossTimer = Math.max(0, player.starLossTimer - dt);
        }
        if (obstacleBumpCooldown > 0) {
            obstacleBumpCooldown = Math.max(0, obstacleBumpCooldown - dt);
        }
        if (cactusLossCooldown > 0) {
            cactusLossCooldown = Math.max(0, cactusLossCooldown - dt);
        }
        if (rollerBumpCooldown > 0) {
            rollerBumpCooldown = Math.max(0, rollerBumpCooldown - dt);
        }

        const keyDir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
        const discreteTouchDir = (touchInput.right ? 1 : 0) - (touchInput.left ? 1 : 0);
        const moveDir = keyDir !== 0
            ? keyDir
            : Math.abs(touchInput.moveX) > 0.001
                ? clamp(touchInput.moveX, -1, 1)
                : discreteTouchDir;

        if (moveDir !== 0) {
            player.facing = moveDir > 0 ? 1 : -1;
        }

        const waterSpeedFactor = player.inShallowWater ? SHALLOW_WATER_SPEED_FACTOR : 1;
        const maxSpeed = BASE_MOVE_SPEED * (difficulty?.speedMultiplier ?? 1) * waterSpeedFactor;
        const targetVx = moveDir * maxSpeed;

        const accelRate = player.onGround
            ? (moveDir !== 0 ? GROUND_ACCEL : GROUND_DECEL)
            : (moveDir !== 0 ? AIR_ACCEL : AIR_DECEL);

        player.vx = moveToward(player.vx, targetVx, accelRate * dt);

        // Handle variable jump height when releasing jump while ascending.
        const jumpHeld = isJumpHeld();
        if (prevJumpHeld && !jumpHeld && player.vy < JUMP_CUT_VY_THRESHOLD && !jumpCutApplied) {
            player.vy *= JUMP_CUT_MULTIPLIER;
            jumpCutApplied = true;
        }
        prevJumpHeld = jumpHeld;

        // Coyote time & buffered jump execution.
        if (jumpBufferTimer > 0 && coyoteTimer > 0) {
            applyJump();
        }

        // Axis-separated movement: Horizontal first.
        const prevX = player.x;
        const prevY = player.y;
        player.x += player.vx * dt;

        // Solid horizontal collision against ground/platform obstacles.
        for (let i = 0; i < obstacles.length; i += 1) {
            const o = obstacles[i];
            const verticallyOverlaps = player.y > o.y + 6 && player.y - PLAYER_HEIGHT < o.y + o.h;
            const fallingOntoTop = prevY <= o.y + 6;
            if (!verticallyOverlaps || fallingOntoTop) {
                continue;
            }

            const pLeft = player.x - PLAYER_HALF_W;
            const pRight = player.x + PLAYER_HALF_W;
            if (pRight > o.x && pLeft < o.x + o.w) {
                if (player.vx > 0 || prevX + PLAYER_HALF_W <= o.x + 12) {
                    player.x = o.x - PLAYER_HALF_W;
                    player.vx = 0;
                    triggerObstacleBump(o.kind, o.x, Math.min(player.y - 16, o.y + o.h * 0.5));
                } else if (player.vx < 0 || prevX - PLAYER_HALF_W >= o.x + o.w - 12) {
                    player.x = o.x + o.w + PLAYER_HALF_W;
                    player.vx = 0;
                    triggerObstacleBump(o.kind, o.x + o.w, Math.min(player.y - 16, o.y + o.h * 0.5));
                } else {
                    const pushLeft = pRight - o.x;
                    const pushRight = o.x + o.w - pLeft;
                    if (pushLeft <= pushRight) {
                        player.x = o.x - PLAYER_HALF_W;
                    } else {
                        player.x = o.x + o.w + PLAYER_HALF_W;
                    }
                    player.vx = 0;
                }
            }
        }

        // Clamp horizontal bounds inside the stage.
        const minPlayerX = PLAYER_HALF_W + 8;
        const maxPlayerX = Math.max(minPlayerX, stage.length - PLAYER_HALF_W - 8);
        if (player.x < minPlayerX) {
            player.x = minPlayerX;
            if (player.vx < 0) {
                player.vx = 0;
            }
        } else if (player.x > maxPlayerX) {
            player.x = maxPlayerX;
            if (player.vx > 0) {
                player.vx = 0;
            }
        }

        // Axis-separated movement: Vertical second.
        const wasOnGround = player.onGround;
        const prevVy = player.vy;
        player.vy = Math.min(MAX_FALL_SPEED, player.vy + GRAVITY * dt);
        player.y += player.vy * dt;

        let landingY = null;

        // Ground plane check.
        if (player.y >= GROUND_Y) {
            landingY = GROUND_Y;
        }

        // One-way top-landing platforms.
        if (player.vy >= 0) {
            for (let i = 0; i < platforms.length; i += 1) {
                const p = platforms[i];
                const horizOverlap = (
                    player.x + PLAYER_HALF_W - PLATFORM_SIDE_FORGIVENESS > p.x
                    && player.x - PLAYER_HALF_W + PLATFORM_SIDE_FORGIVENESS < p.x + p.w
                );
                if (
                    horizOverlap
                    && prevY <= p.y + PLATFORM_LAND_TOLERANCE
                    && player.y >= p.y
                ) {
                    if (landingY === null || p.y < landingY) {
                        landingY = p.y;
                    }
                }
            }

            // Camel can stand safely on top of low obstacles — except prickly cacti give a gentle hop!
            for (let i = 0; i < obstacles.length; i += 1) {
                const o = obstacles[i];
                const horizOverlap = (
                    player.x + PLAYER_HALF_W - PLATFORM_SIDE_FORGIVENESS > o.x
                    && player.x - PLAYER_HALF_W + PLATFORM_SIDE_FORGIVENESS < o.x + o.w
                );
                if (
                    horizOverlap
                    && prevY <= o.y + PLATFORM_LAND_TOLERANCE
                    && player.y >= o.y
                ) {
                    if (o.kind === 'cactus') {
                        player.y = o.y;
                        player.vy = -310;
                        player.vx = player.x < o.x + o.w * 0.5 ? -130 : 130;
                        player.onGround = false;
                        landingY = null;
                        handleCactusTouch(player.x, o.y);
                        break;
                    }
                    if (landingY === null || o.y < landingY) {
                        landingY = o.y;
                    }
                }
            }
        }

        if (landingY !== null) {
            player.y = landingY;
            player.vy = 0;
            player.onGround = true;
            coyoteTimer = COYOTE_TIME;
            jumpCutApplied = false;
        } else {
            player.onGround = false;
        }

        // Update shallow water interaction based on final landing position.
        checkShallowWater(dt);

        if (landingY !== null && !wasOnGround) {
            player.jumpSquash = clamp(prevVy / 2200, 0.12, 0.3);
            if (prevVy > 130) {
                audio?.playLand?.();
                if (player.y >= GROUND_Y - 2 && player.inShallowWater) {
                    spawnWaterDroplets(player.x, GROUND_Y, 4);
                } else {
                    spawnDustBurst(player.x, player.y, 4, '#E9D3AA');
                }
            }
        }

        // Relax squash & stretch smoothly back to 0.
        player.jumpSquash = moveToward(player.jumpSquash, 0, dt * 2.4);

        // Gentle walk cycle and periodic hoof step sounds.
        if (player.onGround && Math.abs(player.vx) > 22) {
            const speedRatio = Math.abs(player.vx) / Math.max(1, BASE_MOVE_SPEED);
            player.walkCycle += dt * speedRatio * 9.5;
            stepSoundTimer -= dt * Math.max(0.65, speedRatio);
            if (stepSoundTimer <= 0) {
                stepSoundTimer = STEP_SOUND_INTERVAL;
                audio?.playStep?.();
            }
        } else {
            stepSoundTimer = Math.min(stepSoundTimer, 0.08);
        }

        // Check zero-damage rollers and collectibles.
        checkRollerCollisions();
        checkCollectibles();

        // Smooth camera follow clamped cleanly inside stage bounds.
        const targetCam = getTargetCameraX(player.x);
        cameraX = lerp(cameraX, targetCam, 1 - Math.exp(-CAMERA_LERP_RATE * dt));

        // Finish line trigger.
        if (player.x >= finishX) {
            beginArrival();
        }
    }

    function step(rawDt) {
        if (destroyed || paused) {
            return;
        }
        const dt = Number.isFinite(rawDt) ? clamp(rawDt, 0, MAX_DT) : 0;
        if (dt <= 0) {
            return;
        }

        time += dt;
        updateAmbientLife(dt);
        updateParticles(dt);
        updateRollers(dt);

        if (phase === 'playing') {
            updatePlaying(dt);
        } else if (phase === 'arriving') {
            updateArrival(dt);
        }

        emitAccumulator += dt;
        if (emitAccumulator >= STATE_EMIT_INTERVAL) {
            emitAccumulator = 0;
            emitState();
        }
    }

    function loop(now) {
        if (!running || destroyed) {
            return;
        }

        if (paused) {
            lastFrameTime = null;
        } else if (lastFrameTime === null) {
            lastFrameTime = now;
        } else {
            const dt = clamp((now - lastFrameTime) / 1000, 0, MAX_DT);
            lastFrameTime = now;
            step(dt);
        }

        rafId = window.requestAnimationFrame(loop);
    }

    function handleKeyDown(event) {
        if (destroyed || isEditableTarget(event.target)) {
            return;
        }

        const { code } = event;
        const isNavKey = PREVENT_DEFAULT_CODES.has(code);
        if (isNavKey && !paused && phase === 'playing') {
            event.preventDefault();
        }

        if (code === 'ArrowLeft' || code === 'KeyA') {
            keys.left = true;
        } else if (code === 'ArrowRight' || code === 'KeyD') {
            keys.right = true;
        } else if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
            if (!event.repeat && !keys.jump) {
                triggerJumpBuffer();
            }
            keys.jump = true;
        }
    }

    function handleKeyUp(event) {
        if (destroyed) {
            return;
        }

        const { code } = event;
        if (code === 'ArrowLeft' || code === 'KeyA') {
            keys.left = false;
        } else if (code === 'ArrowRight' || code === 'KeyD') {
            keys.right = false;
        } else if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
            keys.jump = false;
        }
    }

    function handleWindowBlur() {
        keys.left = false;
        keys.right = false;
        keys.jump = false;
    }

    function attachListeners() {
        if (typeof window === 'undefined') {
            return;
        }
        window.addEventListener('keydown', handleKeyDown, { passive: false });
        window.addEventListener('keyup', handleKeyUp);
        window.addEventListener('blur', handleWindowBlur);
    }

    function detachListeners() {
        if (typeof window === 'undefined') {
            return;
        }
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
        window.removeEventListener('blur', handleWindowBlur);
    }

    function loadStage(nextStage, nextDifficulty) {
        stage = resolveStage(nextStage);
        scenery = getSceneryById(stage.sceneryId ?? 1);
        difficulty = nextDifficulty !== undefined
            ? resolveDifficulty(nextDifficulty)
            : (difficulty || resolveDifficulty('normal'));

        finishX = Math.max(PLAYER_START_X + 200, stage.length - FINISH_OFFSET_FROM_END);
        phase = 'playing';
        paused = false;
        time = 0;
        lastFrameTime = null;

        arrivalTimer = 0;
        arrivalProgress = 0;
        arrivalStartX = PLAYER_START_X;
        arrivalStartY = GROUND_Y;
        arrivalTargetX = finishX + 75;
        arrivalSparkleTimer = 0;
        stageCompleteFired = false;

        coyoteTimer = COYOTE_TIME;
        jumpBufferTimer = 0;
        jumpCutApplied = false;
        prevJumpHeld = isJumpHeld();
        obstacleBumpCooldown = 0;
        cactusLossCooldown = 0;
        rollerBumpCooldown = 0;
        stepSoundTimer = 0.1;
        waterDripTimer = 0;
        sparkleCombo = 0;
        lastSparkleTime = -10;
        emitAccumulator = 0;

        player = {
            x: PLAYER_START_X,
            y: GROUND_Y,
            vx: 0,
            vy: 0,
            facing: 1,
            onGround: true,
            walkCycle: 0,
            jumpSquash: 0,
            bumpTimer: 0,
            jumpHintTimer: 0,
            starLossTimer: 0,
            inShallowWater: false,
        };

        cameraX = getTargetCameraX(player.x);

        platforms = (stage.platforms || []).map((p) => ({ ...p }));
        obstacles = (stage.obstacles || []).map((o) => ({ ...o }));
        hazards = (stage.hazards || []).map((h) => ({ ...h }));
        rollers = (stage.rollers || []).map((r) => {
            const radius = r.radius || 20;
            const startX = typeof r.startX === 'number' ? r.startX : r.minX;
            return {
                ...r,
                radius,
                x: startX,
                y: GROUND_Y - radius,
                dir: 1,
                rotation: 0,
            };
        });
        sparkles = (stage.sparkles || []).map((s) => ({
            ...s,
            collected: false,
        }));
        gifts = (stage.gifts || []).map((g) => ({
            ...g,
            collected: false,
        }));

        giftsFound = { gold: false, frankincense: false, myrrh: false };
        giftsCollected = 0;
        sparklesCollected = 0;
        totalSparkles = sparkles.length;
        particles = [];
        ambientLife = createAmbientLife(scenery?.id ?? 1);

        emitState();
    }

    function setDifficulty(nextDifficulty) {
        difficulty = resolveDifficulty(nextDifficulty);
        emitState();
    }

    function setPaused(nextPaused) {
        const value = Boolean(nextPaused);
        if (paused === value) {
            return;
        }
        paused = value;
        lastFrameTime = null;
        emitState();
    }

    function isPaused() {
        return paused;
    }

    function setTouchInput(input = {}) {
        if (typeof input.left === 'boolean') {
            touchInput.left = input.left;
        }
        if (typeof input.right === 'boolean') {
            touchInput.right = input.right;
        }
        if (typeof input.moveX === 'number' && Number.isFinite(input.moveX)) {
            touchInput.moveX = Math.abs(input.moveX) < 0.001 ? 0 : clamp(input.moveX, -1, 1);
        }
        if (typeof input.jump === 'boolean') {
            const wasHeld = touchInput.jump;
            touchInput.jump = input.jump;
            if (!wasHeld && input.jump) {
                triggerJumpBuffer();
            }
        }
    }

    function start() {
        if (destroyed || running) {
            return;
        }
        running = true;
        lastFrameTime = null;
        if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
            rafId = window.requestAnimationFrame(loop);
        }
    }

    function stop() {
        running = false;
        lastFrameTime = null;
        if (rafId !== null && typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
            window.cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    function destroy() {
        if (destroyed) {
            return;
        }
        stop();
        detachListeners();
        destroyed = true;
    }

    function getSnapshot() {
        return {
            time,
            paused,
            phase,
            progress: getProgress(),
            cameraX,
            stage,
            scenery,
            difficulty,
            finishX,
            player: {
                x: player.x,
                y: player.y,
                vx: player.vx,
                vy: player.vy,
                facing: player.facing,
                onGround: player.onGround,
                walkCycle: player.walkCycle,
                jumpSquash: player.jumpSquash,
                bumpTimer: player.bumpTimer,
                jumpHintTimer: player.jumpHintTimer,
                starLossTimer: player.starLossTimer,
                inShallowWater: player.inShallowWater,
            },
            platforms,
            obstacles,
            hazards,
            rollers,
            sparkles,
            gifts,
            giftsFound: { ...giftsFound },
            giftsCollected,
            sparklesCollected,
            totalSparkles,
            particles,
            ambientLife,
            arrivalProgress,
        };
    }

    // Initialize stage before enabling callbacks to prevent caller TDZ errors.
    loadStage(initialStage, initialDifficulty);
    attachListeners();
    initialized = true;

    return {
        start,
        stop,
        step,
        destroy,
        loadStage,
        setDifficulty,
        setPaused,
        isPaused,
        setTouchInput,
        getSnapshot,
    };
}
