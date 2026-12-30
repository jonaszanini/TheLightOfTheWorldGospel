/**
 * Storybook 2D Canvas Renderer for "The Good Shepherd's Path".
 *
 * Soft watercolor-gouache illustration style with warm espresso ink outlines
 * (#2B1D14), deterministic meadow details, Y-sorted 2.5D entities, twilight
 * lantern lighting, and an off-screen directional hint medallion.
 *
 * Zero external dependencies and zero external network requests.
 */

const INK = '#2B1D14';
const INK_SOFT = 'rgba(43, 29, 20, 0.22)';
const WOOL = '#FAF5EA';
const WOOL_SHADE = '#EAE0CC';
const WOOL_BRIGHT = '#FFFDF7';
const SHEEP_DARK = '#4A3525';
const SHEEP_MID = '#664B37';
const SHEEP_PINK = '#E8A89A';
const GOLD = '#E09F3E';
const GOLD_LIGHT = '#FFF3D1';
const GOLD_DEEP = '#C68324';
const WOOD_LIGHT = '#B88456';
const WOOD_MID = '#9A683E';
const WOOD_DARK = '#764C2B';
const CROOK_WOOD = '#8C5832';
const OLIVE = '#6B8058';
const OLIVE_LIGHT = '#8AA678';
const BROOK_BLUE = '#5D8AA8';
const BROOK_LIGHT = '#90B8D4';
const DUSK_BLUE = '#355570';
const DUSK_DEEP = '#243B4F';

const DEFAULT_PALETTE = {
  grassBase: '#8AA678',
  grassAlt: '#7D996B',
  grassDeep: '#6B8058',
  path: '#E5D3B3',
  pathBorder: '#CBB48E',
  water: BROOK_BLUE,
  waterHighlight: BROOK_LIGHT,
  twilightTint: null,
};

/**
 * Deterministic hash returning a float in [0, 1).
 */
function hash01(seed) {
  let x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Simple deterministic PRNG (Mulberry32).
 */
function createRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Closest distance from point (px, py) to segment (ax, ay)-(bx, by).
 */
function pointToSegmentDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 0.0001) {
    return Math.hypot(px - ax, py - ay);
  }
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function minDistanceToPolylines(px, py, polylines) {
  if (!polylines || polylines.length === 0) {
    return Infinity;
  }
  let best = Infinity;
  for (let i = 0; i < polylines.length; i += 1) {
    const line = polylines[i];
    const pts = line && line.points;
    if (!pts || pts.length < 2) {
      continue;
    }
    const halfW = (line.width || 0) * 0.5;
    for (let j = 0; j < pts.length - 1; j += 1) {
      const d = pointToSegmentDist(px, py, pts[j].x, pts[j].y, pts[j + 1].x, pts[j + 1].y) - halfW;
      if (d < best) {
        best = d;
      }
    }
  }
  return best;
}

function isInsideExpandedRect(px, py, rect, pad = 0) {
  return (
    px >= rect.x - pad &&
    px <= rect.x + rect.width + pad &&
    py >= rect.y - pad &&
    py <= rect.y + rect.height + pad
  );
}

function isPointOnBridge(px, py, bridges, pad = 0) {
  if (!bridges) {
    return false;
  }
  for (let i = 0; i < bridges.length; i += 1) {
    if (isInsideExpandedRect(px, py, bridges[i], pad)) {
      return true;
    }
  }
  return false;
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function tracePolyline(ctx, points) {
  if (!points || points.length < 2) {
    return false;
  }
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  if (points.length === 2) {
    ctx.lineTo(points[1].x, points[1].y);
    return true;
  }
  for (let i = 1; i < points.length - 1; i += 1) {
    const mx = (points[i].x + points[i + 1].x) * 0.5;
    const my = (points[i].y + points[i + 1].y) * 0.5;
    ctx.quadraticCurveTo(points[i].x, points[i].y, mx, my);
  }
  const last = points[points.length - 1];
  ctx.lineTo(last.x, last.y);
  return true;
}

function strokeHeartPath(ctx, size) {
  const s = size;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.48);
  ctx.bezierCurveTo(-s * 0.95, -s * 0.05, -s * 0.85, -s * 0.92, 0, -s * 0.34);
  ctx.bezierCurveTo(s * 0.85, -s * 0.92, s * 0.95, -s * 0.05, 0, s * 0.48);
  ctx.closePath();
}

