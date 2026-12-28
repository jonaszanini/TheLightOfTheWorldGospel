/**
 * Live storybook minimap renderer for "The Good Shepherd's Path".
 * Caches static world terrain onto an offscreen canvas per level for silky 60 FPS
 * even on grand 3840x2460 maps, then overlays live sheep, gates, switches,
 * shepherd marker, and the translucent camera viewport rectangle.
 */

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function createMinimapRenderer(canvas) {
  if (!canvas || typeof canvas.getContext !== 'function') {
    throw new Error('createMinimapRenderer requires a valid HTMLCanvasElement');
  }

  const ctx = canvas.getContext('2d');
  let dpr = 1;
  let cssW = 200;
  let cssH = 128;

  // Cache static base layer keyed by level object + rounded dimensions
  const baseCache = new WeakMap();

  function resize(width, height) {
    cssW = Math.max(80, Math.round(Number(width) || 200));
    cssH = Math.max(50, Math.round(Number(height) || 128));
    const rawDpr = typeof window !== 'undefined' && window.devicePixelRatio ? window.devicePixelRatio : 1;
    dpr = Math.min(Math.max(1, rawDpr), 2);
    canvas.width = Math.max(1, Math.round(cssW * dpr));
    canvas.height = Math.max(1, Math.round(cssH * dpr));
    if (canvas.style) {
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
    }
    if (ctx.setTransform) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function getStaticLayer(level) {
    const existing = baseCache.get(level);
    if (existing && existing.w === cssW && existing.h === cssH) {
      return existing.canvas;
    }
    if (typeof document === 'undefined') {
      return null;
    }

    const off = document.createElement('canvas');
    off.width = Math.max(1, Math.round(cssW * dpr));
    off.height = Math.max(1, Math.round(cssH * dpr));
    const octx = off.getContext('2d');
    if (!octx) {
      return null;
    }
    octx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const worldW = level?.world?.width || 1600;
    const worldH = level?.world?.height || 1100;
    const sx = cssW / worldW;
    const sy = cssH / worldH;
    const palette = level.palette || {};

    // Soft meadow base
    octx.fillStyle = palette.grassBase || '#8AA678';
    octx.fillRect(0, 0, cssW, cssH);

    // Subtle twilight tint on starlit maps so minimap matches atmosphere
    if (level.theme === 'starlit') {
      octx.fillStyle = 'rgba(28, 46, 66, 0.34)';
      octx.fillRect(0, 0, cssW, cssH);
    }

    // Gentle hill silhouettes
    const zones = level.terrainZones || [];
    for (let i = 0; i < zones.length; i += 1) {
      const z = zones[i];
      if (z.type !== 'hill' && z.type !== 'meadowPatch') {
        continue;
      }
      octx.fillStyle = z.color || 'rgba(107, 128, 88, 0.25)';
      octx.beginPath();
      octx.ellipse(z.x * sx, z.y * sy, Math.max(2, z.rx * sx), Math.max(2, z.ry * sy), 0, 0, Math.PI * 2);
      octx.fill();
    }

    // Mud & tall grass slow zones
    const slowZones = level.slowZones || [];
    for (let i = 0; i < slowZones.length; i += 1) {
      const z = slowZones[i];
      octx.fillStyle = z.type === 'mud' ? 'rgba(116, 82, 54, 0.65)' : 'rgba(84, 114, 62, 0.55)';
      octx.beginPath();
      octx.ellipse(z.x * sx, z.y * sy, Math.max(3, z.rx * sx), Math.max(2, z.ry * sy), 0, 0, Math.PI * 2);
      octx.fill();
    }

    // Paths (border + cream fill)
    const paths = level.paths || [];
    octx.lineCap = 'round';
    octx.lineJoin = 'round';
    for (let pass = 0; pass < 2; pass += 1) {
      for (let i = 0; i < paths.length; i += 1) {
        const p = paths[i];
        const pts = p.points || [];
        if (pts.length < 2) {
          continue;
        }
        const lw = Math.max(2, (p.width || 72) * Math.min(sx, sy));
        octx.strokeStyle =
          pass === 0 ? 'rgba(43, 29, 20, 0.22)' : level.theme === 'starlit' ? '#CBBDA0' : '#E8D8B9';
        octx.lineWidth = pass === 0 ? lw + 1.5 : lw;
        octx.beginPath();
        octx.moveTo(pts[0].x * sx, pts[0].y * sy);
        for (let j = 1; j < pts.length; j += 1) {
          octx.lineTo(pts[j].x * sx, pts[j].y * sy);
        }
        octx.stroke();
      }
    }

    // Rivers / streams
    const streams = level.streams || [];
    for (let i = 0; i < streams.length; i += 1) {
      const s = streams[i];
      const pts = s.points || [];
      if (pts.length < 2) {
        continue;
      }
      octx.strokeStyle = palette.water || '#5D8AA8';
      octx.lineWidth = Math.max(3.5, (s.width || 92) * Math.min(sx, sy));
      octx.beginPath();
      octx.moveTo(pts[0].x * sx, pts[0].y * sy);
      for (let j = 1; j < pts.length; j += 1) {
        octx.lineTo(pts[j].x * sx, pts[j].y * sy);
      }
      octx.stroke();
    }

    // Bridges, stepping stones, and plank walkways
    const bridges = level.bridges || [];
    for (let i = 0; i < bridges.length; i += 1) {
      const b = bridges[i];
      const bx = b.x * sx;
      const by = b.y * sy;
      const bw = Math.max(4, b.width * sx);
      const bh = Math.max(3, b.height * sy);
      if (b.style === 'stones') {
        octx.fillStyle = '#B8B2A6';
      } else if (b.style === 'plank') {
        octx.fillStyle = '#B38652';
      } else {
        octx.fillStyle = '#9D6B3F';
      }
      octx.fillRect(bx, by, bw, bh);
      octx.strokeStyle = '#2B1D14';
      octx.lineWidth = 0.7;
      octx.strokeRect(bx, by, bw, bh);
    }

    // Subtle tree dot silhouettes for geographic landmarks
    const obstacles = level.obstacles || [];
    for (let i = 0; i < obstacles.length; i += 1) {
      const o = obstacles[i];
      if (o.type === 'rock') {
        continue;
      }
      octx.fillStyle = o.type === 'pine' ? 'rgba(42, 68, 48, 0.55)' : 'rgba(68, 96, 56, 0.5)';
      octx.beginPath();
      octx.arc(o.x * sx, o.y * sy, Math.max(1.2, (o.radius || 22) * sx * 0.9), 0, Math.PI * 2);
      octx.fill();
    }

    baseCache.set(level, { w: cssW, h: cssH, canvas: off });
    return off;
  }

  function render(snapshot) {
    if (!snapshot || !snapshot.level) {
      return;
    }

    const level = snapshot.level;
    const worldW = level.world?.width || 1600;
    const worldH = level.world?.height || 1100;
    const sx = cssW / worldW;
    const sy = cssH / worldH;
    const time = snapshot.time || 0;

    ctx.save();
    ctx.clearRect(0, 0, cssW, cssH);

    // 1. Static cached terrain base
    const base = getStaticLayer(level);
    if (base) {
      ctx.drawImage(base, 0, 0, cssW, cssH);
    } else {
      ctx.fillStyle = level.palette?.grassBase || '#8AA678';
      ctx.fillRect(0, 0, cssW, cssH);
    }

    // 2. Sheepfold pen as a glowing warm-gold square
    const fold = level.sheepfold;
    if (fold) {
      const fx = fold.x * sx;
      const fy = fold.y * sy;
      const fw = Math.max(8, fold.width * sx);
      const fh = Math.max(8, fold.height * sy);

      const pulse = 0.25 + 0.14 * Math.sin(time * 3.0);
      ctx.fillStyle = `rgba(255, 243, 209, ${pulse})`;
      ctx.fillRect(fx - 3, fy - 3, fw + 6, fh + 6);

      ctx.fillStyle = '#E6B85C';
      ctx.fillRect(fx, fy, fw, fh);
      ctx.strokeStyle = '#2B1D14';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(fx, fy, fw, fh);
    }

    // 3. Wooden gates & switches/bells
    const gates = snapshot.gates || [];
    for (let i = 0; i < gates.length; i += 1) {
      const g = gates[i];
      const gx = g.x * sx;
      const gy = g.y * sy;
      const gw = Math.max(2.5, g.width * sx);
      const gh = Math.max(3, g.height * sy);
      if (g.open) {
        ctx.fillStyle = 'rgba(127, 176, 105, 0.55)';
        ctx.fillRect(gx, gy, gw, gh);
      } else {
        ctx.fillStyle = '#B85D3B';
        ctx.fillRect(gx, gy, gw, gh);
        ctx.strokeStyle = '#2B1D14';
        ctx.lineWidth = 0.9;
        ctx.strokeRect(gx, gy, gw, gh);
      }
    }

    const switches = snapshot.switches || [];
    for (let i = 0; i < switches.length; i += 1) {
      const sw = switches[i];
      ctx.fillStyle = sw.active ? '#7FB069' : '#FFD166';
      ctx.strokeStyle = '#2B1D14';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(sw.x * sx, sw.y * sy, sw.active ? 2.4 : 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 4. Optional cozy roaming hazards (very soft peach/lavender dot)
    const hazards = snapshot.hazards || [];
    for (let i = 0; i < hazards.length; i += 1) {
      const h = hazards[i];
      ctx.fillStyle = h.type === 'fox' ? '#D97B48' : '#DCE7F0';
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(h.x * sx, h.y * sy, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // 5. Sheep markers
    const sheep = snapshot.sheep || [];
    const pulseWave = 0.5 + 0.5 * Math.sin(time * 4.2);
    for (let i = 0; i < sheep.length; i += 1) {
      const lamb = sheep[i];
      const lx = lamb.x * sx;
      const ly = lamb.y * sy;

      if (lamb.state === 'safe') {
        ctx.fillStyle = '#5E8E4C';
        ctx.beginPath();
        ctx.arc(lx, ly, 1.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (lamb.state === 'following') {
        ctx.fillStyle = '#FFF3D1';
        ctx.strokeStyle = '#2B1D14';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(lx, ly, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        const isMovingOrSpecial =
          lamb.behavior === 'wander' ||
          lamb.behavior === 'shy' ||
          lamb.startledTimer > 0;
        const radius = lamb.isGoldenLamb ? 3.5 + pulseWave * 1.1 : 2.6 + pulseWave * 0.85;

        if (lamb.isGoldenLamb) {
          ctx.fillStyle = 'rgba(224, 159, 62, 0.45)';
          ctx.beginPath();
          ctx.arc(lx, ly, radius + 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFD166';
        } else if (lamb.startledTimer > 0 || (isMovingOrSpecial && lamb.behavior === 'shy')) {
          ctx.fillStyle = '#F4B942';
        } else if (isMovingOrSpecial) {
          ctx.fillStyle = '#FCE6A4';
        } else {
          ctx.fillStyle = '#FFFFFF';
        }

        ctx.strokeStyle = '#2B1D14';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(lx, ly, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // 6. Camera viewport frame rectangle
    const cam = snapshot.camera || { x: 0, y: 0 };
    const vp = snapshot.viewport || { width: 960, height: 600 };
    const vx = clamp(cam.x * sx, 0, cssW);
    const vy = clamp(cam.y * sy, 0, cssH);
    const vw = clamp(vp.width * sx, 8, cssW - vx);
    const vh = clamp(vp.height * sy, 8, cssH - vy);

    drawRoundedRect(ctx, vx + 0.5, vy + 0.5, Math.max(4, vw - 1), Math.max(4, vh - 1), 3);
    ctx.fillStyle = 'rgba(255, 243, 209, 0.14)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 243, 209, 0.95)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // 7. Bright animated shepherd dot
    const sh = snapshot.shepherd;
    if (sh) {
      const hx = sh.x * sx;
      const hy = sh.y * sy;
      const halo = 5.4 + 1.8 * Math.sin(time * 5.0);

      ctx.fillStyle = 'rgba(255, 243, 209, 0.45)';
      ctx.beginPath();
      ctx.arc(hx, hy, halo, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#C94F35';
      ctx.strokeStyle = '#FAF5EA';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(hx, hy, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  return {
    resize,
    render,
  };
}