function strokeFourPointStar(ctx, outerR, innerR) {
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const angle = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.closePath();
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function getPalette(level) {
  return {
    ...DEFAULT_PALETTE,
    ...(level && level.palette ? level.palette : {}),
  };
}

/**
 * Generates deterministic non-flickering meadow scenery details for a level.
 */
function buildWorldDecor(level) {
  const worldW = (level.world && level.world.width) || 1600;
  const worldH = (level.world && level.world.height) || 1100;
  const theme = level.theme || 'meadow';
  const seedBase = ((level.id || 1) * 9973) ^ (worldW * 13) ^ (worldH * 7);
  const rng = createRng(seedBase);

  const grassPatches = [];
  const patchCount = 46;
  for (let i = 0; i < patchCount; i += 1) {
    grassPatches.push({
      x: rng() * worldW,
      y: rng() * worldH,
      rx: 65 + rng() * 145,
      ry: 36 + rng() * 88,
      rot: (rng() - 0.5) * 0.45,
      alt: rng() > 0.42,
      alpha: 0.16 + rng() * 0.2,
    });
  }

  const grainDots = [];
  const grainCount = 260;
  for (let i = 0; i < grainCount; i += 1) {
    grainDots.push({
      x: rng() * worldW,
      y: rng() * worldH,
      r: 0.9 + rng() * 1.8,
      light: rng() > 0.48,
      alpha: 0.055 + rng() * 0.06,
    });
  }

  const pebbles = [];
  const paths = level.paths || [];
  for (let p = 0; p < paths.length; p += 1) {
    const path = paths[p];
    const pts = path.points || [];
    const halfW = (path.width || 70) * 0.5;
    for (let j = 0; j < pts.length - 1; j += 1) {
      const ax = pts[j].x;
      const ay = pts[j].y;
      const bx = pts[j + 1].x;
      const by = pts[j + 1].y;
      const segLen = Math.hypot(bx - ax, by - ay);
      const count = Math.floor(segLen / 54);
      const nx = segLen > 0.01 ? -(by - ay) / segLen : 0;
      const ny = segLen > 0.01 ? (bx - ax) / segLen : 1;
      for (let k = 0; k < count; k += 1) {
        const t = (k + 0.2 + rng() * 0.6) / Math.max(1, count);
        const offset = (rng() - 0.5) * halfW * 1.35;
        const px = ax + (bx - ax) * t + nx * offset;
        const py = ay + (by - ay) * t + ny * offset;
        if (isPointOnBridge(px, py, level.bridges, 6)) {
          continue;
        }
        pebbles.push({
          x: px,
          y: py,
          rx: 3 + rng() * 4.5,
          ry: 2 + rng() * 2.8,
          rot: rng() * Math.PI,
          tone: rng() > 0.5 ? '#D4C19D' : '#F6ECDA',
          alpha: 0.48 + rng() * 0.25,
        });
      }
    }
  }

  const streamRipples = [];
  const streamReeds = [];
  const bankPebbles = [];
  const streams = level.streams || [];
  for (let s = 0; s < streams.length; s += 1) {
    const stream = streams[s];
    const pts = stream.points || [];
    const halfW = (stream.width || 90) * 0.5;
    for (let j = 0; j < pts.length - 1; j += 1) {
      const ax = pts[j].x;
      const ay = pts[j].y;
      const bx = pts[j + 1].x;
      const by = pts[j + 1].y;
      const segLen = Math.hypot(bx - ax, by - ay);
      if (segLen < 1) {
        continue;
      }
      const angle = Math.atan2(by - ay, bx - ax);
      const nx = -(by - ay) / segLen;
      const ny = (bx - ax) / segLen;

      const rippleCount = Math.max(1, Math.floor(segLen / 58));
      for (let k = 0; k < rippleCount; k += 1) {
        streamRipples.push({
          ax,
          ay,
          bx,
          by,
          segLen,
          angle,
          nx,
          ny,
          baseT: (k + rng() * 0.7) / rippleCount,
          speed: 0.14 + rng() * 0.08,
          lateral: (rng() - 0.5) * halfW * 1.15,
          len: 14 + rng() * 18,
          phase: rng() * Math.PI * 2,
        });
      }

      const edgeCount = Math.max(1, Math.floor(segLen / 95));
      for (let k = 0; k < edgeCount; k += 1) {
        const side = rng() > 0.5 ? 1 : -1;
        const t = (k + 0.25 + rng() * 0.5) / edgeCount;
        const ex = ax + (bx - ax) * t + nx * side * (halfW + 10 + rng() * 10);
        const ey = ay + (by - ay) * t + ny * side * (halfW + 10 + rng() * 10);
        if (isPointOnBridge(ex, ey, level.bridges, 18)) {
          continue;
        }
        if (rng() > 0.42) {
          streamReeds.push({
            x: ex,
            y: ey,
            height: 11 + rng() * 9,
            blades: 2 + Math.floor(rng() * 2),
            phase: rng() * Math.PI * 2,
            hasCatTail: rng() > 0.65 && theme !== 'starlit',
          });
        } else {
          bankPebbles.push({
            x: ex,
            y: ey,
            rx: 4.5 + rng() * 5,
            ry: 3 + rng() * 3,
            rot: rng() * Math.PI,
            color: rng() > 0.5 ? '#A79E90' : '#C2B7A3',
          });
        }
      }
    }
  }

  const flowerColors =
    theme === 'starlit'
      ? ['#FFF6DA', '#E9C97B', '#D5CAE8', '#B8D4E8']
      : theme === 'brook'
        ? ['#FFFDF5', '#F3CE68', '#C3DCF0', '#E8B7BE']
        : ['#FFFDF5', '#F5CB5C', '#F2C1B6', '#C9DCF0'];

  const grassTufts = [];
  const wildflowers = [];
  const sheepfold = level.sheepfold;
  const obstacles = level.obstacles || [];
  const tuftAttempts = 180;

  for (let i = 0; i < tuftAttempts; i += 1) {
    const x = 36 + rng() * (worldW - 72);
    const y = 36 + rng() * (worldH - 72);

    if (sheepfold && isInsideExpandedRect(x, y, sheepfold, 22)) {
      continue;
    }
    if (minDistanceToPolylines(x, y, streams) < 22) {
      continue;
    }
    if (isPointOnBridge(x, y, level.bridges, 14)) {
      continue;
    }
    if (minDistanceToPolylines(x, y, paths) < 10) {
      continue;
    }
    let blockedByObstacle = false;
    for (let o = 0; o < obstacles.length; o += 1) {
      const obs = obstacles[o];
      if (Math.hypot(x - obs.x, y - obs.y) < (obs.radius || 22) + 18) {
        blockedByObstacle = true;
        break;
      }
    }
    if (blockedByObstacle) {
      continue;
    }

    if (rng() < 0.34) {
      const count = 1 + Math.floor(rng() * 3);
      const blooms = [];
      for (let b = 0; b < count; b += 1) {
        blooms.push({
          ox: (rng() - 0.5) * 18,
          oy: (rng() - 0.5) * 12,
          r: 2.6 + rng() * 1.9,
          color: flowerColors[Math.floor(rng() * flowerColors.length)],
          petals: rng() > 0.35 ? 5 : 4,
          phase: rng() * Math.PI * 2,
        });
      }
      wildflowers.push({ x, y, blooms, phase: rng() * Math.PI * 2 });
    } else {
      grassTufts.push({
        x,
        y,
        scale: 0.75 + rng() * 0.6,
        phase: rng() * Math.PI * 2,
        blades: rng() > 0.45 ? 3 : 2,
      });
    }
  }

  const strawWisps = [];
  if (sheepfold) {
    const strawCount = 34;
    for (let i = 0; i < strawCount; i += 1) {
      strawWisps.push({
        x: sheepfold.x + 22 + rng() * Math.max(10, sheepfold.width - 44),
        y: sheepfold.y + 22 + rng() * Math.max(10, sheepfold.height - 44),
        len: 8 + rng() * 12,
        angle: (rng() - 0.5) * 1.8,
        light: rng() > 0.45,
      });
    }
  }

  const zoneFlowers = [];
  const zones = level.terrainZones || [];
  for (let z = 0; z < zones.length; z += 1) {
    const zone = zones[z];
    if (zone.type !== 'flowers') {
      continue;
    }
    const items = [];
    const rx = zone.rx || 70;
    const ry = zone.ry || 50;
    const count = 11;
    for (let k = 0; k < count; k += 1) {
      const a = rng() * Math.PI * 2;
      const dist = Math.sqrt(rng()) * 0.85;
      items.push({
        ox: Math.cos(a) * rx * dist,
        oy: Math.sin(a) * ry * dist,
        r: 3 + rng() * 2,
        color: flowerColors[Math.floor(rng() * flowerColors.length)],
        phase: rng() * Math.PI * 2,
      });
    }
    zoneFlowers.push({ index: z, items });
  }

  const stars = [];
  for (let i = 0; i < 34; i += 1) {
    const edgeCluster = rng() > 0.35;
    const sx = edgeCluster ? (rng() > 0.5 ? rng() * 0.32 : 0.68 + rng() * 0.32) : rng();
    const sy = rng() * 0.19;
    stars.push({
      nx: sx,
      ny: sy,
      size: 1.4 + rng() * 2.5,
      phase: rng() * Math.PI * 2,
      twinkleSpeed: 1.2 + rng() * 1.6,
    });
  }

  return {
    grassPatches,
    grainDots,
    pebbles,
    streamRipples,
    streamReeds,
    bankPebbles,
    grassTufts,
    wildflowers,
    strawWisps,
    zoneFlowers,
    stars,
  };
}

/**
 * Draws a charming storybook lamb/sheep facing right (+1) or left (-1).
 * Exported standalone so custom sprites can swap in later without touching engine logic.
 */
export function drawSheep(ctx, sheep, time = 0) {
  const x = sheep.x || 0;
  const y = sheep.y || 0;
  const facing = sheep.facing < 0 ? -1 : 1;
  const state = sheep.state || 'lost';
  const hopPhase = sheep.hopPhase || 0;
  const earWagPhase = sheep.earWagPhase || 0;
  const nibblePhase = sheep.nibblePhase || 0;
  const blinkTimer = sheep.blinkTimer || 0;
  const happyTimer = sheep.happyTimer || 0;

  const LINE = '#4A3525';
  const LINE_SOFT = 'rgba(74, 53, 37, 0.28)';

  let bounceY = 0;
  let legSwing = 0;
  let headDip = 0;

  if (state === 'following') {
    const hop = Math.abs(Math.sin(hopPhase));
    bounceY = -hop * 5.8;
    legSwing = Math.sin(hopPhase) * 0.45;
  } else if (state === 'safe') {
    if (happyTimer > 0) {
      bounceY = -Math.abs(Math.sin(time * 9 + hopPhase)) * 7;
      legSwing = Math.sin(time * 9 + hopPhase) * 0.3;
    } else {
      bounceY = -Math.abs(Math.sin(time * 1.8 + hopPhase)) * 1.2;
      headDip = Math.max(0, Math.sin(nibblePhase)) * 4.5;
    }
  } else {
    headDip = Math.max(0, Math.sin(nibblePhase)) * 5.2;
    bounceY = Math.sin(time * 1.6 + earWagPhase) * 0.5;
  }

  ctx.save();
  ctx.translate(x, y);

  // Soft golden halo underneath following sheep
  if (state === 'following') {
    const haloPulse = 0.24 + 0.08 * Math.sin(time * 4.2 + hopPhase);
    const halo = ctx.createRadialGradient(0, 2, 4, 0, 2, 34);
    halo.addColorStop(0, `rgba(255, 243, 209, ${haloPulse + 0.24})`);
    halo.addColorStop(0.55, `rgba(224, 159, 62, ${haloPulse})`);
    halo.addColorStop(1, 'rgba(224, 159, 62, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.ellipse(0, 2, 34, 17, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (state === 'safe' && happyTimer > 0) {
    const halo = ctx.createRadialGradient(0, 2, 4, 0, 2, 32);
    halo.addColorStop(0, 'rgba(255, 243, 209, 0.52)');
    halo.addColorStop(1, 'rgba(224, 159, 62, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.ellipse(0, 2, 32, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ground contact shadow
  const shadowScale = clamp(1 + bounceY * 0.032, 0.72, 1.05);
  ctx.fillStyle = 'rgba(74, 53, 37, 0.2)';
  ctx.beginPath();
  ctx.ellipse(0, 5, 19 * shadowScale, 6.6 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mirror cleanly by facing direction
  ctx.scale(facing, 1);
  ctx.translate(0, bounceY);

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Tapered soft little legs with gentle espresso outlines
  const legDefs = [
    { lx: -9, ly: -5, swing: -legSwing, far: true },
    { lx: -3.5, ly: -4.2, swing: legSwing * 0.7, far: false },
    { lx: 4.5, ly: -5, swing: legSwing, far: true },
    { lx: 9.5, ly: -4.2, swing: -legSwing * 0.75, far: false },
  ];
  for (let i = 0; i < legDefs.length; i += 1) {
    const l = legDefs[i];
    ctx.save();
    ctx.translate(l.lx, l.ly);
    ctx.rotate(l.swing);
    ctx.fillStyle = l.far ? '#7D5C43' : '#967256';
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-2.4, 0);
    ctx.quadraticCurveTo(-2.6, 6, -1.9, 10.2);
    ctx.quadraticCurveTo(0, 11.4, 1.9, 10.2);
    ctx.quadraticCurveTo(2.6, 6, 2.4, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cute tiny dark hoof tip
    ctx.fillStyle = '#523A28';
    ctx.beginPath();
    ctx.ellipse(0.3, 9.8, 2.2, 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Fluffy wool tail puff
  ctx.fillStyle = WOOL_SHADE;
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1.65;
  ctx.beginPath();
  ctx.arc(-18.5, -14, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Fluffy wool cloud body with soft cream gradient (#FAF5EA -> #EAE0CC)
  const woolGrad = ctx.createLinearGradient(0, -26, 0, -4);
  woolGrad.addColorStop(0, WOOL_BRIGHT);
  woolGrad.addColorStop(0.55, WOOL);
  woolGrad.addColorStop(1, WOOL_SHADE);

  ctx.fillStyle = woolGrad;
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1.75;
  ctx.beginPath();
  ctx.moveTo(-14, -6.5);
  ctx.arc(-11, -13, 8.1, Math.PI * 0.65, Math.PI * 1.48);
  ctx.arc(-4, -20.5, 8.5, Math.PI * 0.92, Math.PI * 1.85);
  ctx.arc(5.5, -20, 8.3, Math.PI * 1.15, Math.PI * 2.02);
  ctx.arc(12, -13.5, 7.5, Math.PI * 1.45, Math.PI * 0.32);
  ctx.arc(6.5, -7.5, 7.1, Math.PI * 1.9, Math.PI * 0.85);
  ctx.arc(-3.5, -6.5, 7.3, Math.PI * 0.05, Math.PI * 0.95);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Soft warm shade curve on lower wool belly
  ctx.fillStyle = 'rgba(222, 208, 184, 0.65)';
  ctx.beginPath();
  ctx.ellipse(-1, -8.8, 13, 4.0, 0, 0.08, Math.PI - 0.08);
  ctx.fill();

  // Sunlit wool highlight curls on top
  ctx.fillStyle = 'rgba(255, 253, 247, 0.88)';
  ctx.beginPath();
  ctx.arc(-3, -21, 4.5, 0, Math.PI * 2);
  ctx.arc(5, -20.5, 4.1, 0, Math.PI * 2);
  ctx.fill();

  // Delicate storybook wool curl scallops
  ctx.strokeStyle = LINE_SOFT;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.arc(-6.5, -14.2, 3.8, 0.3, Math.PI * 0.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(2.5, -13.4, 4.0, 0.2, Math.PI * 0.95);
  ctx.stroke();

  // Head assembly (gently dips when nibbling)
  ctx.save();
  ctx.translate(12, -16 + headDip * 0.65);
  ctx.rotate(headDip * 0.085);

  // Back ear (subtle depth)
  ctx.save();
  ctx.translate(2, -4);
  ctx.rotate(-0.4 + Math.sin(earWagPhase + 0.8) * 0.14);
  ctx.fillStyle = '#7A5B44';
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(2, -4, 3.3, 5.8, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Soft warm lamb face gradient (matching cozy cover art lambs)
  const faceGrad = ctx.createRadialGradient(3, -3, 1.5, 4.5, 0, 10.5);
  faceGrad.addColorStop(0, '#8A674C');
  faceGrad.addColorStop(1, '#5D4330');

  ctx.fillStyle = faceGrad;
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1.75;
  ctx.beginPath();
  ctx.ellipse(4.5, 0.2, 9.4, 7.6, 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Fluffy wool crown tuft on top of head
  ctx.fillStyle = WOOL_BRIGHT;
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(1.0, -7.2, 4.4, 0, Math.PI * 2);
  ctx.arc(5.4, -6.5, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = WOOL;
  ctx.beginPath();
  ctx.ellipse(3.3, -6.2, 4.2, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cute floppy wagging front ear
  ctx.save();
  ctx.translate(-2.2, -2.6);
  ctx.rotate(-0.35 + Math.sin(earWagPhase) * 0.22);
  ctx.fillStyle = '#6B4E38';
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(-4.2, 1.5, 5.5, 3.0, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = SHEEP_PINK;
  ctx.globalAlpha = 0.48;
  ctx.beginPath();
  ctx.ellipse(-4.2, 1.6, 3.1, 1.4, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.restore();

  // Expressive eye with white shine dot (or gentle blink)
  const isBlinking = blinkTimer > 0 && blinkTimer < 0.18;
  if (isBlinking) {
    ctx.strokeStyle = WOOL_BRIGHT;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(6.6, -1.0, 2.2, 0.15, Math.PI - 0.15);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#2B1B12';
    ctx.beginPath();
    ctx.arc(6.8, -1.1, 2.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFDF7';
    ctx.beginPath();
    ctx.arc(7.45, -1.85, 0.85, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rosy cheek
  ctx.fillStyle = SHEEP_PINK;
  ctx.globalAlpha = 0.52;
  ctx.beginPath();
  ctx.ellipse(5.8, 2.2, 2.4, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Soft pink nose & gentle smile
  ctx.fillStyle = '#EFA9A0';
  ctx.beginPath();
  ctx.ellipse(12.0, 1.2, 1.9, 1.35, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = WOOL_SHADE;
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.arc(10.6, 2.6, 1.9, 0.2, Math.PI * 0.85);
  ctx.stroke();

  // Golden collar on Level 20's special golden-collared lost lamb!
  if (sheep.isGoldenLamb) {
    ctx.strokeStyle = '#FFD166';
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.arc(-1, 6, 6.2, 0.3, Math.PI - 0.35);
    ctx.stroke();
    ctx.fillStyle = '#E09F3E';
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(1.5, 11.2, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore(); // head
  ctx.restore(); // sheep

  // World-space unflipped status cues above sheep (calmed halo, shy ♪, startled !)
  if (sheep.isGoldenLamb) {
    ctx.save();
    const gPulse = 0.22 + 0.12 * Math.sin(time * 3.8);
    ctx.fillStyle = `rgba(255, 209, 102, ${gPulse})`;
    ctx.beginPath();
    ctx.ellipse(x, y - 4, 29, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (sheep.calmedTimer > 0 && sheep.state === 'lost') {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 224, 138, 0.85)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(x, y - 2, 26 + 2 * Math.sin(time * 4.5), 16, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (sheep.startledTimer > 0) {
    ctx.save();
    ctx.translate(x, y - 42 - Math.abs(Math.sin(time * 9)) * 4);
    ctx.fillStyle = '#FFF3D1';
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#B84A32';
    ctx.font = '800 13px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', 0, 0.5);
    ctx.restore();
  } else if (
    (sheep.behavior === 'shy' && sheep.state === 'lost' && sheep.calmedTimer <= 0) ||
    sheep.needsFlute
  ) {
    ctx.save();
    const bob = Math.sin(time * 4.2 + (sheep.earWagPhase || 0)) * 3;
    ctx.translate(x + 12, y - 38 + bob);
    ctx.fillStyle = '#FFF3D1';
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = LINE;
    ctx.font = '800 11px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('♪', 0, 0.5);
    ctx.restore();
  }
}

/**
 * Draws the warm storybook young Good Shepherd boy matching cover.jpg,
 * facing right (+1) or left (-1). Exported standalone for easy sprite swap.
 */
export function drawShepherd(ctx, shepherd, time = 0) {
  const x = shepherd.x || 0;
  const y = shepherd.y || 0;
  const facing = shepherd.facing < 0 ? -1 : 1;
  const isWalking = Boolean(shepherd.isWalking);
  const walkPhase = shepherd.walkPhase || 0;
  const fluteTimer = shepherd.fluteTimer || 0;
  const isPlayingFlute = fluteTimer > 0;

  // Cover-art storybook palette
  const LINE = '#4A3525';
  const LINE_SOFT = 'rgba(74, 53, 37, 0.36)';
  const HAIR_DARK = '#5C3A21';
  const HAIR_HIGHLIGHT = '#7A5033';
  const SKIN_LIGHT = '#F6CBA5';
  const SKIN_MID = '#F3C299';
  const SKIN_SHADE = '#DFAA80';
  const TUNIC_TOP = '#FAF3E3';
  const TUNIC_MID = '#F5ECD8';
  const TUNIC_SHADE = '#E3D4B8';
  const CLOAK_TOP = '#6C8FA9';
  const CLOAK_MID = '#5A7D9A';
  const CLOAK_DEEP = '#426078';
  const ROPE = '#8C6239';
  const ROPE_LIGHT = '#AC7E52';
  const SANDAL = '#7C502B';

  const stride = isWalking ? Math.sin(walkPhase) : 0;
  const stepLiftA = isWalking ? Math.max(0, Math.sin(walkPhase)) * 2.8 : 0;
  const stepLiftB = isWalking ? Math.max(0, -Math.sin(walkPhase)) * 2.8 : 0;
  const bobY = isWalking ? -Math.abs(Math.sin(walkPhase)) * 3.4 : Math.sin(time * 2.0) * 0.85;
  const lean = isPlayingFlute ? 0.06 : isWalking ? stride * 0.032 : 0;
  const cloakSway = isWalking ? -stride * 3.2 - 1.6 : Math.sin(time * 1.5) * 1.1;

  ctx.save();
  ctx.translate(x, y);

  // Soft warm presence glow underfoot
  const aura = ctx.createRadialGradient(0, 2, 4, 0, 2, 32);
  aura.addColorStop(0, 'rgba(255, 243, 209, 0.28)');
  aura.addColorStop(1, 'rgba(255, 243, 209, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.ellipse(0, 2, 32, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Contact shadow
  ctx.fillStyle = 'rgba(74, 53, 37, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 17, 6.2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(facing, 1);
  ctx.translate(0, bobY);
  ctx.rotate(lean);

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Alternating little warm-brown leather sandals & ankles
  function drawSandalFoot(fx, fy, shade) {
    ctx.save();
    ctx.translate(fx, fy);
    // Warm ankle peek
    ctx.fillStyle = SKIN_SHADE;
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-2.4, -5);
    ctx.lineTo(2.4, -5);
    ctx.lineTo(2.8, -0.5);
    ctx.lineTo(-2.8, -0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sandal sole & rounded toe
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.moveTo(-4.6, 0.5);
    ctx.quadraticCurveTo(0, -3.2, 5.8, -0.6);
    ctx.quadraticCurveTo(6.4, 2.2, 2.2, 2.5);
    ctx.quadraticCurveTo(-3.8, 2.6, -4.6, 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Simple leather strap
    ctx.strokeStyle = ROPE_LIGHT;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-1.2, -1.8);
    ctx.lineTo(2.6, 0.6);
    ctx.stroke();
    ctx.restore();
  }

  drawSandalFoot(-3.8 - stride * 5.2, -1.2 - stepLiftB, '#6A4223');
  drawSandalFoot(4.0 + stride * 5.2, 0.2 - stepLiftA, SANDAL);

  // Flowing back edge of dusty-blue shepherd's cloak
  const backCloakGrad = ctx.createLinearGradient(-16, -34, -4, -3);
  backCloakGrad.addColorStop(0, CLOAK_DEEP);
  backCloakGrad.addColorStop(1, '#365066');
  ctx.fillStyle = backCloakGrad;
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1.85;
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.bezierCurveTo(-15, -24, -18 + cloakSway * 0.7, -12, -16 + cloakSway, -4.5);
  ctx.quadraticCurveTo(-10, -2.5, -3.5, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Flowing cream tunic (#F5ECD8) with gentle draped hem
  const tunicGrad = ctx.createLinearGradient(-10, -37, 10, -2);
  tunicGrad.addColorStop(0, TUNIC_TOP);
  tunicGrad.addColorStop(0.62, TUNIC_MID);
  tunicGrad.addColorStop(1, TUNIC_SHADE);

  ctx.fillStyle = tunicGrad;
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1.85;
  ctx.beginPath();
  ctx.moveTo(-7.5, -36);
  ctx.quadraticCurveTo(0, -38.5, 7.5, -36);
  ctx.bezierCurveTo(10.5, -26, 12.2, -13, 11.6 + cloakSway * 0.22, -4.5);
  ctx.bezierCurveTo(5, -1.2, -5, -1.2, -11.4 + cloakSway * 0.22, -4.5);
  ctx.bezierCurveTo(-12.0, -13, -10.5, -26, -7.5, -36);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Soft tunic fold creases
  ctx.strokeStyle = LINE_SOFT;
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(-3.2, -20);
  ctx.quadraticCurveTo(-4.8, -11, -3.8 + cloakSway * 0.14, -4.2);
  ctx.moveTo(3.4, -20);
  ctx.quadraticCurveTo(4.8, -11, 4.2 + cloakSway * 0.14, -4.2);
  ctx.stroke();

  // Woven brown rope belt (#8C6239) with soft tied knot & dangling ends
  ctx.fillStyle = ROPE;
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-9.0, -23.5);
  ctx.quadraticCurveTo(0, -21.2, 9.0, -23.5);
  ctx.lineTo(9.4, -19.8);
  ctx.quadraticCurveTo(0, -17.4, -9.4, -19.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Twisted rope highlight dashes
  ctx.strokeStyle = ROPE_LIGHT;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-5.5, -21.8);
  ctx.lineTo(-3.5, -20.2);
  ctx.moveTo(-1.0, -21.0);
  ctx.lineTo(1.2, -19.4);
  ctx.moveTo(3.8, -21.4);
  ctx.lineTo(5.8, -20.0);
  ctx.stroke();

  // Tied rope knot + gentle dangling ends
  ctx.fillStyle = ROPE_LIGHT;
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(2.6, -20.1, 2.2, 1.8, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = LINE;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(1.8, -18.6);
  ctx.quadraticCurveTo(0.8 + cloakSway * 0.15, -14, 0.4 + cloakSway * 0.22, -10.5);
  ctx.moveTo(3.6, -18.6);
  ctx.quadraticCurveTo(5.2 + cloakSway * 0.15, -14.5, 5.8 + cloakSway * 0.22, -11.4);
  ctx.stroke();
  ctx.strokeStyle = ROPE;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Open dusty-blue shepherd's cloak draped over shoulders (open in front!)
  const cloakGrad = ctx.createLinearGradient(-14, -38, 10, -8);
  cloakGrad.addColorStop(0, CLOAK_TOP);
  cloakGrad.addColorStop(0.55, CLOAK_MID);
  cloakGrad.addColorStop(1, CLOAK_DEEP);

  // Left draped panel
  ctx.fillStyle = cloakGrad;
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1.85;
  ctx.beginPath();
  ctx.moveTo(-7.8, -36.5);
  ctx.quadraticCurveTo(-1, -38.8, 6.2, -36.2);
  ctx.quadraticCurveTo(3.2, -33.2, -2.5, -32.2);
  ctx.bezierCurveTo(-4.8, -24, -6.5, -15, -8.8 + cloakSway * 0.45, -7.2);
  ctx.quadraticCurveTo(-14.2 + cloakSway * 0.65, -8.2, -15.4 + cloakSway * 0.55, -13.5);
  ctx.bezierCurveTo(-15.8 + cloakSway * 0.35, -24, -13.2, -32.5, -7.8, -36.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right shoulder open lapel fold
  ctx.fillStyle = CLOAK_MID;
  ctx.beginPath();
  ctx.moveTo(5.2, -36.2);
  ctx.quadraticCurveTo(10.5, -34.2, 10.8, -25.2);
  ctx.bezierCurveTo(10.2, -18, 9.2, -12, 8.0 + cloakSway * 0.25, -7.6);
  ctx.quadraticCurveTo(6.2, -8.8, 5.4, -12.5);
  ctx.bezierCurveTo(5.2, -20, 4.6, -28.5, 5.2, -36.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Soft blue cloak shading fold
  ctx.strokeStyle = 'rgba(42, 66, 86, 0.42)';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(-9.2, -31.5);
  ctx.bezierCurveTo(-11.4, -24, -11.6 + cloakSway * 0.35, -16, -11.2 + cloakSway * 0.5, -9.2);
  ctx.stroke();

  // Cozy cloak clasp button on collar
  ctx.fillStyle = ROPE_LIGHT;
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(1.2, -33.6, 1.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Shepherd's crook (held at side when playing flute or walking)
  if (isPlayingFlute) {
    // Staff resting calmly at his side
    ctx.save();
    ctx.translate(-11.5, -4);
    ctx.rotate(-0.18);
    drawShepherdCrook(ctx);
    ctx.restore();

    // Soft raised dusty-blue sleeve reaching toward wooden flute
    ctx.fillStyle = CLOAK_MID;
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    ctx.moveTo(4.0, -33.2);
    ctx.quadraticCurveTo(9.5, -31.8, 12.2, -37.2);
    ctx.lineTo(14.8, -34.2);
    ctx.quadraticCurveTo(10.0, -27.8, 3.2, -28.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Raised wooden flute at lips
    ctx.save();
    ctx.translate(7.4, -40.2);
    const fluteBob = Math.sin(time * 9.5) * 0.05;
    ctx.rotate(-0.16 + fluteBob);

    ctx.fillStyle = '#B88456';
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.7;
    drawRoundedRectPath(ctx, 0, -2.1, 21.5, 4.2, 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = LINE;
    ctx.beginPath();
    ctx.arc(8.2, 0, 0.85, 0, Math.PI * 2);
    ctx.arc(12.2, 0, 0.85, 0, Math.PI * 2);
    ctx.arc(16.2, 0, 0.85, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = SKIN_MID;
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.arc(5.5, 2.2, 2.8, 0, Math.PI * 2);
    ctx.arc(13.2, 2.0, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else {
    // Organic curved wooden shepherd's staff held in front hand
    const staffSwing = isWalking ? Math.sin(walkPhase) * 0.08 : Math.sin(time * 1.4) * 0.018;
    ctx.save();
    ctx.translate(13.0, -2);
    ctx.rotate(0.05 + staffSwing);
    drawShepherdCrook(ctx);
    ctx.restore();

    // Front dusty-blue sleeve & warm hand gripping staff
    ctx.fillStyle = CLOAK_MID;
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    ctx.moveTo(4.2, -32.8);
    ctx.quadraticCurveTo(10.8, -29.8, 12.6, -24.5);
    ctx.lineTo(9.8, -21.8);
    ctx.quadraticCurveTo(6.2, -26.2, 2.8, -27.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = SKIN_MID;
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.55;
    ctx.beginPath();
    ctx.arc(11.8, -24.0, 3.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Friendly young shepherd boy head (matches cover.jpg — no headscarf, no beard!)
  ctx.save();
  ctx.translate(0.5, -45.8);

  // Back fluffy curly hair silhouette peeking behind head
  ctx.fillStyle = HAIR_DARK;
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-8.5, -4);
  ctx.bezierCurveTo(-13.8, -3, -14.2, 4.5, -9.8, 7.6);
  ctx.bezierCurveTo(-7.2, 9.2, -3.5, 7.8, -2.5, 5.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm rounded boy face (#F3C299)
  const faceGrad = ctx.createRadialGradient(2.2, -2.5, 1.5, 1.2, 0, 10.6);
  faceGrad.addColorStop(0, SKIN_LIGHT);
  faceGrad.addColorStop(1, SKIN_MID);
  ctx.fillStyle = faceGrad;
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1.85;
  ctx.beginPath();
  ctx.ellipse(1.2, 0.2, 9.4, 9.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cute small ear peeking out on left side
  ctx.fillStyle = SKIN_SHADE;
  ctx.beginPath();
  ctx.ellipse(-7.8, 0.6, 2.2, 2.8, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Fluffy layered curly warm-brown hair crown & bangs framing forehead cleanly
  const hairGrad = ctx.createLinearGradient(-10, -14, 10, -2);
  hairGrad.addColorStop(0, HAIR_HIGHLIGHT);
  hairGrad.addColorStop(0.55, HAIR_DARK);
  hairGrad.addColorStop(1, '#4A2D18');

  ctx.fillStyle = hairGrad;
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1.85;
  ctx.beginPath();
  ctx.moveTo(-8.8, 0.8);
  ctx.bezierCurveTo(-12.2, -3.5, -11.4, -10.2, -6.2, -11.4);
  ctx.bezierCurveTo(-4.4, -14.8, 1.6, -15.2, 4.4, -12.6);
  ctx.bezierCurveTo(9.8, -13.0, 12.6, -8.5, 10.8, -4.0);
  // Soft curly fringe tufts sitting well ABOVE eyebrows
  ctx.quadraticCurveTo(9.0, -5.8, 6.8, -4.6);
  ctx.quadraticCurveTo(5.0, -6.8, 2.4, -5.2);
  ctx.quadraticCurveTo(0.2, -7.2, -2.6, -5.0);
  ctx.quadraticCurveTo(-5.8, -5.2, -6.8, -1.6);
  ctx.quadraticCurveTo(-7.6, -0.2, -8.8, 0.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm sunlit hair curl highlight arcs (#7A5033)
  ctx.strokeStyle = HAIR_HIGHLIGHT;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(-3.5, -9.2, 3.2, Math.PI * 1.1, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(3.0, -10.0, 3.4, Math.PI * 1.15, Math.PI * 1.88);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(7.4, -7.2, 2.4, Math.PI * 1.2, Math.PI * 1.9);
  ctx.stroke();

  // Soft arched eyebrows
  ctx.strokeStyle = HAIR_DARK;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(-1.8, -3.5);
  ctx.quadraticCurveTo(0.2, -4.8, 2.0, -3.7);
  ctx.moveTo(4.0, -3.7);
  ctx.quadraticCurveTo(6.0, -4.8, 7.8, -3.4);
  ctx.stroke();

  // Big expressive warm-brown eyes with tiny white shine dots
  const periodicBlink = !isPlayingFlute && Math.sin(time * 0.8) > 0.985;
  if (isPlayingFlute || periodicBlink) {
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(0.2, -0.3, 2.0, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(5.8, -0.3, 2.0, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#3B2416';
    ctx.beginPath();
    ctx.ellipse(0.3, -0.4, 1.9, 2.15, 0, 0, Math.PI * 2);
    ctx.ellipse(5.8, -0.4, 1.9, 2.15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFDF7';
    ctx.beginPath();
    ctx.arc(0.9, -1.15, 0.78, 0, Math.PI * 2);
    ctx.arc(6.4, -1.15, 0.78, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rosy cheeks
  ctx.fillStyle = '#EFA193';
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.ellipse(-2.0, 2.6, 2.2, 1.3, 0, 0, Math.PI * 2);
  ctx.ellipse(7.4, 2.6, 2.0, 1.25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Tiny soft nose
  ctx.strokeStyle = 'rgba(138, 86, 54, 0.45)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(3.4, -0.2);
  ctx.quadraticCurveTo(4.2, 1.4, 3.0, 1.8);
  ctx.stroke();

  // Warm gentle smile
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1.45;
  ctx.beginPath();
  if (isPlayingFlute) {
    ctx.arc(6.2, 4.1, 1.4, 0, Math.PI * 2);
  } else {
    ctx.moveTo(0.8, 3.6);
    ctx.quadraticCurveTo(3.4, 5.8, 5.8, 3.5);
  }
  ctx.stroke();

  ctx.restore(); // head
  ctx.restore(); // shepherd
}

function drawShepherdCrook(ctx) {
  const LINE = '#4A3525';
  const STAFF_WOOD = '#7C502B';
  const STAFF_LIGHT = '#AA7A4F';

  // Soft espresso outline along curved organic crook
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 6.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.bezierCurveTo(-0.8, -14, 0.6, -32, 0, -47);
  ctx.bezierCurveTo(-0.4, -55.5, 11.5, -56.5, 12.2, -48.5);
  ctx.quadraticCurveTo(12.5, -45.2, 9.6, -44.2);
  ctx.stroke();

  // Warm wood body (#7C502B)
  ctx.strokeStyle = STAFF_WOOD;
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Subtle sunlit wood highlight
  ctx.strokeStyle = STAFF_LIGHT;
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(-0.7, -4);
  ctx.bezierCurveTo(-1.2, -18, 0, -34, -0.5, -46);
  ctx.bezierCurveTo(-0.7, -53, 8.8, -54, 10.6, -48.5);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

/**
 * Draws decorative terrain zones: rolling hills, meadow patches, flower beds.
 */
function drawTerrainZones(ctx, level, decor, palette) {
  const zones = level.terrainZones || [];
  const isStarlit = level.theme === 'starlit';

  for (let i = 0; i < zones.length; i += 1) {
    const z = zones[i];
    const rx = z.rx || 80;
    const ry = z.ry || 55;

    ctx.save();
    ctx.translate(z.x, z.y);

    if (z.type === 'hill') {
      // Soft rolling storybook hill mound
      ctx.fillStyle = z.color || palette.grassDeep;
      ctx.globalAlpha = isStarlit ? 0.52 : 0.42;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      // Inner sunlit upper ridge
      ctx.fillStyle = isStarlit ? '#56757D' : '#9FBC88';
      ctx.globalAlpha = isStarlit ? 0.25 : 0.34;
      ctx.beginPath();
      ctx.ellipse(-rx * 0.1, -ry * 0.18, rx * 0.68, ry * 0.52, -0.06, 0, Math.PI * 2);
      ctx.fill();

      // Gentle contour ink arc along hill crest
      ctx.strokeStyle = isStarlit ? 'rgba(255, 243, 209, 0.18)' : 'rgba(43, 29, 20, 0.16)';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.ellipse(0, 2, rx * 0.88, ry * 0.8, 0, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    } else if (z.type === 'meadowPatch') {
      ctx.fillStyle = z.color || palette.grassAlt;
      ctx.globalAlpha = 0.48;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0.08, 0, Math.PI * 2);
      ctx.fill();
    } else if (z.type === 'flowers') {
      ctx.fillStyle = z.color || (isStarlit ? '#526B5D' : '#99B57E');
      ctx.globalAlpha = 0.42;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;
      const cluster = decor.zoneFlowers.find((f) => f.index === i);
      if (cluster) {
        for (let k = 0; k < cluster.items.length; k += 1) {
          const item = cluster.items[k];
          ctx.fillStyle = item.color;
          ctx.beginPath();
          ctx.arc(item.ox, item.oy, item.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = GOLD;
          ctx.beginPath();
          ctx.arc(item.ox, item.oy, item.r * 0.42, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    ctx.restore();
  }
}

function drawPaths(ctx, level, decor, palette) {
  const paths = level.paths || [];
  if (paths.length === 0) {
    return;
  }

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Multi-pass rendering merges branch junctions seamlessly without border seams.
  const passes = [
    { stroke: 'rgba(43, 29, 20, 0.14)', widthAdd: 18, widthMul: 1 },
    { stroke: palette.pathBorder, widthAdd: 12, widthMul: 1 },
    { stroke: palette.path, widthAdd: 0, widthMul: 1 },
    {
      stroke: level.theme === 'starlit' ? 'rgba(255, 243, 209, 0.16)' : 'rgba(250, 245, 234, 0.35)',
      widthAdd: 0,
      widthMul: 0.52,
    },
  ];

  for (let passIdx = 0; passIdx < passes.length; passIdx += 1) {
    const pass = passes[passIdx];
    ctx.strokeStyle = pass.stroke;
    for (let i = 0; i < paths.length; i += 1) {
      const p = paths[i];
      const width = p.width || 72;
      if (!tracePolyline(ctx, p.points)) {
        continue;
      }
      ctx.lineWidth = width * pass.widthMul + pass.widthAdd;
      ctx.stroke();
    }
  }

  // Deterministic stepping pebbles
  for (let i = 0; i < decor.pebbles.length; i += 1) {
    const pb = decor.pebbles[i];
    ctx.save();
    ctx.translate(pb.x, pb.y);
    ctx.rotate(pb.rot);
    ctx.fillStyle = pb.tone;
    ctx.globalAlpha = pb.alpha;
    ctx.beginPath();
    ctx.ellipse(0, 0, pb.rx, pb.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function drawStreams(ctx, level, decor, palette, time) {
  const streams = level.streams || [];
  if (streams.length === 0) {
    return;
  }

  const isStarlit = level.theme === 'starlit';

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let i = 0; i < streams.length; i += 1) {
    const s = streams[i];
    const width = s.width || 90;
    if (!tracePolyline(ctx, s.points)) {
      continue;
    }

    // Soft mossy outer bank shadow
    ctx.strokeStyle = isStarlit ? '#2D4339' : palette.grassDeep;
    ctx.lineWidth = width + 24;
    ctx.stroke();

    // Warm pebble/sand bank rim
    ctx.strokeStyle = isStarlit ? '#787061' : '#C9B89A';
    ctx.lineWidth = width + 11;
    ctx.stroke();

    // Espresso storybook rim contour
    ctx.strokeStyle = 'rgba(43, 29, 20, 0.3)';
    ctx.lineWidth = width + 3;
    ctx.stroke();

    // Main water fill
    ctx.strokeStyle = palette.water;
    ctx.lineWidth = width;
    ctx.stroke();

    // Lighter inner channel
    ctx.strokeStyle = palette.waterHighlight;
    ctx.globalAlpha = isStarlit ? 0.38 : 0.45;
    ctx.lineWidth = width * 0.56;
    ctx.stroke();

    // Gentle center shimmer
    ctx.strokeStyle = isStarlit ? '#C6DEEF' : '#DDF0FA';
    ctx.globalAlpha = isStarlit ? 0.2 : 0.3;
    ctx.lineWidth = width * 0.22;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Animated curved ripples drifting peacefully along flow direction
  for (let i = 0; i < decor.streamRipples.length; i += 1) {
    const r = decor.streamRipples[i];
    const t = (r.baseT + time * r.speed) % 1;
    const cx = r.ax + (r.bx - r.ax) * t + r.nx * r.lateral;
    const cy = r.ay + (r.by - r.ay) * t + r.ny * r.lateral;
    const fade = Math.sin(t * Math.PI);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(r.angle);
    ctx.strokeStyle = isStarlit ? '#D6ECFA' : '#F0FAFF';
    ctx.globalAlpha = fade * (isStarlit ? 0.34 : 0.48);
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r.len * 0.5, 0);
    ctx.quadraticCurveTo(0, Math.sin(time * 2.2 + r.phase) * 2.6 - 2, r.len * 0.5, 0);
    ctx.stroke();
    ctx.restore();
  }

  // Bank pebbles
  for (let i = 0; i < decor.bankPebbles.length; i += 1) {
    const pb = decor.bankPebbles[i];
    ctx.save();
    ctx.translate(pb.x, pb.y);
    ctx.rotate(pb.rot);
    ctx.fillStyle = pb.color;
    ctx.strokeStyle = 'rgba(43, 29, 20, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, pb.rx, pb.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Gently swaying reeds along stream banks
  for (let i = 0; i < decor.streamReeds.length; i += 1) {
    const reed = decor.streamReeds[i];
    const sway = Math.sin(time * 1.5 + reed.phase) * 3;
    ctx.save();
    ctx.translate(reed.x, reed.y);
    ctx.strokeStyle = isStarlit ? '#3F6349' : '#587544';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (let b = 0; b < reed.blades; b += 1) {
      const spread = (b - (reed.blades - 1) * 0.5) * 4.5;
      ctx.beginPath();
      ctx.moveTo(spread * 0.5, 0);
      ctx.quadraticCurveTo(spread * 0.8 + sway * 0.5, -reed.height * 0.5, spread + sway, -reed.height);
      ctx.stroke();
    }
    if (reed.hasCatTail) {
      ctx.fillStyle = '#6E4A2E';
      ctx.beginPath();
      ctx.ellipse(sway * 0.85, -reed.height + 2, 2.3, 4.8, sway * 0.03, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

function drawSlowZones(ctx, level, time) {
  const zones = level.slowZones || [];
  if (zones.length === 0) {
    return;
  }

  for (let i = 0; i < zones.length; i += 1) {
    const z = zones[i];
    ctx.save();
    ctx.translate(z.x, z.y);

    if (z.type === 'mud') {
      // Organic warm muddy puddle with glossy sheen & rim pebbles
      ctx.fillStyle = 'rgba(72, 48, 30, 0.35)';
      ctx.beginPath();
      ctx.ellipse(0, 4, z.rx + 8, z.ry + 6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#6D4F35';
      ctx.strokeStyle = 'rgba(43, 29, 20, 0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, z.rx, z.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#7E5C3E';
      ctx.beginPath();
      ctx.ellipse(-z.rx * 0.14, -z.ry * 0.1, z.rx * 0.68, z.ry * 0.62, -0.1, 0, Math.PI * 2);
      ctx.fill();

      // Gentle puddle shine highlights
      ctx.fillStyle = 'rgba(218, 224, 212, 0.22)';
      ctx.beginPath();
      ctx.ellipse(-z.rx * 0.28, -z.ry * 0.26, z.rx * 0.22, z.ry * 0.11, -0.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Soft tall-grass slow patch with gently wind-swaying blades
      ctx.fillStyle = 'rgba(72, 102, 54, 0.34)';
      ctx.beginPath();
      ctx.ellipse(0, 0, z.rx + 4, z.ry + 4, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = level.theme === 'starlit' ? '#4F6C50' : '#557342';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      const bladeCount = 16;
      for (let b = 0; b < bladeCount; b += 1) {
        const angle = (b / bladeCount) * Math.PI * 2 + i * 0.5;
        const dist = 0.25 + ((b * 37) % 62) / 100;
        const bx = Math.cos(angle) * z.rx * dist;
        const by = Math.sin(angle) * z.ry * dist;
        const sway = Math.sin(time * 2.1 + b * 0.9) * 3.5;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(bx + sway * 0.6, by - 10, bx + sway, by - 17);
        ctx.stroke();
      }
    }

    ctx.restore();
  }
}

function drawBridges(ctx, level) {
  const bridges = level.bridges || [];
  if (bridges.length === 0) {
    return;
  }

  for (let i = 0; i < bridges.length; i += 1) {
    const b = bridges[i];
    const { x, y, width, height } = b;
    const isHorizontal = (b.orientation || 'horizontal') === 'horizontal';
    const style = b.style || 'wood';

    if (style === 'stones') {
      // Rounded river stepping stones crossing
      ctx.save();
      const cols = Math.max(3, Math.floor(width / 48));
      const rows = 2;
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const sx = x + ((c + 0.5) / cols) * width;
          const sy = y + (r === 0 ? height * 0.34 : height * 0.66) + ((c % 2 === 0 ? -4 : 4));
          const rx = 19 + ((c + r) % 2) * 3;
          const ry = 14 + (c % 2) * 2;
          ctx.fillStyle = 'rgba(20, 42, 56, 0.35)';
          ctx.beginPath();
          ctx.ellipse(sx + 2, sy + 5, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = (c + r) % 2 === 0 ? '#C7C1B4' : '#B8B1A3';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2.1;
          ctx.beginPath();
          ctx.ellipse(sx, sy, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = 'rgba(255, 250, 238, 0.35)';
          ctx.beginPath();
          ctx.ellipse(sx - 4, sy - 4, rx * 0.45, ry * 0.35, -0.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      continue;
    }

    if (style === 'plank') {
      // Clean rustic wooden plank walkway over muddy/tall-grass patches
      ctx.save();
      ctx.fillStyle = 'rgba(43, 29, 20, 0.22)';
      drawRoundedRectPath(ctx, x + 2, y + 6, width, height - 4, 6);
      ctx.fill();

      ctx.fillStyle = '#B5895A';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.1;
      drawRoundedRectPath(ctx, x, y + 4, width, height - 8, 5);
      ctx.fill();

      const plankW = 16;
      const count = Math.ceil(width / plankW);
      ctx.save();
      drawRoundedRectPath(ctx, x, y + 4, width, height - 8, 5);
      ctx.clip();
      for (let p = 0; p < count; p += 1) {
        const px = x + p * plankW;
        ctx.fillStyle = p % 2 === 0 ? '#C19363' : '#AF8152';
        ctx.fillRect(px, y + 4, plankW, height - 8);
        ctx.strokeStyle = 'rgba(43, 29, 20, 0.45)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(px, y + 4);
        ctx.lineTo(px, y + height - 4);
        ctx.stroke();
      }
      ctx.restore();

      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.1;
      drawRoundedRectPath(ctx, x, y + 4, width, height - 8, 5);
      ctx.stroke();
      ctx.restore();
      continue;
    }

    ctx.save();

    // Soft cast shadow on water beneath bridge
    ctx.fillStyle = 'rgba(20, 38, 52, 0.34)';
    drawRoundedRectPath(ctx, x + 4, y + 10, width, height - 2, 8);
    ctx.fill();

    // Warm bank approach pads so bridge visually anchors to both banks
    if (isHorizontal) {
      ctx.fillStyle = 'rgba(203, 180, 142, 0.55)';
      ctx.beginPath();
      ctx.ellipse(x + 2, y + height * 0.5, 16, height * 0.54, 0, 0, Math.PI * 2);
      ctx.ellipse(x + width - 2, y + height * 0.5, 16, height * 0.54, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Main timber deck base
    ctx.fillStyle = WOOD_MID;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    drawRoundedRectPath(ctx, x, y, width, height, 6);
    ctx.fill();

    // Individual planks with gentle tonal variation
    ctx.save();
    drawRoundedRectPath(ctx, x, y, width, height, 6);
    ctx.clip();

    const plankColors = [WOOD_LIGHT, '#AC794C', '#9E6D43', '#B27E51'];
    if (isHorizontal) {
      const plankW = 14;
      const count = Math.ceil(width / plankW);
      for (let p = 0; p < count; p += 1) {
        const px = x + p * plankW;
        ctx.fillStyle = plankColors[p % plankColors.length];
        ctx.fillRect(px, y, plankW, height);

        // Seam line
        ctx.strokeStyle = 'rgba(43, 29, 20, 0.52)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(px, y);
        ctx.lineTo(px, y + height);
        ctx.stroke();

        // Warm plank edge highlight
        ctx.strokeStyle = 'rgba(255, 243, 209, 0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px + 2, y + 6);
        ctx.lineTo(px + 2, y + height - 6);
        ctx.stroke();

        // Little wooden nail dots near edges
        ctx.fillStyle = 'rgba(43, 29, 20, 0.55)';
        ctx.beginPath();
        ctx.arc(px + plankW * 0.5, y + 13, 1.3, 0, Math.PI * 2);
        ctx.arc(px + plankW * 0.5, y + height - 13, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      const plankH = 14;
      const count = Math.ceil(height / plankH);
      for (let p = 0; p < count; p += 1) {
        const py = y + p * plankH;
        ctx.fillStyle = plankColors[p % plankColors.length];
        ctx.fillRect(x, py, width, plankH);

        ctx.strokeStyle = 'rgba(43, 29, 20, 0.52)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x, py);
        ctx.lineTo(x + width, py);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Crisp outer storybook ink outline of bridge deck
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    drawRoundedRectPath(ctx, x, y, width, height, 6);
    ctx.stroke();

    // Handrails & corner posts along top & bottom edges (for horizontal bridges)
    if (isHorizontal) {
      drawBridgeRail(ctx, x, y - 5, width);
      drawBridgeRail(ctx, x, y + height - 6, width);
    } else {
      drawVerticalBridgeRail(ctx, x - 4, y, height);
      drawVerticalBridgeRail(ctx, x + width - 5, y, height);
    }

    ctx.restore();
  }
}

function drawBridgeRail(ctx, x, y, width) {
  // Rail beam
  ctx.fillStyle = WOOD_DARK;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  drawRoundedRectPath(ctx, x + 2, y, width - 4, 10, 4);
  ctx.fill();
  ctx.stroke();

  // Sunlit top bevel
  ctx.strokeStyle = 'rgba(255, 243, 209, 0.32)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 2.5);
  ctx.lineTo(x + width - 8, y + 2.5);
  ctx.stroke();

  // Sturdy posts
  const postXs = [x + 6, x + width * 0.5, x + width - 6];
  if (width > 140) {
    postXs.splice(1, 1, x + width * 0.34, x + width * 0.66);
  }
  for (let p = 0; p < postXs.length; p += 1) {
    const px = postXs[p];
    ctx.fillStyle = WOOD_LIGHT;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    drawRoundedRectPath(ctx, px - 6, y - 5, 12, 16, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = GOLD_LIGHT;
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.ellipse(px - 1, y - 2, 3, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawVerticalBridgeRail(ctx, x, y, height) {
  ctx.fillStyle = WOOD_DARK;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  drawRoundedRectPath(ctx, x, y + 2, 9, height - 4, 4);
  ctx.fill();
  ctx.stroke();

  const postYs = [y + 6, y + height * 0.5, y + height - 6];
  for (let p = 0; p < postYs.length; p += 1) {
    ctx.fillStyle = WOOD_LIGHT;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    drawRoundedRectPath(ctx, x - 2, postYs[p] - 5, 13, 12, 4);
    ctx.fill();
    ctx.stroke();
  }
}

function drawGrassAndFlowers(ctx, decor, level, time) {
  const isStarlit = level.theme === 'starlit';

  // Swaying grass tufts
  ctx.save();
  ctx.strokeStyle = isStarlit ? '#42604D' : '#587446';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';

  for (let i = 0; i < decor.grassTufts.length; i += 1) {
    const g = decor.grassTufts[i];
    const sway = Math.sin(time * 1.4 + g.phase) * 2.4;
    const h = 10 * g.scale;
    ctx.save();
    ctx.translate(g.x, g.y);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-2 + sway * 0.4, -h * 0.5, -5 * g.scale + sway, -h);
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(sway * 0.4, -h * 0.6, sway, -h * 1.12);
    if (g.blades >= 3) {
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(2 + sway * 0.4, -h * 0.5, 5 * g.scale + sway, -h * 0.92);
    }
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // Wildflowers
  for (let i = 0; i < decor.wildflowers.length; i += 1) {
    const wf = decor.wildflowers[i];
    const sway = Math.sin(time * 1.4 + wf.phase) * 1.8;
    ctx.save();
    ctx.translate(wf.x, wf.y);
    for (let b = 0; b < wf.blooms.length; b += 1) {
      const bl = wf.blooms[b];
      const bx = bl.ox + sway;
      const by = bl.oy - 4;
      // Tiny stem
      ctx.strokeStyle = isStarlit ? '#3F6349' : '#597446';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(bl.ox, bl.oy + 2);
      ctx.lineTo(bx, by);
      ctx.stroke();

      // Soft petal cluster
      ctx.fillStyle = bl.color;
      for (let p = 0; p < bl.petals; p += 1) {
        const a = (p / bl.petals) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(bx + Math.cos(a) * bl.r * 0.62, by + Math.sin(a) * bl.r * 0.62, bl.r * 0.56, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = GOLD;
      ctx.beginPath();
      ctx.arc(bx, by, bl.r * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawSheepfoldFloor(ctx, sheepfold, decor, counts, time) {
  if (!sheepfold) {
    return;
  }
  const { x, y, width, height, gateOpening } = sheepfold;
  const gateMidY = gateOpening ? (gateOpening.min + gateOpening.max) * 0.5 : y + height * 0.5;
  const gateH = gateOpening ? gateOpening.max - gateOpening.min : 96;

  ctx.save();

  // Warm compacted earth halo under pen
  ctx.fillStyle = 'rgba(130, 102, 68, 0.25)';
  drawRoundedRectPath(ctx, x - 8, y - 6, width + 18, height + 16, 18);
  ctx.fill();

  // Warm golden straw bed
  ctx.fillStyle = '#E8CE91';
  ctx.strokeStyle = 'rgba(122, 88, 44, 0.42)';
  ctx.lineWidth = 2;
  drawRoundedRectPath(ctx, x + 2, y + 2, width - 4, height - 4, 12);
  ctx.fill();
  ctx.stroke();

  // Soft sunlit straw center wash
  const strawGrad = ctx.createRadialGradient(
    x + width * 0.52,
    y + height * 0.46,
    18,
    x + width * 0.5,
    y + height * 0.5,
    Math.max(width, height) * 0.62
  );
  strawGrad.addColorStop(0, 'rgba(255, 243, 209, 0.52)');
  strawGrad.addColorStop(1, 'rgba(218, 179, 104, 0.22)');
  ctx.fillStyle = strawGrad;
  drawRoundedRectPath(ctx, x + 4, y + 4, width - 8, height - 8, 10);
  ctx.fill();

  // Subtle curved hay wisps
  for (let i = 0; i < decor.strawWisps.length; i += 1) {
    const sw = decor.strawWisps[i];
    ctx.save();
    ctx.translate(sw.x, sw.y);
    ctx.rotate(sw.angle);
    ctx.strokeStyle = sw.light ? 'rgba(255, 246, 214, 0.7)' : 'rgba(181, 134, 62, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-sw.len * 0.5, 0);
    ctx.quadraticCurveTo(0, -2.2, sw.len * 0.5, 0);
    ctx.stroke();
    ctx.restore();
  }

  // Gentle wood-grain welcome mat at the open gate
  const matW = 46;
  const matH = Math.min(gateH - 12, 86);
  const matX = x + width - matW * 0.52;
  const matY = gateMidY - matH * 0.5;
  ctx.fillStyle = '#C99B66';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  drawRoundedRectPath(ctx, matX, matY, matW, matH, 7);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(74, 53, 37, 0.35)';
  ctx.lineWidth = 1.2;
  for (let gx = matX + 9; gx < matX + matW - 6; gx += 9) {
    ctx.beginPath();
    ctx.moveTo(gx, matY + 5);
    ctx.lineTo(gx, matY + matH - 5);
    ctx.stroke();
  }

  // Warm welcoming beacon arrow when shepherd is guiding following sheep home!
  if (counts && counts.following > 0) {
    const pulse = 0.5 + 0.5 * Math.sin(time * 3.8);
    const glow = ctx.createRadialGradient(
      x + width - 16,
      gateMidY,
      8,
      x + width - 16,
      gateMidY,
      78
    );
    glow.addColorStop(0, `rgba(255, 243, 209, ${0.42 + pulse * 0.24})`);
    glow.addColorStop(0.6, `rgba(224, 159, 62, ${0.18 + pulse * 0.12})`);
    glow.addColorStop(1, 'rgba(224, 159, 62, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x + width - 16, gateMidY, 78, 0, Math.PI * 2);
    ctx.fill();

    // Soft gently bobbing inward arrow inside gate
    const slideX = Math.sin(time * 3.8) * 5;
    ctx.save();
    ctx.translate(x + width - 34 - slideX, gateMidY);
    ctx.globalAlpha = 0.6 + pulse * 0.32;
    ctx.fillStyle = GOLD_LIGHT;
    ctx.strokeStyle = GOLD_DEEP;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(3, -10);
    ctx.lineTo(3, -4);
    ctx.lineTo(14, -4);
    ctx.lineTo(14, 4);
    ctx.lineTo(3, 4);
    ctx.lineTo(3, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function drawFenceHorizontal(ctx, x1, x2, y) {
  const len = x2 - x1;
  if (len <= 0) {
    return;
  }

  ctx.save();
  // Soft shadow strip
  ctx.fillStyle = 'rgba(43, 29, 20, 0.18)';
  ctx.fillRect(x1, y + 1, len, 6);

  // Two horizontal timber rails
  const railYs = [y - 22, y - 11];
  for (let r = 0; r < railYs.length; r += 1) {
    ctx.fillStyle = r === 0 ? WOOD_LIGHT : WOOD_MID;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    drawRoundedRectPath(ctx, x1, railYs[r], len, 6.2, 2.5);
    ctx.fill();
    ctx.stroke();
  }

  // Posts spaced evenly
  const postCount = Math.max(2, Math.round(len / 52) + 1);
  for (let i = 0; i < postCount; i += 1) {
    const px = x1 + (len * i) / (postCount - 1);
    drawFencePost(ctx, px, y, false);
  }
  ctx.restore();
}

function drawFenceVerticalSegment(ctx, x, y1, y2, isGateStart, isGateEnd) {
  const len = y2 - y1;
  if (len <= 0) {
    return;
  }

  ctx.save();
  ctx.fillStyle = 'rgba(43, 29, 20, 0.16)';
  ctx.fillRect(x - 3, y1, 8, len + 2);

  // Rails
  const railOffsets = [-21, -10];
  for (let r = 0; r < railOffsets.length; r += 1) {
    ctx.fillStyle = r === 0 ? WOOD_LIGHT : WOOD_MID;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    drawRoundedRectPath(ctx, x - 3, y1 + railOffsets[r], 6, len, 2.2);
    ctx.fill();
    ctx.stroke();
  }

  const postCount = Math.max(2, Math.round(len / 52) + 1);
  for (let i = 0; i < postCount; i += 1) {
    const py = y1 + (len * i) / (postCount - 1);
    const gatePost = (isGateStart && i === 0) || (isGateEnd && i === postCount - 1);
    drawFencePost(ctx, x, py, gatePost);
  }
  ctx.restore();
}

function drawFencePost(ctx, x, y, isGatePost) {
  const h = isGatePost ? 34 : 28;
  const w = isGatePost ? 12 : 9.6;

  ctx.fillStyle = isGatePost ? WOOD_LIGHT : WOOD_MID;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  drawRoundedRectPath(ctx, x - w * 0.5, y - h, w, h + 2, 3.5);
  ctx.fill();
  ctx.stroke();

  // Rounded cap
  ctx.fillStyle = isGatePost ? GOLD_LIGHT : '#CFA073';
  ctx.beginPath();
  ctx.ellipse(x, y - h + 2.5, w * 0.45, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawLanternPost(ctx, pos, isStarlit, time) {
  if (!pos) {
    return;
  }
  const x = pos.x;
  const y = pos.y;
  const flicker = 0.92 + 0.08 * Math.sin(time * 5.2) + 0.04 * Math.sin(time * 11.7);

  ctx.save();
  ctx.translate(x, y);

  // Contact shadow
  ctx.fillStyle = 'rgba(43, 29, 20, 0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 10, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sturdy wooden post + curved arm
  ctx.fillStyle = WOOD_DARK;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  drawRoundedRectPath(ctx, -4.5, -52, 9, 54, 3);
  ctx.fill();
  ctx.stroke();

  // Cross arm
  ctx.fillStyle = WOOD_MID;
  drawRoundedRectPath(ctx, -5, -52, 22, 6, 3);
  ctx.fill();
  ctx.stroke();

  // Soft warm glow halo behind glass
  const haloR = isStarlit ? 66 * flicker : 44 * flicker;
  const halo = ctx.createRadialGradient(13, -36, 3, 13, -36, haloR);
  halo.addColorStop(0, `rgba(255, 243, 209, ${isStarlit ? 0.65 : 0.42})`);
  halo.addColorStop(0.45, `rgba(224, 159, 62, ${isStarlit ? 0.34 : 0.2})`);
  halo.addColorStop(1, 'rgba(224, 159, 62, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(13, -36, haloR, 0, Math.PI * 2);
  ctx.fill();

  // Hanging wire
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(13, -46);
  ctx.lineTo(13, -42);
  ctx.stroke();

  // Lantern warm glass housing
  ctx.fillStyle = GOLD_LIGHT;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  drawRoundedRectPath(ctx, 7.5, -41, 11, 12.5, 3);
  ctx.fill();
  ctx.stroke();

  // Inner flame
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.ellipse(13, -34.5, 2.7 * flicker, 4.1 * flicker, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFDF5';
  ctx.beginPath();
  ctx.arc(13, -33.5, 1.4, 0, Math.PI * 2);
  ctx.fill();

  // Lantern cap
  ctx.fillStyle = '#4A3525';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(5.5, -40.5);
  ctx.lineTo(13, -46);
  ctx.lineTo(20.5, -40.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Lantern base
  ctx.fillRect(7, -29.2, 12, 2.6);

  ctx.restore();
}

function drawObstacle(ctx, obs, level, time) {
  const { x, y, type } = obs;
  const vr = obs.visualRadius || obs.radius || 32;
  const isStarlit = level.theme === 'starlit';
  const seed = hash01(x * 0.03 + y * 0.07);
  const sway = Math.sin(time * 1.1 + seed * Math.PI * 2) * 2.2;

  ctx.save();
  ctx.translate(x, y);

  if (type === 'tree') {
    // Ground contact shadow
    ctx.fillStyle = 'rgba(43, 29, 20, 0.2)';
    ctx.beginPath();
    ctx.ellipse(4, 6, vr * 0.72, vr * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();

    // Thick warm bark trunk
    ctx.fillStyle = WOOD_DARK;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-11, 4);
    ctx.quadraticCurveTo(-8, -14, -7, -vr * 0.78);
    ctx.lineTo(7, -vr * 0.78);
    ctx.quadraticCurveTo(8, -14, 12, 4);
    ctx.quadraticCurveTo(0, 8, -11, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle sunlit bark highlight
    ctx.strokeStyle = 'rgba(200, 152, 108, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-3.5, -2);
    ctx.lineTo(-3, -vr * 0.65);
    ctx.stroke();

    // Layered rounded olive canopy with gentle wind sway
    ctx.save();
    ctx.translate(sway, -vr * 0.92);

    const canopyDeep = isStarlit ? '#395241' : '#586E48';
    const canopyMid = isStarlit ? '#4B6950' : OLIVE;
    const canopyLight = isStarlit ? '#68866B' : '#96B27D';

    // Lower shade lobe
    ctx.fillStyle = canopyDeep;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-vr * 0.44, vr * 0.14, vr * 0.48, 0, Math.PI * 2);
    ctx.arc(vr * 0.42, vr * 0.16, vr * 0.46, 0, Math.PI * 2);
    ctx.arc(0, vr * 0.08, vr * 0.56, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Mid body lobes (erase internal overlaps softly)
    ctx.fillStyle = canopyMid;
    ctx.beginPath();
    ctx.arc(-vr * 0.36, 0, vr * 0.45, 0, Math.PI * 2);
    ctx.arc(vr * 0.36, 0.02 * vr, vr * 0.43, 0, Math.PI * 2);
    ctx.arc(0, -vr * 0.24, vr * 0.54, 0, Math.PI * 2);
    ctx.fill();

    // Top ink silhouette contour
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -vr * 0.24, vr * 0.54, Math.PI * 0.98, Math.PI * 2.02);
    ctx.stroke();

    // Sunlit crown highlights
    ctx.fillStyle = canopyLight;
    ctx.globalAlpha = isStarlit ? 0.55 : 0.78;
    ctx.beginPath();
    ctx.arc(-vr * 0.16, -vr * 0.36, vr * 0.32, 0, Math.PI * 2);
    ctx.arc(vr * 0.2, -vr * 0.22, vr * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.restore();
  } else if (type === 'pine') {
    // Ground contact shadow
    ctx.fillStyle = 'rgba(43, 29, 20, 0.22)';
    ctx.beginPath();
    ctx.ellipse(3, 5, vr * 0.62, vr * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Trunk
    ctx.fillStyle = WOOD_DARK;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    drawRoundedRectPath(ctx, -6.5, -vr * 0.48, 13, vr * 0.52 + 4, 3);
    ctx.fill();
    ctx.stroke();

    // 3 stacked scalloped evergreen tiers
    const tiers = [
      { yOff: -vr * 0.36, w: vr * 0.88, h: vr * 0.62, color: isStarlit ? '#2D4842' : '#4B6644' },
      { yOff: -vr * 0.76, w: vr * 0.7, h: vr * 0.56, color: isStarlit ? '#395A50' : '#5C7B51' },
      { yOff: -vr * 1.12, w: vr * 0.5, h: vr * 0.52, color: isStarlit ? '#4B7163' : '#739464' },
    ];
    for (let t = 0; t < tiers.length; t += 1) {
      const tr = tiers[t];
      const tierSway = sway * (0.4 + t * 0.3);
      ctx.save();
      ctx.translate(tierSway, tr.yOff);
      ctx.fillStyle = tr.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(0, -tr.h);
      ctx.quadraticCurveTo(tr.w * 0.52, -tr.h * 0.28, tr.w, 0);
      ctx.quadraticCurveTo(tr.w * 0.46, tr.h * 0.22, tr.w * 0.2, tr.h * 0.08);
      ctx.quadraticCurveTo(0, tr.h * 0.28, -tr.w * 0.2, tr.h * 0.08);
      ctx.quadraticCurveTo(-tr.w * 0.46, tr.h * 0.22, -tr.w, 0);
      ctx.quadraticCurveTo(-tr.w * 0.52, -tr.h * 0.28, 0, -tr.h);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Gentle moonlit / sunlit rim highlight
      ctx.strokeStyle = isStarlit ? 'rgba(205, 228, 240, 0.32)' : 'rgba(255, 243, 209, 0.32)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-tr.w * 0.06, -tr.h + 5);
      ctx.quadraticCurveTo(-tr.w * 0.42, -tr.h * 0.3, -tr.w * 0.72, -3);
      ctx.stroke();
      ctx.restore();
    }
  } else if (type === 'rock') {
    // Ground contact shadow
    ctx.fillStyle = 'rgba(43, 29, 20, 0.2)';
    ctx.beginPath();
    ctx.ellipse(2, 5, vr * 0.92, vr * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rounded storybook boulder
    ctx.fillStyle = isStarlit ? '#788088' : '#A9A092';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-vr * 0.85, 2);
    ctx.quadraticCurveTo(-vr * 0.92, -vr * 0.65, -vr * 0.2, -vr * 0.76);
    ctx.quadraticCurveTo(vr * 0.45, -vr * 0.88, vr * 0.82, -vr * 0.28);
    ctx.quadraticCurveTo(vr * 0.94, 4, vr * 0.56, 7);
    ctx.lineTo(-vr * 0.56, 7);
    ctx.quadraticCurveTo(-vr * 0.8, 6, -vr * 0.85, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Highlight ridge
    ctx.fillStyle = isStarlit ? '#99A5AE' : '#CFC6B6';
    ctx.beginPath();
    ctx.ellipse(-vr * 0.16, -vr * 0.4, vr * 0.4, vr * 0.2, -0.22, 0, Math.PI * 2);
    ctx.fill();

    // Tiny soft moss tuft
    ctx.fillStyle = isStarlit ? '#4D6B57' : OLIVE_LIGHT;
    ctx.beginPath();
    ctx.arc(-vr * 0.45, -vr * 0.42, vr * 0.18, Math.PI, Math.PI * 2);
    ctx.arc(-vr * 0.25, -vr * 0.48, vr * 0.14, Math.PI, Math.PI * 2);
    ctx.fill();
  } else if (type === 'bush') {
    // Contact shadow
    ctx.fillStyle = 'rgba(43, 29, 20, 0.2)';
    ctx.beginPath();
    ctx.ellipse(2, 5, vr * 0.88, vr * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();

    const bushBase = isStarlit ? '#3C5846' : '#5E7C4D';
    const bushHighlight = isStarlit ? '#567861' : '#85A66B';

    // Fluffy clustered shrub
    ctx.fillStyle = bushBase;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(-vr * 0.44, -vr * 0.14, vr * 0.42, 0, Math.PI * 2);
    ctx.arc(vr * 0.44, -vr * 0.14, vr * 0.4, 0, Math.PI * 2);
    ctx.arc(0, -vr * 0.36, vr * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Interior fill to soften overlapping rings
    ctx.fillStyle = bushBase;
    ctx.beginPath();
    ctx.ellipse(0, -vr * 0.14, vr * 0.62, vr * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();

    // Top highlight puffs
    ctx.fillStyle = bushHighlight;
    ctx.beginPath();
    ctx.arc(-vr * 0.2, -vr * 0.44, vr * 0.28, 0, Math.PI * 2);
    ctx.arc(vr * 0.22, -vr * 0.28, vr * 0.22, 0, Math.PI * 2);
    ctx.fill();

    // Optional charming berries
    if (obs.hasBerries) {
      const berries = [
        { ox: -vr * 0.36, oy: -vr * 0.26, c: '#C94E45' },
        { ox: -vr * 0.24, oy: -vr * 0.18, c: '#DF6B4F' },
        { ox: vr * 0.12, oy: -vr * 0.42, c: '#C94E45' },
        { ox: vr * 0.28, oy: -vr * 0.34, c: '#E09F3E' },
        { ox: vr * 0.38, oy: -vr * 0.12, c: '#C94E45' },
      ];
      for (let b = 0; b < berries.length; b += 1) {
        const br = berries[b];
        ctx.fillStyle = br.c;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(br.ox, br.oy, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#FFF3D1';
        ctx.beginPath();
        ctx.arc(br.ox - 1, br.oy - 1.1, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  ctx.restore();
}

function drawSwitch(ctx, sw, time) {
  ctx.save();
  ctx.translate(sw.x, sw.y);

  const pulse = 0.5 + 0.5 * Math.sin(sw.pulsePhase || time * 3.5);
  const active = Boolean(sw.active);

  if (sw.type === 'bell') {
    // Glowing aura behind bell post
    ctx.fillStyle = active
      ? 'rgba(127, 176, 105, 0.28)'
      : `rgba(255, 224, 138, ${0.24 + pulse * 0.2})`;
    ctx.beginPath();
    ctx.arc(0, -14, 32 + pulse * 5, 0, Math.PI * 2);
    ctx.fill();

    // Soft shadow
    ctx.fillStyle = 'rgba(43, 29, 20, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 6, 16, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wooden bell post
    ctx.fillStyle = WOOD_DARK;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    drawRoundedRectPath(ctx, -5, -42, 10, 48, 3);
    ctx.fill();
    ctx.stroke();

    // Crossbeam
    drawRoundedRectPath(ctx, -6, -42, 24, 7, 3);
    ctx.fill();
    ctx.stroke();

    // Bell (warm gold when waiting, gentle olive-gold shimmer when rung)
    const swing = active ? Math.sin(time * 8) * 0.14 : Math.sin(time * 2.2) * 0.06;
    ctx.save();
    ctx.translate(12, -35);
    ctx.rotate(swing);
    ctx.fillStyle = active ? '#A7C97E' : '#F4BE4F';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-7, 2);
    ctx.quadraticCurveTo(-8, 12, -11, 16);
    ctx.lineTo(11, 16);
    ctx.quadraticCurveTo(8, 12, 7, 2);
    ctx.arc(0, 2, 7, 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(0, 17, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    // Glowing floor switch pad
    const r = sw.radius || 32;
    ctx.fillStyle = active
      ? 'rgba(127, 176, 105, 0.3)'
      : `rgba(255, 224, 138, ${0.26 + pulse * 0.22})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, r + 10 + pulse * 4, (r + 10) * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#B5A894';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 2, r * 0.92, r * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = active ? '#7FB069' : '#E09F3E';
    ctx.beginPath();
    ctx.ellipse(0, active ? 1 : -2, r * 0.66, r * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawWoodenGate(ctx, gate) {
  const { x, y, width, height, openProgress = 0 } = gate;
  ctx.save();

  // Top & bottom sturdy fence posts
  drawFencePost(ctx, x + width * 0.5, y + 6, true);
  drawFencePost(ctx, x + width * 0.5, y + height - 6, true);

  // Swinging gate bar panel (pivots smoothly upward/aside as it opens)
  const slide = openProgress * (height * 0.45);
  const alpha = Math.max(0.18, 1 - openProgress * 0.75);
  if (openProgress < 0.98) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#A65E3B';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    drawRoundedRectPath(ctx, x + 3, y + 10 - slide * 0.7, width - 6, height - 20 - slide * 0.4, 4);
    ctx.fill();
    ctx.stroke();

    // Decorative gold lock emblem when closed
    if (openProgress < 0.25) {
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.arc(x + width * 0.5, y + height * 0.5, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawHazard(ctx, hazard, time) {
  ctx.save();
  ctx.translate(hazard.x, hazard.y);

  if (hazard.type === 'fox') {
    const facing = hazard.facing < 0 ? -1 : 1;
    const bob = Math.abs(Math.sin(hazard.phase || time * 4)) * 2.5;
    // Contact shadow
    ctx.fillStyle = 'rgba(43, 29, 20, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 8, 22, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(facing, 1);
    ctx.translate(0, -bob);

    // Fluffy white-tipped tail
    ctx.fillStyle = '#D97B48';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-20, -2, 12, 6, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FAF5EA';
    ctx.beginPath();
    ctx.ellipse(-27, -5, 5, 4.2, -0.35, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.fillStyle = '#D97B48';
    ctx.beginPath();
    ctx.ellipse(0, -2, 16, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sleepy head & ears
    ctx.beginPath();
    ctx.ellipse(14, -8, 10, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Ears
    ctx.beginPath();
    ctx.moveTo(8, -14);
    ctx.lineTo(11, -24);
    ctx.lineTo(16, -15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Cute closed sleepy eye
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(16, -9, 3, 0.2, Math.PI - 0.2);
    ctx.stroke();
  } else {
    // Gentle pastel breeze swirl with tiny floating leaves
    const rot = time * 2.2;
    ctx.rotate(rot);
    ctx.strokeStyle = 'rgba(220, 238, 248, 0.85)';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    for (let i = 0; i < 2; i += 1) {
      ctx.rotate(Math.PI);
      ctx.beginPath();
      ctx.arc(0, 0, 16 + i * 4, 0, Math.PI * 1.15);
      ctx.stroke();
    }
    ctx.fillStyle = '#C9DF9A';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(15, 0, 5, 2.8, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawEffects(ctx, effects) {
  if (!effects || effects.length === 0) {
    return;
  }

  for (let i = 0; i < effects.length; i += 1) {
    const ef = effects[i];
    const maxAge = ef.maxAge || 1;
    const progress = clamp((ef.age || 0) / maxAge, 0, 1);
    const fade = 1 - progress;

    ctx.save();
    ctx.translate(ef.x || 0, ef.y || 0);

    if (ef.type === 'fluteRing') {
      const baseR = ef.radius != null ? ef.radius : progress * (ef.maxRadius || 160);
      ctx.globalAlpha = fade * 0.72;
      ctx.strokeStyle = ef.color || GOLD_LIGHT;
      ctx.lineWidth = 4.2 * (1 - progress * 0.5);
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(2, baseR), 0, Math.PI * 2);
      ctx.stroke();

      if (baseR > 24) {
        ctx.globalAlpha = fade * 0.45;
        ctx.strokeStyle = GOLD;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, baseR * 0.72, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (ef.type === 'sheepRipple') {
      const r = ef.radius != null ? ef.radius : 12 + progress * (ef.maxRadius || 58);
      ctx.globalAlpha = fade * 0.78;
      ctx.strokeStyle = ef.color || GOLD_LIGHT;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 0.62, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (ef.type === 'musicNote') {
      const sc = ef.scale || 1;
      const swayX = Math.sin(progress * Math.PI * 3) * 6;
      ctx.translate(swayX, 0);
      ctx.scale(sc, sc);
      ctx.globalAlpha = progress < 0.15 ? progress / 0.15 : fade;

      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.6;
      ctx.lineCap = 'round';
      drawEighthNote(ctx, ef.color || GOLD_LIGHT);
    } else if (ef.type === 'heart') {
      const pop = progress < 0.18 ? 0.5 + (progress / 0.18) * 0.7 : 1.05 - progress * 0.18;
      const sc = (ef.scale || 1) * pop;
      ctx.scale(sc, sc);
      ctx.globalAlpha = progress < 0.12 ? progress / 0.12 : fade;

      strokeHeartPath(ctx, 13);
      ctx.fillStyle = ef.color || '#F5BE58';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = GOLD_LIGHT;
      ctx.globalAlpha *= 0.85;
      ctx.beginPath();
      ctx.arc(-4.2, -3.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (ef.type === 'sparkle') {
      const twinkle = Math.sin(progress * Math.PI);
      const sc = (ef.scale || 1) * (0.45 + twinkle * 0.75);
      ctx.scale(sc, sc);
      ctx.rotate(progress * 0.8);
      ctx.globalAlpha = twinkle;

      strokeFourPointStar(ctx, 10, 3.2);
      ctx.fillStyle = ef.color || GOLD_LIGHT;
      ctx.fill();
      ctx.strokeStyle = GOLD_DEEP;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    } else if (ef.type === 'lantern') {
      const alpha = progress < 0.15 ? progress / 0.15 : fade;
      const sc = ef.scale || 1;
      ctx.scale(sc, sc);
      ctx.globalAlpha = alpha;
      // Soft halo
      ctx.fillStyle = 'rgba(255, 230, 150, 0.45)';
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      // Paper sky lantern body
      ctx.fillStyle = ef.color || '#FFD166';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      drawRoundedRectPath(ctx, -7, -9, 14, 18, 4);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }
}

function drawEighthNote(ctx, fillColor) {
  // Ink halo stem + head + flag
  ctx.beginPath();
  ctx.moveTo(4, 2);
  ctx.lineTo(4, -14);
  ctx.quadraticCurveTo(12, -13, 12, -6);
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.ellipse(0, 3, 5.8, 4.3, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Warm gold fill
  ctx.strokeStyle = fillColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(4, 2);
  ctx.lineTo(4, -14);
  ctx.quadraticCurveTo(12, -13, 12, -6);
  ctx.stroke();

  ctx.fillStyle = fillColor;
  ctx.beginPath();
  ctx.ellipse(0, 3, 4.3, 3, -0.35, 0, Math.PI * 2);
  ctx.fill();
}

function drawAmbient(ctx, ambient, ambientType, time) {
  if (!ambient || ambient.length === 0) {
    return;
  }

  for (let i = 0; i < ambient.length; i += 1) {
    const a = ambient[i];
    const size = a.size || (ambientType === 'fireflies' ? 4.5 : 5.5);
    const phase = a.phase || 0;

    ctx.save();
    ctx.translate(a.x || 0, a.y || 0);

    if (ambientType === 'fireflies') {
      const pulse = 0.45 + 0.55 * Math.sin(time * 2.6 + phase);
      const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, size * 4.2);
      glow.addColorStop(0, `rgba(255, 243, 196, ${0.85 * pulse})`);
      glow.addColorStop(0.45, `rgba(224, 159, 62, ${0.38 * pulse})`);
      glow.addColorStop(1, 'rgba(224, 159, 62, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, size * 4.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFF9E0';
      ctx.globalAlpha = 0.65 + pulse * 0.35;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.55, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Softly flapping storybook butterfly
      const flap = 0.25 + 0.75 * Math.abs(Math.sin(time * 6.5 + phase));
      const tilt = Math.sin(time * 1.4 + phase) * 0.25;
      ctx.rotate(tilt);

      ctx.fillStyle = a.color || GOLD_LIGHT;
      ctx.strokeStyle = 'rgba(43, 29, 20, 0.32)';
      ctx.lineWidth = 0.9;

      // Left wing
      ctx.beginPath();
      ctx.ellipse(-size * 0.55 * flap, -size * 0.15, size * 0.68 * flap, size * 0.52, -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Right wing
      ctx.beginPath();
      ctx.ellipse(size * 0.55 * flap, -size * 0.15, size * 0.68 * flap, size * 0.52, 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Tiny body
      ctx.fillStyle = SHEEP_DARK;
      ctx.beginPath();
      ctx.ellipse(0, 0, 1.1, size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

/**
 * Draws the clamped screen-space off-screen sheep directional hint medallion.
 */
function drawOffscreenHint(ctx, snapshot, viewW, viewH) {
  const hint = snapshot.offscreenHint;
  if (!hint || hint.timer <= 0) {
    return;
  }

  const maxTimer = hint.maxTimer || 3.0;
  const elapsed = maxTimer - hint.timer;
  const fadeIn = clamp(elapsed / 0.18, 0, 1);
  const fadeOut = clamp(hint.timer / 0.6, 0, 1);
  const alpha = Math.min(fadeIn, fadeOut);
  if (alpha <= 0.01) {
    return;
  }

  const cam = snapshot.camera || { x: 0, y: 0 };
  const targetX = hint.x - cam.x;
  const targetY = hint.y - cam.y;

  const shepherd = snapshot.shepherd;
  const originX = shepherd ? clamp(shepherd.x - cam.x, 80, Math.max(80, viewW - 80)) : viewW * 0.5;
  const originY = shepherd ? clamp(shepherd.y - cam.y, 100, Math.max(100, viewH - 80)) : viewH * 0.5;

  const dx = targetX - originX;
  const dy = targetY - originY;
  const angle = Math.atan2(dy, dx);

  const marginLeft = 52;
  const marginRight = 52;
  const marginTop = 82;
  const marginBottom = 52;

  const minX = marginLeft;
  const maxX = Math.max(minX, viewW - marginRight);
  const minY = marginTop;
  const maxY = Math.max(minY, viewH - marginBottom);

  // Project ray onto viewport inset box
  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;
  const halfW = (maxX - minX) * 0.5;
  const halfH = (maxY - minY) * 0.5;

  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  const scaleX = Math.abs(cosA) > 0.001 ? halfW / Math.abs(cosA) : Infinity;
  const scaleY = Math.abs(sinA) > 0.001 ? halfH / Math.abs(sinA) : Infinity;
  const t = Math.min(scaleX, scaleY);

  const px = clamp(cx + cosA * t, minX, maxX);
  const py = clamp(cy + sinA * t, minY, maxY);

  const pulse = 1 + 0.07 * Math.sin((snapshot.time || 0) * 6.4);

  ctx.save();
  ctx.translate(px, py);
  ctx.globalAlpha = alpha;
  ctx.scale(pulse, pulse);

  // Soft outer golden aura
  const aura = ctx.createRadialGradient(0, 0, 12, 0, 0, 38);
  aura.addColorStop(0, 'rgba(255, 243, 209, 0.6)');
  aura.addColorStop(1, 'rgba(224, 159, 62, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, 38, 0, Math.PI * 2);
  ctx.fill();

  // Directional pointer triangle rotated toward target sheep
  ctx.save();
  ctx.rotate(angle);
  ctx.fillStyle = GOLD;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(35, 0);
  ctx.lineTo(19, -11);
  ctx.lineTo(22, 0);
  ctx.lineTo(19, 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Warm golden medallion circle
  ctx.fillStyle = 'rgba(43, 29, 20, 0.22)';
  ctx.beginPath();
  ctx.arc(0, 3, 24, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = GOLD_LIGHT;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, 23, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Inner gold trim ring
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 18.5, 0, Math.PI * 2);
  ctx.stroke();

  // Cute mini fluffy sheep face icon inside medallion
  ctx.fillStyle = WOOL;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -6.5, 6.2, 0, Math.PI * 2);
  ctx.arc(-6, -3.5, 4.5, 0, Math.PI * 2);
  ctx.arc(6, -3.5, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Clean interior wool merge
  ctx.fillStyle = WOOL;
  ctx.beginPath();
  ctx.ellipse(0, -4, 6.5, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mini brown face
  ctx.fillStyle = SHEEP_DARK;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(0, 3.5, 7.6, 6.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tiny ears
  ctx.beginPath();
  ctx.ellipse(-8.5, 1.5, 3.8, 2.2, -0.4, 0, Math.PI * 2);
  ctx.ellipse(8.5, 1.5, 3.8, 2.2, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Friendly eyes
  ctx.fillStyle = WOOL_BRIGHT;
  ctx.beginPath();
  ctx.arc(-2.8, 2.2, 1.35, 0, Math.PI * 2);
  ctx.arc(2.8, 2.2, 1.35, 0, Math.PI * 2);
  ctx.fill();

  // Cute pink nose
  ctx.fillStyle = SHEEP_PINK;
  ctx.beginPath();
  ctx.ellipse(0, 5.4, 1.6, 1.1, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tiny musical note badge at top-right of medallion
  ctx.save();
  ctx.translate(14, -17);
  ctx.scale(0.68, 0.68);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  drawEighthNote(ctx, GOLD);
  ctx.restore();

  ctx.restore();
}

function drawWorldEdgeVignette(ctx, worldW, worldH, isStarlit) {
  const edge = 70;
  const col = isStarlit ? 'rgba(22, 36, 52, 0.45)' : 'rgba(65, 82, 48, 0.22)';

  const top = ctx.createLinearGradient(0, 0, 0, edge);
  top.addColorStop(0, col);
  top.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, worldW, edge);

  const bottom = ctx.createLinearGradient(0, worldH, 0, worldH - edge);
  bottom.addColorStop(0, col);
  bottom.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = bottom;
  ctx.fillRect(0, worldH - edge, worldW, edge);

  const left = ctx.createLinearGradient(0, 0, edge, 0);
  left.addColorStop(0, col);
  left.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = left;
  ctx.fillRect(0, 0, edge, worldH);

  const right = ctx.createLinearGradient(worldW, 0, worldW - edge, 0);
  right.addColorStop(0, col);
  right.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = right;
  ctx.fillRect(worldW - edge, 0, edge, worldH);
}

function buildSortedRenderables(level, shepherd, sheep, gates, switches, hazards, time) {
  const items = [];

  // Sheepfold fence segments split naturally so entities pass cleanly behind/in front
  const sf = level.sheepfold;
  if (sf) {
    const x1 = sf.x;
    const x2 = sf.x + sf.width;
    const y1 = sf.y;
    const y2 = sf.y + sf.height;

    items.push({
      sortY: y1,
      draw(ctx) {
        drawFenceHorizontal(ctx, x1, x2, y1);
      },
    });

    items.push({
      sortY: y2,
      draw(ctx) {
        drawFenceHorizontal(ctx, x1, x2, y2);
      },
    });

    // Left vertical fence subdivided into short spans for smooth 2.5D overlap
    const leftSpans = Math.max(1, Math.round((y2 - y1) / 76));
    for (let i = 0; i < leftSpans; i += 1) {
      const sy1 = y1 + ((y2 - y1) * i) / leftSpans;
      const sy2 = y1 + ((y2 - y1) * (i + 1)) / leftSpans;
      items.push({
        sortY: sy2,
        draw(ctx) {
          drawFenceVerticalSegment(ctx, x1, sy1, sy2, false, false);
        },
      });
    }

    // Right vertical fence split around open gateOpening
    const gate = sf.gateOpening || { min: y1 + 65, max: y2 - 65 };
    if (gate.min > y1) {
      items.push({
        sortY: gate.min,
        draw(ctx) {
          drawFenceVerticalSegment(ctx, x2, y1, gate.min, false, true);
        },
      });
    }
    if (y2 > gate.max) {
      items.push({
        sortY: y2,
        draw(ctx) {
          drawFenceVerticalSegment(ctx, x2, gate.max, y2, true, false);
        },
      });
    }

    if (sf.lanternPos) {
      items.push({
        sortY: sf.lanternPos.y,
        draw(ctx) {
          drawLanternPost(ctx, sf.lanternPos, level.theme === 'starlit', time);
        },
      });
    }
  }

  // Obstacles
  const obstacles = level.obstacles || [];
  for (let i = 0; i < obstacles.length; i += 1) {
    const obs = obstacles[i];
    items.push({
      sortY: obs.y,
      draw(ctx) {
        drawObstacle(ctx, obs, level, time);
      },
    });
  }

  // Wooden gates (animated swinging fence barriers)
  if (Array.isArray(gates)) {
    for (let i = 0; i < gates.length; i += 1) {
      const g = gates[i];
      items.push({
        sortY: g.y + g.height * 0.5,
        draw(ctx) {
          drawWoodenGate(ctx, g);
        },
      });
    }
  }

  // Bell posts (floor switches draw on ground layer)
  if (Array.isArray(switches)) {
    for (let i = 0; i < switches.length; i += 1) {
      const sw = switches[i];
      if (sw.type === 'bell') {
        items.push({
          sortY: sw.y,
          draw(ctx) {
            drawSwitch(ctx, sw, time);
          },
        });
      }
    }
  }

  // Cozy roaming hazards (sleepy fox / gentle breeze)
  if (Array.isArray(hazards)) {
    for (let i = 0; i < hazards.length; i += 1) {
      const h = hazards[i];
      items.push({
        sortY: h.y,
        draw(ctx) {
          drawHazard(ctx, h, time);
        },
      });
    }
  }

  // Sheep
  if (sheep) {
    for (let i = 0; i < sheep.length; i += 1) {
      const s = sheep[i];
      items.push({
        sortY: s.y,
        draw(ctx) {
          drawSheep(ctx, s, time);
        },
      });
    }
  }

  // Shepherd
  if (shepherd) {
    items.push({
      sortY: shepherd.y,
      draw(ctx) {
        drawShepherd(ctx, shepherd, time);
      },
    });
  }

  items.sort((a, b) => a.sortY - b.sortY);
  return items;
}

/**
 * Creates a high-DPI 2D storybook canvas renderer.
 */
export function createRenderer(canvas) {
  if (!canvas || typeof canvas.getContext !== 'function') {
    throw new Error('createRenderer requires a valid HTMLCanvasElement');
  }

  const ctx = canvas.getContext('2d');
  let dpr = 1;
  let viewW = 960;
  let viewH = 600;

  const decorCache = new WeakMap();

  let lightCanvas = null;
  let lightCtx = null;
  let lightW = 0;
  let lightH = 0;

  function ensureLightCanvas(cssW, cssH) {
    if (typeof document === 'undefined') {
      return false;
    }
    if (!lightCanvas) {
      lightCanvas = document.createElement('canvas');
      lightCtx = lightCanvas.getContext('2d');
    }
    if (!lightCtx) {
      return false;
    }
    const targetW = Math.max(1, Math.round(cssW));
    const targetH = Math.max(1, Math.round(cssH));
    if (lightW !== targetW || lightH !== targetH) {
      lightCanvas.width = targetW;
      lightCanvas.height = targetH;
      lightW = targetW;
      lightH = targetH;
    }
    return true;
  }

  function resize(cssWidth, cssHeight) {
    const safeW = Math.max(1, Number(cssWidth) || 960);
    const safeH = Math.max(1, Number(cssHeight) || 600);
    const rawDpr = typeof window !== 'undefined' && window.devicePixelRatio ? window.devicePixelRatio : 1;
    dpr = Math.min(Math.max(1, rawDpr), 2);
    viewW = safeW;
    viewH = safeH;

    canvas.width = Math.max(1, Math.round(safeW * dpr));
    canvas.height = Math.max(1, Math.round(safeH * dpr));
    if (canvas.style) {
      canvas.style.width = `${safeW}px`;
      canvas.style.height = `${safeH}px`;
    }
    if (ctx.setTransform) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function getDecor(level) {
    let cached = decorCache.get(level);
    if (!cached) {
      cached = buildWorldDecor(level);
      decorCache.set(level, cached);
    }
    return cached;
  }

  function punchLightPool(lctx, sx, sy, radius, strength = 1) {
    if (radius <= 0) {
      return;
    }
    const grad = lctx.createRadialGradient(sx, sy, radius * 0.08, sx, sy, radius);
    grad.addColorStop(0, `rgba(0, 0, 0, ${clamp(strength, 0, 1)})`);
    grad.addColorStop(0.55, `rgba(0, 0, 0, ${clamp(strength * 0.68, 0, 1)})`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    lctx.fillStyle = grad;
    lctx.beginPath();
    lctx.arc(sx, sy, radius, 0, Math.PI * 2);
    lctx.fill();
  }

  function drawStarlitOverlay(snapshot, cam, time) {
    const level = snapshot.level;
    const decor = getDecor(level);

    if (ensureLightCanvas(viewW, viewH)) {
      const duskAlpha = clamp(Number(level.twilightStrength) || 0.56, 0.35, 0.82);
      lightCtx.save();
      lightCtx.globalCompositeOperation = 'source-over';
      lightCtx.clearRect(0, 0, lightW, lightH);
      lightCtx.fillStyle = `rgba(24, 40, 58, ${duskAlpha})`;
      lightCtx.fillRect(0, 0, lightW, lightH);

      lightCtx.globalCompositeOperation = 'destination-out';

      // Crisp warm lantern pool around shepherd
      if (snapshot.shepherd) {
        const pulse = 1 + 0.025 * Math.sin(time * 3.1);
        punchLightPool(
          lightCtx,
          snapshot.shepherd.x - cam.x,
          snapshot.shepherd.y - 24 - cam.y,
          (duskAlpha > 0.62 ? 255 : 230) * pulse,
          0.99
        );
      }

      // Switches & bells shimmer softly through twilight
      const swList = snapshot.switches || [];
      for (let i = 0; i < swList.length; i += 1) {
        punchLightPool(lightCtx, swList[i].x - cam.x, swList[i].y - cam.y, 118, 0.88);
      }

      // Cozy beacon around sheepfold lantern
      const lantern = level.sheepfold && level.sheepfold.lanternPos;
      if (lantern) {
        const pulse = 1 + 0.04 * Math.sin(time * 4.5);
        punchLightPool(lightCtx, lantern.x - cam.x, lantern.y - 34 - cam.y, 215 * pulse, 0.96);
      }

      // Soft gentle glow around bridges so crossings remain unmistakably clear
      const bridges = level.bridges || [];
      for (let i = 0; i < bridges.length; i += 1) {
        const b = bridges[i];
        punchLightPool(
          lightCtx,
          b.x + b.width * 0.5 - cam.x,
          b.y + b.height * 0.5 - cam.y,
          125,
          0.65
        );
      }

      // Soft glows around sheep (following brightest, lost gentle shimmer, safe cozy rest)
      const sheep = snapshot.sheep || [];
      for (let i = 0; i < sheep.length; i += 1) {
        const s = sheep[i];
        const sx = s.x - cam.x;
        const sy = s.y - 12 - cam.y;
        if (s.state === 'following') {
          punchLightPool(lightCtx, sx, sy, 112, 0.85);
        } else if (s.state === 'lost') {
          const shimmer = 1 + 0.06 * Math.sin(time * 2.4 + i);
          punchLightPool(lightCtx, sx, sy, 92 * shimmer, 0.72);
        } else {
          punchLightPool(lightCtx, sx, sy, 78, 0.65);
        }
      }

      lightCtx.restore();

      // Composite calm dusk mask over world
      ctx.save();
      ctx.drawImage(lightCanvas, 0, 0, viewW, viewH);
      ctx.restore();
    }

    // Subtle warm amber light tints over shepherd & sheepfold lantern
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (snapshot.shepherd) {
      const sx = snapshot.shepherd.x - cam.x;
      const sy = snapshot.shepherd.y - 24 - cam.y;
      const grad = ctx.createRadialGradient(sx, sy, 10, sx, sy, 165);
      grad.addColorStop(0, 'rgba(255, 226, 158, 0.19)');
      grad.addColorStop(0.5, 'rgba(224, 159, 62, 0.09)');
      grad.addColorStop(1, 'rgba(224, 159, 62, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, 165, 0, Math.PI * 2);
      ctx.fill();
    }

    const lantern = level.sheepfold && level.sheepfold.lanternPos;
    if (lantern) {
      const lx = lantern.x - cam.x;
      const ly = lantern.y - 34 - cam.y;
      const grad = ctx.createRadialGradient(lx, ly, 8, lx, ly, 160);
      grad.addColorStop(0, 'rgba(255, 234, 175, 0.25)');
      grad.addColorStop(0.55, 'rgba(224, 159, 62, 0.11)');
      grad.addColorStop(1, 'rgba(224, 159, 62, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(lx, ly, 160, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Gentle twinkling stars along the very top vignette corners
    ctx.save();
    for (let i = 0; i < decor.stars.length; i += 1) {
      const st = decor.stars[i];
      const twinkle = 0.4 + 0.6 * Math.sin(time * st.twinkleSpeed + st.phase);
      ctx.fillStyle = GOLD_LIGHT;
      ctx.globalAlpha = 0.35 + twinkle * 0.5;
      ctx.save();
      ctx.translate(st.nx * viewW, st.ny * viewH);
      strokeFourPointStar(ctx, st.size * (1.2 + twinkle * 0.5), st.size * 0.38);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawDayAtmosphere(theme) {
    ctx.save();
    if (theme === 'brook') {
      // Soft cool morning mist along top-right corner
      const mist = ctx.createRadialGradient(viewW * 0.85, 0, 20, viewW * 0.85, 0, viewW * 0.5);
      mist.addColorStop(0, 'rgba(214, 234, 246, 0.16)');
      mist.addColorStop(1, 'rgba(214, 234, 246, 0)');
      ctx.fillStyle = mist;
      ctx.fillRect(0, 0, viewW, viewH);
    } else {
      // Warm gentle golden sunlight wash from top-left storybook corner
      const sun = ctx.createRadialGradient(0, 0, 20, 0, 0, viewW * 0.58);
      sun.addColorStop(0, 'rgba(255, 243, 209, 0.18)');
      sun.addColorStop(0.6, 'rgba(255, 243, 209, 0.06)');
      sun.addColorStop(1, 'rgba(255, 243, 209, 0)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, viewW, viewH);
    }

    // Subtle warm storybook parchment corner frame
    const vig = ctx.createRadialGradient(
      viewW * 0.5,
      viewH * 0.5,
      Math.min(viewW, viewH) * 0.38,
      viewW * 0.5,
      viewH * 0.5,
      Math.max(viewW, viewH) * 0.72
    );
    vig.addColorStop(0, 'rgba(43, 29, 20, 0)');
    vig.addColorStop(1, 'rgba(43, 29, 20, 0.1)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.restore();
  }

  function render(snapshot) {
    if (!snapshot || !snapshot.level) {
      return;
    }

    const level = snapshot.level;
    const palette = getPalette(level);
    const theme = level.theme || 'meadow';
    const isStarlit = theme === 'starlit';
    const time = snapshot.time || 0;
    const cam = snapshot.camera || { x: 0, y: 0 };
    const worldW = (level.world && level.world.width) || 1600;
    const worldH = (level.world && level.world.height) || 1100;
    const decor = getDecor(level);

    // Sync view dimensions if snapshot viewport differs slightly before ResizeObserver fires
    const activeW = snapshot.viewport && snapshot.viewport.width ? snapshot.viewport.width : viewW;
    const activeH = snapshot.viewport && snapshot.viewport.height ? snapshot.viewport.height : viewH;
    if (activeW > 0 && activeH > 0) {
      viewW = activeW;
      viewH = activeH;
    }

    // 1. Base viewport clear
    ctx.save();
    ctx.fillStyle = isStarlit ? DUSK_DEEP : palette.grassBase;
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.restore();

    // 2. World space layers
    ctx.save();
    ctx.translate(-cam.x, -cam.y);

    // Meadow base fill
    ctx.fillStyle = palette.grassBase;
    ctx.fillRect(0, 0, worldW, worldH);

    // Soft alternating watercolor grass ellipses
    for (let i = 0; i < decor.grassPatches.length; i += 1) {
      const gp = decor.grassPatches[i];
      ctx.save();
      ctx.translate(gp.x, gp.y);
      ctx.rotate(gp.rot);
      ctx.fillStyle = gp.alt ? palette.grassAlt : palette.grassDeep;
      ctx.globalAlpha = gp.alpha;
      ctx.beginPath();
      ctx.ellipse(0, 0, gp.rx, gp.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Subtle warm parchment paper-grain stipple dots
    for (let i = 0; i < decor.grainDots.length; i += 1) {
      const gd = decor.grainDots[i];
      ctx.fillStyle = gd.light ? WOOL : INK;
      ctx.globalAlpha = gd.alpha;
      ctx.beginPath();
      ctx.arc(gd.x, gd.y, gd.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Terrain zones (hills, meadow patches, flower patches)
    drawTerrainZones(ctx, level, decor, palette);

    // Paths
    drawPaths(ctx, level, decor, palette);

    // Mud & tall grass slow zones
    drawSlowZones(ctx, level, time);

    // Streams
    drawStreams(ctx, level, decor, palette, time);

    // Wooden bridges, stepping stones & plank detours
    drawBridges(ctx, level);

    // Ground floor switches
    const swList = snapshot.switches || [];
    for (let i = 0; i < swList.length; i += 1) {
      if (swList[i].type !== 'bell') {
        drawSwitch(ctx, swList[i], time);
      }
    }

    // Swaying grass tufts & wildflowers
    drawGrassAndFlowers(ctx, decor, level, time);

    // Sheepfold golden straw floor & welcome mat
    drawSheepfoldFloor(ctx, level.sheepfold, decor, snapshot.counts, time);

    // Soft world boundary framing
    drawWorldEdgeVignette(ctx, worldW, worldH, isStarlit);

    // 3. Y-sorted entities (fences, gates, bells, hazards, lantern, obstacles, sheep, shepherd)
    const renderables = buildSortedRenderables(
      level,
      snapshot.shepherd,
      snapshot.sheep,
      snapshot.gates,
      snapshot.switches,
      snapshot.hazards,
      time
    );
    for (let i = 0; i < renderables.length; i += 1) {
      renderables[i].draw(ctx);
    }

    // 4. Effects layer (above entities)
    drawEffects(ctx, snapshot.effects);

    // 5. Ambient life (butterflies / fireflies)
    drawAmbient(ctx, snapshot.ambient, level.ambientType || 'butterflies', time);

    ctx.restore(); // end world space

    // 6. Lighting / atmosphere layer
    if (isStarlit) {
      drawStarlitOverlay(snapshot, cam, time);
    } else {
      drawDayAtmosphere(theme);
    }

    // 7. Screen-space off-screen directional pointer
    drawOffscreenHint(ctx, snapshot, viewW, viewH);
  }

  return {
    resize,
    render,
    drawShepherd,
    drawSheep,
  };
}
