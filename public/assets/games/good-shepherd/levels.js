/**
 * Data-driven 20-level catalog for "The Good Shepherd's Path" (Luke 15:4-6, NIrV).
 * Organized into 4 themed chapters of 5 levels each.
 * Zero external assets or network requests.
 *
 * Levels 1-3 preserve the original tutorial layouts verbatim.
 * Levels 4-20 expand smoothly from Medium (1.4x-1.6x) to Large (1.8x-2.2x)
 * to Grand (2.4x-3.0x) scrollable maps introducing wandering sheep, shy sheep,
 * river splits, stepping stones, wooden gates & switches/bells, muddy & tall-grass
 * patches with plank detours, twilight lantern ambiance with firefly hints,
 * big-flock Flute management, gentle sleepy-fox / breeze patrols, and the Level 20
 * Grand Starlight Finale with the golden-collared lost lamb.
 */

export const CHAPTERS = [
  {
    id: 1,
    slug: 'sunny-meadow',
    name: 'Sunny Meadow',
    subtitle: 'Learn the Path',
    description: 'Warm sunlit hills, gentle brooks, and your first wandering lambs.',
    theme: 'meadow',
    accent: '#8AA678',
    levels: [1, 2, 3, 4, 5],
  },
  {
    id: 2,
    slug: 'whispering-creek',
    name: 'Whispering Creek',
    subtitle: 'Flute & Gates',
    description: 'Calm shy lambs with your Flute, cross forked creeks, and ring gate bells.',
    theme: 'brook',
    accent: '#5D8AA8',
    levels: [6, 7, 8, 9, 10],
  },
  {
    id: 3,
    slug: 'pinewood-hills',
    name: 'Pinewood Hills',
    subtitle: 'Mud & Twilight',
    description: 'Take wooden plank detours, follow switchbacks, and shine your lantern at dusk.',
    theme: 'pinewood',
    accent: '#5A7656',
    levels: [11, 12, 13, 14, 15],
  },
  {
    id: 4,
    slug: 'starlight-valley',
    name: 'Starlight Valley',
    subtitle: 'Grand Flocks',
    description: 'Guide big flocks across twin islands, sleepy foxes, and the Starlight Finale.',
    theme: 'starlit',
    accent: '#355570',
    levels: [16, 17, 18, 19, 20],
  },
];

const VERSE_DEFAULT = {
  text: 'He goes after the lost sheep until he finds it.',
  reference: 'Luke 15:4 (NIrV)',
};

const PALETTES = {
  meadow: {
    grassBase: '#8AA678',
    grassAlt: '#7D996B',
    grassDeep: '#6B8058',
    path: '#E5D3B3',
    pathBorder: '#CBB48E',
    water: '#5D8AA8',
    waterHighlight: '#90B8D4',
    twilightTint: null,
  },
  brook: {
    grassBase: '#86A47A',
    grassAlt: '#77956D',
    grassDeep: '#627E5B',
    path: '#E7D6B7',
    pathBorder: '#C7B08A',
    water: '#5D8AA8',
    waterHighlight: '#90B8D4',
    twilightTint: null,
  },
  pinewood: {
    grassBase: '#78966D',
    grassAlt: '#68875E',
    grassDeep: '#516B4A',
    path: '#DECBA9',
    pathBorder: '#BDAA86',
    water: '#4F7D9B',
    waterHighlight: '#85B1CF',
    twilightTint: null,
  },
  starlit: {
    grassBase: '#688269',
    grassAlt: '#58725E',
    grassDeep: '#355570',
    path: '#CFC2A8',
    pathBorder: '#A99B82',
    water: '#466D8A',
    waterHighlight: '#7FA9C9',
    twilightTint: 'rgba(36, 59, 79, 0.46)',
  },
};

const LAMB_NAMES = [
  'Woolly',
  'Clover',
  'Bramble',
  'Pip',
  'Daisy',
  'Willow',
  'Pebble',
  'Luma',
  'Cloud',
  'Starry',
  'Juniper',
  'Moss',
  'Acorn',
  'Maple',
  'Buttercup',
  'Fern',
  'Puffin',
  'Honey',
  'Marigold',
  'Thistle',
  'Meadow',
  'Sunny',
  'Cedar',
  'Birch',
];

function seededRandom(seed) {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function pointToSegmentDist(px, py, ax, ay, bx, by) {
  const abx = bx - ax;
  const aby = by - ay;
  const lenSq = abx * abx + aby * aby;
  if (lenSq <= 0.0001) {
    return Math.hypot(px - ax, py - ay);
  }
  const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / lenSq));
  return Math.hypot(px - (ax + abx * t), py - (ay + aby * t));
}

function polylineDist(px, py, points) {
  let min = Infinity;
  for (let i = 0; i < points.length - 1; i += 1) {
    const d = pointToSegmentDist(px, py, points[i].x, points[i].y, points[i + 1].x, points[i + 1].y);
    if (d < min) {
      min = d;
    }
  }
  return min;
}

function rectDist(px, py, rect) {
  const cx = Math.max(rect.x, Math.min(px, rect.x + rect.width));
  const cy = Math.max(rect.y, Math.min(py, rect.y + rect.height));
  return Math.hypot(px - cx, py - cy);
}

function makeSheepfold(x, y, large = false) {
  const width = large ? 260 : 228;
  const height = large ? 268 : 236;
  const midY = y + height * 0.5;
  const gateHalf = 56;
  const restSpots = [];
  const cols = 3;
  const rows = 4;
  const startX = x + 46;
  const startY = y + 48;
  const stepX = large ? 74 : 64;
  const stepY = large ? 58 : 50;

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      restSpots.push({
        x: Math.round(startX + c * stepX + (r % 2 === 1 ? 8 : 0)),
        y: Math.round(startY + r * stepY),
      });
    }
  }

  return {
    x,
    y,
    width,
    height,
    gateSide: 'right',
    gateOpening: { min: Math.round(midY - gateHalf), max: Math.round(midY + gateHalf) },
    deliveryZone: { x: x - 4, y: y - 4, width: width + 44, height: height + 8 },
    lanternPos: { x: x + width + 6, y: Math.round(midY - gateHalf - 12) },
    restSpots,
  };
}

/**
 * Generates cozy decorative obstacles (trees, pines, bushes, rocks) strictly clear
 * of every path, stream, bridge, gate, switch, sheepfold, slow zone, spawn, patrol,
 * and hazard loop so children never get blocked or snagged.
 */
function populateScenery(config) {
  const {
    id,
    world,
    theme,
    sheepfold,
    shepherdStart,
    paths = [],
    streams = [],
    bridges = [],
    gates = [],
    switches = [],
    slowZones = [],
    hazards = [],
    sheepSpawns = [],
    count = 36,
    berryChance = 0.35,
  } = config;

  const rng = seededRandom(id * 9973 + 421);
  const obstacles = [];
  const terrainZones = [...(config.terrainZones || [])];

  const isClear = (x, y, radius) => {
    if (x < 95 || x > world.width - 95 || y < 95 || y > world.height - 95) {
      return false;
    }
    if (Math.hypot(x - shepherdStart.x, y - shepherdStart.y) < radius + 125) {
      return false;
    }
    if (rectDist(x, y, sheepfold.deliveryZone) < radius + 108) {
      return false;
    }
    for (let i = 0; i < paths.length; i += 1) {
      const p = paths[i];
      if (polylineDist(x, y, p.points) < (p.width || 72) * 0.5 + radius + 34) {
        return false;
      }
    }
    for (let i = 0; i < streams.length; i += 1) {
      const s = streams[i];
      if (polylineDist(x, y, s.points) < (s.width || 92) * 0.5 + radius + 44) {
        return false;
      }
    }
    for (let i = 0; i < bridges.length; i += 1) {
      if (rectDist(x, y, bridges[i]) < radius + 95) {
        return false;
      }
    }
    for (let i = 0; i < gates.length; i += 1) {
      if (rectDist(x, y, gates[i]) < radius + 92) {
        return false;
      }
    }
    for (let i = 0; i < switches.length; i += 1) {
      if (Math.hypot(x - switches[i].x, y - switches[i].y) < radius + 110) {
        return false;
      }
    }
    for (let i = 0; i < slowZones.length; i += 1) {
      const z = slowZones[i];
      const nx = (x - z.x) / (z.rx + radius + 24);
      const ny = (y - z.y) / (z.ry + radius + 24);
      if (nx * nx + ny * ny < 1) {
        return false;
      }
    }
    for (let i = 0; i < hazards.length; i += 1) {
      if (polylineDist(x, y, hazards[i].patrolPath) < radius + 82) {
        return false;
      }
    }
    for (let i = 0; i < sheepSpawns.length; i += 1) {
      const sp = sheepSpawns[i];
      if (Math.hypot(x - sp.x, y - sp.y) < radius + 108) {
        return false;
      }
      if (Array.isArray(sp.patrolPath) && sp.patrolPath.length >= 2) {
        if (polylineDist(x, y, sp.patrolPath) < radius + 92) {
          return false;
        }
      }
    }
    for (let i = 0; i < obstacles.length; i += 1) {
      const o = obstacles[i];
      if (Math.hypot(x - o.x, y - o.y) < radius + o.radius + 78) {
        return false;
      }
    }
    return true;
  };

  let attempts = 0;
  const maxAttempts = count * 65;
  while (obstacles.length < count && attempts < maxAttempts) {
    attempts += 1;
    const x = Math.round(105 + rng() * (world.width - 210));
    const y = Math.round(105 + rng() * (world.height - 210));
    const roll = rng();

    let type = 'tree';
    let radius = 25;
    let visualRadius = 54;
    let hasBerries = false;

    if (theme === 'pinewood' || theme === 'starlit') {
      if (roll < 0.52) {
        type = 'pine';
        radius = 24;
        visualRadius = 50;
      } else if (roll < 0.72) {
        type = 'bush';
        radius = 22;
        visualRadius = 36;
        hasBerries = rng() < berryChance;
      } else if (roll < 0.88) {
        type = 'rock';
        radius = 24;
        visualRadius = 34;
      } else {
        type = 'tree';
        radius = 26;
        visualRadius = 54;
      }
    } else if (roll < 0.48) {
      type = 'tree';
      radius = 26;
      visualRadius = 55;
    } else if (roll < 0.76) {
      type = 'bush';
      radius = 22;
      visualRadius = 36;
      hasBerries = rng() < berryChance;
    } else {
      type = 'rock';
      radius = 24;
      visualRadius = 34;
    }

    if (!isClear(x, y, radius)) {
      continue;
    }

    const obs = {
      id: `l${id}-o${obstacles.length + 1}`,
      type,
      x,
      y,
      radius,
      visualRadius,
    };
    if (hasBerries) {
      obs.hasBerries = true;
    }
    obstacles.push(obs);
  }

  // Add soft decorative hills, meadow patches, and wildflower patches
  const flowerColors =
    theme === 'starlit'
      ? ['#D7D2B0', '#CBD4DF', '#E5DCBE']
      : ['#F2E8B6', '#F4D8CE', '#E9E2C3', '#E8DCE8'];
  const zoneTarget = Math.max(10, Math.round((world.width * world.height) / 360000));
  for (let i = 0; i < zoneTarget; i += 1) {
    const zx = Math.round(180 + rng() * (world.width - 360));
    const zy = Math.round(160 + rng() * (world.height - 320));
    const zRoll = rng();
    if (zRoll < 0.35) {
      terrainZones.push({
        type: 'hill',
        x: zx,
        y: zy,
        rx: Math.round(160 + rng() * 110),
        ry: Math.round(105 + rng() * 65),
        color:
          theme === 'starlit'
            ? 'rgba(53, 85, 112, 0.28)'
            : theme === 'pinewood'
              ? 'rgba(65, 92, 60, 0.24)'
              : 'rgba(107, 128, 88, 0.22)',
      });
    } else if (zRoll < 0.72) {
      terrainZones.push({
        type: 'meadowPatch',
        x: zx,
        y: zy,
        rx: Math.round(115 + rng() * 85),
        ry: Math.round(75 + rng() * 55),
        color:
          theme === 'starlit'
            ? 'rgba(124, 152, 126, 0.24)'
            : 'rgba(155, 182, 130, 0.32)',
      });
    } else {
      terrainZones.push({
        type: 'flowers',
        x: zx,
        y: zy,
        rx: Math.round(75 + rng() * 45),
        ry: Math.round(50 + rng() * 30),
        color: flowerColors[i % flowerColors.length],
      });
    }
  }

  return { obstacles, terrainZones };
}

function buildLevel(spec) {
  const chapter = CHAPTERS.find((c) => c.id === spec.chapterId) || CHAPTERS[0];
  const palette = spec.palette || { ...PALETTES[spec.theme || chapter.theme] };
  const sheepfold = spec.sheepfold || makeSheepfold(100, Math.round(spec.world.height * 0.5 - 120), spec.sheepSpawns.length >= 10);
  const paths = spec.paths || [];
  const streams = spec.streams || [];
  const bridges = spec.bridges || [];
  const gates = spec.gates || [];
  const switches = spec.switches || [];
  const slowZones = spec.slowZones || [];
  const hazards = spec.hazards || [];
  const sheepSpawns = spec.sheepSpawns || [];

  const { obstacles, terrainZones } = populateScenery({
    id: spec.id,
    world: spec.world,
    theme: spec.theme || chapter.theme,
    sheepfold,
    shepherdStart: spec.shepherdStart,
    paths,
    streams,
    bridges,
    gates,
    switches,
    slowZones,
    hazards,
    sheepSpawns,
    terrainZones: spec.terrainZones || [],
    count: spec.obstacleCount || Math.round((spec.world.width * spec.world.height) / 68000),
    berryChance: spec.berryChance ?? 0.38,
  });

  const sheepCount = sheepSpawns.length;
  return {
    id: spec.id,
    slug: spec.slug,
    chapterId: chapter.id,
    chapterName: chapter.name,
    name: spec.name,
    subtitle: spec.subtitle || `${sheepCount} Lost Sheep`,
    mechanicsLabel: spec.mechanicsLabel || '',
    theme: spec.theme || chapter.theme,
    world: spec.world,
    palette,
    twilightStrength: spec.twilightStrength ?? (spec.theme === 'starlit' ? 0.56 : null),
    fireflyHints: Boolean(spec.fireflyHints),
    minimapHint: spec.minimapHint || null,
    maxComfortableChain: spec.maxComfortableChain ?? null,
    isGrandFinale: Boolean(spec.isGrandFinale),
    ambientType: spec.ambientType || (spec.theme === 'starlit' || spec.fireflyHints ? 'fireflies' : 'butterflies'),
    ambientCount: spec.ambientCount ?? (spec.theme === 'starlit' ? 28 : 16),
    shepherdStart: spec.shepherdStart,
    sheepfold,
    paths,
    streams,
    bridges,
    gates,
    switches,
    slowZones,
    hazards,
    terrainZones,
    obstacles,
    sheepSpawns: sheepSpawns.map((s, idx) => ({
      facing: -1,
      behavior: 'static',
      name: s.name || LAMB_NAMES[(spec.id * 3 + idx) % LAMB_NAMES.length],
      ...s,
    })),
    verse: spec.verse || VERSE_DEFAULT,
    familyTalkQuestion: spec.familyTalkQuestion,
    stickerId: 'good-shepherd',
    stickerTitle: 'The Good Shepherd',
  };
}

// ============================================================================
// TUTORIAL LEVELS 1-3 (Preserved verbatim + chapter metadata)
// ============================================================================

const LEVEL_1 = {
  id: 1,
  slug: 'green-meadow',
  chapterId: 1,
  chapterName: 'Sunny Meadow',
  name: 'The Green Meadow',
  subtitle: '3 Lost Sheep',
  mechanicsLabel: 'Basics',
  theme: 'meadow',
  world: { width: 1600, height: 1100 },
  palette: { ...PALETTES.meadow },
  twilightStrength: null,
  fireflyHints: false,
  minimapHint: null,
  maxComfortableChain: null,
  isGrandFinale: false,
  ambientType: 'butterflies',
  ambientCount: 12,
  shepherdStart: { x: 380, y: 530 },
  sheepfold: {
    x: 100,
    y: 410,
    width: 220,
    height: 230,
    gateSide: 'right',
    gateOpening: { min: 475, max: 585 },
    deliveryZone: { x: 96, y: 406, width: 264, height: 238 },
    lanternPos: { x: 326, y: 462 },
    restSpots: [
      { x: 152, y: 468 },
      { x: 226, y: 468 },
      { x: 156, y: 535 },
      { x: 230, y: 535 },
      { x: 192, y: 592 },
    ],
  },
  paths: [
    {
      width: 78,
      points: [
        { x: 320, y: 530 },
        { x: 460, y: 530 },
        { x: 600, y: 495 },
        { x: 730, y: 448 },
        { x: 920, y: 390 },
        { x: 1070, y: 315 },
        { x: 1180, y: 270 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 540, y: 515 },
        { x: 650, y: 615 },
        { x: 800, y: 710 },
        { x: 980, y: 785 },
        { x: 1140, y: 815 },
      ],
    },
  ],
  streams: [],
  bridges: [],
  gates: [],
  switches: [],
  slowZones: [],
  hazards: [],
  terrainZones: [
    { type: 'hill', x: 760, y: 210, rx: 220, ry: 110, color: 'rgba(107, 128, 88, 0.24)' },
    { type: 'hill', x: 1290, y: 620, rx: 210, ry: 150, color: 'rgba(107, 128, 88, 0.22)' },
    { type: 'meadowPatch', x: 720, y: 460, rx: 145, ry: 95, color: 'rgba(155, 182, 130, 0.35)' },
    { type: 'meadowPatch', x: 1180, y: 275, rx: 165, ry: 115, color: 'rgba(155, 182, 130, 0.34)' },
    { type: 'meadowPatch', x: 1130, y: 815, rx: 170, ry: 120, color: 'rgba(155, 182, 130, 0.34)' },
    { type: 'flowers', x: 560, y: 315, rx: 95, ry: 60, color: '#F2E8B6' },
    { type: 'flowers', x: 960, y: 555, rx: 110, ry: 70, color: '#F4D8CE' },
    { type: 'flowers', x: 640, y: 825, rx: 105, ry: 65, color: '#E9E2C3' },
    { type: 'flowers', x: 1355, y: 330, rx: 85, ry: 60, color: '#F2E8B6' },
    { type: 'flowers', x: 260, y: 245, rx: 100, ry: 65, color: '#F4D8CE' },
  ],
  obstacles: [
    { id: 'l1-t1', type: 'tree', x: 150, y: 155, radius: 26, visualRadius: 56 },
    { id: 'l1-t2', type: 'tree', x: 350, y: 125, radius: 26, visualRadius: 54 },
    { id: 'l1-t3', type: 'tree', x: 615, y: 145, radius: 26, visualRadius: 56 },
    { id: 'l1-t4', type: 'tree', x: 915, y: 145, radius: 26, visualRadius: 54 },
    { id: 'l1-t5', type: 'tree', x: 1410, y: 165, radius: 26, visualRadius: 58 },
    { id: 'l1-t6', type: 'tree', x: 1455, y: 470, radius: 26, visualRadius: 56 },
    { id: 'l1-t7', type: 'tree', x: 1425, y: 855, radius: 26, visualRadius: 56 },
    { id: 'l1-t8', type: 'tree', x: 945, y: 965, radius: 26, visualRadius: 54 },
    { id: 'l1-t9', type: 'tree', x: 520, y: 945, radius: 26, visualRadius: 56 },
    { id: 'l1-t10', type: 'tree', x: 175, y: 895, radius: 26, visualRadius: 56 },
    { id: 'l1-b1', type: 'bush', x: 465, y: 250, radius: 22, visualRadius: 36 },
    { id: 'l1-b2', type: 'bush', x: 845, y: 585, radius: 22, visualRadius: 36 },
    { id: 'l1-b3', type: 'bush', x: 1090, y: 530, radius: 22, visualRadius: 38 },
    { id: 'l1-b4', type: 'bush', x: 350, y: 820, radius: 22, visualRadius: 36 },
    { id: 'l1-b5', type: 'bush', x: 1295, y: 945, radius: 22, visualRadius: 36 },
    { id: 'l1-r1', type: 'rock', x: 760, y: 255, radius: 24, visualRadius: 34 },
    { id: 'l1-r2', type: 'rock', x: 1265, y: 695, radius: 24, visualRadius: 34 },
    { id: 'l1-r3', type: 'rock', x: 735, y: 890, radius: 22, visualRadius: 32 },
  ],
  sheepSpawns: [
    { id: 'l1-s1', name: 'Woolly', x: 730, y: 448, facing: -1, behavior: 'static' },
    { id: 'l1-s2', name: 'Clover', x: 1180, y: 270, facing: -1, behavior: 'static' },
    { id: 'l1-s3', name: 'Bramble', x: 1140, y: 815, facing: -1, behavior: 'static' },
  ],
  verse: VERSE_DEFAULT,
  familyTalkQuestion:
    'Why do you think the Good Shepherd never gives up looking for even one little sheep?',
  stickerId: 'good-shepherd',
  stickerTitle: 'The Good Shepherd',
};

const LEVEL_2 = {
  id: 2,
  slug: 'whispering-brook',
  chapterId: 1,
  chapterName: 'Sunny Meadow',
  name: 'The Whispering Brook',
  subtitle: '5 Lost Sheep',
  mechanicsLabel: 'Bridges',
  theme: 'brook',
  world: { width: 1600, height: 1100 },
  palette: { ...PALETTES.brook },
  twilightStrength: null,
  fireflyHints: false,
  minimapHint: null,
  maxComfortableChain: null,
  isGrandFinale: false,
  ambientType: 'butterflies',
  ambientCount: 10,
  shepherdStart: { x: 380, y: 530 },
  sheepfold: {
    x: 100,
    y: 410,
    width: 220,
    height: 230,
    gateSide: 'right',
    gateOpening: { min: 475, max: 585 },
    deliveryZone: { x: 96, y: 406, width: 264, height: 238 },
    lanternPos: { x: 326, y: 462 },
    restSpots: [
      { x: 152, y: 468 },
      { x: 226, y: 468 },
      { x: 156, y: 535 },
      { x: 230, y: 535 },
      { x: 192, y: 592 },
    ],
  },
  paths: [
    {
      width: 74,
      points: [
        { x: 320, y: 530 },
        { x: 470, y: 510 },
        { x: 565, y: 390 },
        { x: 690, y: 320 },
        { x: 870, y: 320 },
        { x: 1020, y: 295 },
        { x: 1140, y: 245 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 455, y: 535 },
        { x: 545, y: 690 },
        { x: 670, y: 760 },
        { x: 850, y: 760 },
        { x: 1000, y: 810 },
        { x: 1125, y: 855 },
      ],
    },
    {
      width: 68,
      points: [
        { x: 1020, y: 295 },
        { x: 1165, y: 430 },
        { x: 1295, y: 540 },
        { x: 1170, y: 695 },
        { x: 1000, y: 810 },
      ],
    },
  ],
  streams: [
    {
      width: 92,
      points: [
        { x: 760, y: -60 },
        { x: 780, y: 120 },
        { x: 780, y: 220 },
        { x: 780, y: 420 },
        { x: 816, y: 545 },
        { x: 760, y: 660 },
        { x: 760, y: 870 },
        { x: 788, y: 1000 },
        { x: 770, y: 1160 },
      ],
    },
  ],
  bridges: [
    { x: 690, y: 268, width: 180, height: 104, orientation: 'horizontal', style: 'wood' },
    { x: 670, y: 708, width: 180, height: 104, orientation: 'horizontal', style: 'wood' },
  ],
  gates: [],
  switches: [],
  slowZones: [],
  hazards: [],
  terrainZones: [
    { type: 'hill', x: 520, y: 190, rx: 165, ry: 95, color: 'rgba(98, 126, 91, 0.24)' },
    { type: 'hill', x: 1325, y: 310, rx: 175, ry: 120, color: 'rgba(98, 126, 91, 0.23)' },
    { type: 'hill', x: 1320, y: 825, rx: 180, ry: 120, color: 'rgba(98, 126, 91, 0.22)' },
    { type: 'meadowPatch', x: 550, y: 290, rx: 110, ry: 80, color: 'rgba(153, 182, 134, 0.34)' },
    { type: 'meadowPatch', x: 520, y: 820, rx: 125, ry: 90, color: 'rgba(153, 182, 134, 0.32)' },
    { type: 'meadowPatch', x: 1150, y: 255, rx: 150, ry: 105, color: 'rgba(153, 182, 134, 0.34)' },
    { type: 'meadowPatch', x: 1295, y: 540, rx: 145, ry: 105, color: 'rgba(153, 182, 134, 0.34)' },
    { type: 'meadowPatch', x: 1135, y: 855, rx: 150, ry: 105, color: 'rgba(153, 182, 134, 0.33)' },
    { type: 'flowers', x: 430, y: 280, rx: 80, ry: 55, color: '#F2E8B6' },
    { type: 'flowers', x: 1030, y: 545, rx: 95, ry: 70, color: '#E8DCE8' },
    { type: 'flowers', x: 1375, y: 690, rx: 85, ry: 55, color: '#F4D8CE' },
    { type: 'flowers', x: 320, y: 815, rx: 90, ry: 55, color: '#F2E8B6' },
  ],
  obstacles: [
    { id: 'l2-t1', type: 'tree', x: 150, y: 150, radius: 26, visualRadius: 56 },
    { id: 'l2-t2', type: 'tree', x: 350, y: 125, radius: 26, visualRadius: 54 },
    { id: 'l2-t3', type: 'tree', x: 610, y: 115, radius: 26, visualRadius: 52 },
    { id: 'l2-t4', type: 'tree', x: 965, y: 125, radius: 26, visualRadius: 54 },
    { id: 'l2-t5', type: 'tree', x: 1385, y: 155, radius: 26, visualRadius: 56 },
    { id: 'l2-t6', type: 'tree', x: 1470, y: 400, radius: 26, visualRadius: 54 },
    { id: 'l2-t7', type: 'tree', x: 1465, y: 745, radius: 26, visualRadius: 56 },
    { id: 'l2-t8', type: 'tree', x: 1335, y: 970, radius: 26, visualRadius: 54 },
    { id: 'l2-t9', type: 'tree', x: 960, y: 965, radius: 26, visualRadius: 54 },
    { id: 'l2-t10', type: 'tree', x: 540, y: 980, radius: 26, visualRadius: 54 },
    { id: 'l2-t11', type: 'tree', x: 165, y: 905, radius: 26, visualRadius: 56 },
    { id: 'l2-b1', type: 'bush', x: 325, y: 265, radius: 22, visualRadius: 36, hasBerries: true },
    { id: 'l2-b2', type: 'bush', x: 590, y: 545, radius: 22, visualRadius: 36, hasBerries: true },
    { id: 'l2-b3', type: 'bush', x: 1165, y: 115, radius: 22, visualRadius: 36, hasBerries: true },
    { id: 'l2-b4', type: 'bush', x: 1295, y: 315, radius: 22, visualRadius: 38, hasBerries: true },
    { id: 'l2-b5', type: 'bush', x: 1035, y: 560, radius: 22, visualRadius: 36, hasBerries: true },
    { id: 'l2-b6', type: 'bush', x: 1295, y: 805, radius: 22, visualRadius: 38, hasBerries: true },
    { id: 'l2-b7', type: 'bush', x: 365, y: 855, radius: 22, visualRadius: 36, hasBerries: true },
    { id: 'l2-r1', type: 'rock', x: 1015, y: 420, radius: 24, visualRadius: 34 },
    { id: 'l2-r2', type: 'rock', x: 1360, y: 695, radius: 24, visualRadius: 34 },
    { id: 'l2-r3', type: 'rock', x: 1125, y: 985, radius: 22, visualRadius: 32 },
    { id: 'l2-r4', type: 'rock', x: 495, y: 685, radius: 22, visualRadius: 32 },
  ],
  sheepSpawns: [
    { id: 'l2-s1', name: 'Pip', x: 565, y: 275, facing: 1, behavior: 'static' },
    { id: 'l2-s2', name: 'Daisy', x: 520, y: 825, facing: -1, behavior: 'static' },
    { id: 'l2-s3', name: 'Bramble', x: 1140, y: 245, facing: -1, behavior: 'static' },
    { id: 'l2-s4', name: 'Willow', x: 1295, y: 540, facing: -1, behavior: 'static' },
    { id: 'l2-s5', name: 'Pebble', x: 1125, y: 855, facing: -1, behavior: 'static' },
  ],
  verse: VERSE_DEFAULT,
  familyTalkQuestion: 'How does it feel to know Jesus watches over you and knows your name?',
  stickerId: 'good-shepherd',
  stickerTitle: 'The Good Shepherd',
};

const LEVEL_3 = {
  id: 3,
  slug: 'starlit-hills',
  chapterId: 1,
  chapterName: 'Sunny Meadow',
  name: 'The Starlit Hills',
  subtitle: '5 Lost Sheep',
  mechanicsLabel: 'Twilight',
  theme: 'starlit',
  world: { width: 1600, height: 1100 },
  palette: { ...PALETTES.starlit },
  twilightStrength: 0.56,
  fireflyHints: false,
  minimapHint: null,
  maxComfortableChain: null,
  isGrandFinale: false,
  ambientType: 'fireflies',
  ambientCount: 18,
  shepherdStart: { x: 380, y: 530 },
  sheepfold: {
    x: 100,
    y: 410,
    width: 220,
    height: 230,
    gateSide: 'right',
    gateOpening: { min: 475, max: 585 },
    deliveryZone: { x: 96, y: 406, width: 264, height: 238 },
    lanternPos: { x: 326, y: 462 },
    restSpots: [
      { x: 152, y: 468 },
      { x: 226, y: 468 },
      { x: 156, y: 535 },
      { x: 230, y: 535 },
      { x: 192, y: 592 },
    ],
  },
  paths: [
    {
      width: 74,
      points: [
        { x: 320, y: 530 },
        { x: 475, y: 530 },
        { x: 690, y: 550 },
        { x: 870, y: 550 },
        { x: 1110, y: 550 },
        { x: 1320, y: 550 },
      ],
    },
    {
      width: 66,
      points: [
        { x: 475, y: 530 },
        { x: 495, y: 380 },
        { x: 540, y: 240 },
      ],
    },
    {
      width: 66,
      points: [
        { x: 475, y: 530 },
        { x: 515, y: 700 },
        { x: 560, y: 845 },
      ],
    },
    {
      width: 66,
      points: [
        { x: 1060, y: 550 },
        { x: 1105, y: 380 },
        { x: 1160, y: 240 },
      ],
    },
    {
      width: 66,
      points: [
        { x: 1060, y: 550 },
        { x: 1110, y: 710 },
        { x: 1165, y: 865 },
      ],
    },
  ],
  streams: [
    {
      width: 92,
      points: [
        { x: 740, y: -60 },
        { x: 805, y: 150 },
        { x: 760, y: 310 },
        { x: 780, y: 440 },
        { x: 780, y: 660 },
        { x: 815, y: 820 },
        { x: 755, y: 980 },
        { x: 775, y: 1160 },
      ],
    },
  ],
  bridges: [
    { x: 690, y: 498, width: 180, height: 104, orientation: 'horizontal', style: 'wood' },
  ],
  gates: [],
  switches: [],
  slowZones: [],
  hazards: [],
  terrainZones: [
    { type: 'hill', x: 525, y: 235, rx: 165, ry: 115, color: 'rgba(53, 85, 112, 0.28)' },
    { type: 'hill', x: 560, y: 850, rx: 170, ry: 120, color: 'rgba(53, 85, 112, 0.27)' },
    { type: 'hill', x: 1165, y: 245, rx: 185, ry: 120, color: 'rgba(53, 85, 112, 0.28)' },
    { type: 'hill', x: 1320, y: 550, rx: 165, ry: 120, color: 'rgba(53, 85, 112, 0.25)' },
    { type: 'hill', x: 1165, y: 865, rx: 185, ry: 120, color: 'rgba(53, 85, 112, 0.28)' },
    { type: 'meadowPatch', x: 540, y: 240, rx: 110, ry: 80, color: 'rgba(124, 152, 126, 0.28)' },
    { type: 'meadowPatch', x: 1160, y: 240, rx: 125, ry: 85, color: 'rgba(124, 152, 126, 0.26)' },
    { type: 'meadowPatch', x: 1320, y: 550, rx: 115, ry: 85, color: 'rgba(124, 152, 126, 0.26)' },
    { type: 'meadowPatch', x: 1165, y: 865, rx: 125, ry: 85, color: 'rgba(124, 152, 126, 0.26)' },
    { type: 'flowers', x: 350, y: 270, rx: 85, ry: 55, color: '#D7D2B0' },
    { type: 'flowers', x: 965, y: 365, rx: 95, ry: 60, color: '#CBD4DF' },
    { type: 'flowers', x: 970, y: 740, rx: 95, ry: 60, color: '#D7D2B0' },
  ],
  obstacles: [
    { id: 'l3-p1', type: 'pine', x: 145, y: 155, radius: 24, visualRadius: 50 },
    { id: 'l3-p2', type: 'pine', x: 315, y: 120, radius: 24, visualRadius: 50 },
    { id: 'l3-p3', type: 'pine', x: 615, y: 105, radius: 24, visualRadius: 48 },
    { id: 'l3-p4', type: 'pine', x: 960, y: 120, radius: 24, visualRadius: 50 },
    { id: 'l3-p5', type: 'pine', x: 1365, y: 150, radius: 24, visualRadius: 52 },
    { id: 'l3-p6', type: 'pine', x: 1475, y: 355, radius: 24, visualRadius: 50 },
    { id: 'l3-p7', type: 'pine', x: 1475, y: 750, radius: 24, visualRadius: 50 },
    { id: 'l3-p8', type: 'pine', x: 1365, y: 965, radius: 24, visualRadius: 52 },
    { id: 'l3-p9', type: 'pine', x: 955, y: 975, radius: 24, visualRadius: 50 },
    { id: 'l3-p10', type: 'pine', x: 350, y: 960, radius: 24, visualRadius: 50 },
    { id: 'l3-p11', type: 'pine', x: 155, y: 910, radius: 24, visualRadius: 52 },
    { id: 'l3-p12', type: 'pine', x: 1320, y: 345, radius: 24, visualRadius: 48 },
    { id: 'l3-p13', type: 'pine', x: 1325, y: 755, radius: 24, visualRadius: 48 },
    { id: 'l3-r1', type: 'rock', x: 635, y: 375, radius: 24, visualRadius: 34 },
    { id: 'l3-r2', type: 'rock', x: 640, y: 720, radius: 24, visualRadius: 34 },
    { id: 'l3-r3', type: 'rock', x: 965, y: 295, radius: 24, visualRadius: 34 },
    { id: 'l3-r4', type: 'rock', x: 970, y: 800, radius: 24, visualRadius: 34 },
    { id: 'l3-b1', type: 'bush', x: 345, y: 265, radius: 22, visualRadius: 36 },
    { id: 'l3-b2', type: 'bush', x: 380, y: 800, radius: 22, visualRadius: 36 },
    { id: 'l3-b3', type: 'bush', x: 960, y: 420, radius: 22, visualRadius: 34 },
    { id: 'l3-b4', type: 'bush', x: 965, y: 690, radius: 22, visualRadius: 34 },
  ],
  sheepSpawns: [
    { id: 'l3-s1', name: 'Luma', x: 540, y: 240, facing: 1, behavior: 'static' },
    { id: 'l3-s2', name: 'Cloud', x: 560, y: 845, facing: -1, behavior: 'static' },
    { id: 'l3-s3', name: 'Starry', x: 1160, y: 240, facing: -1, behavior: 'static' },
    { id: 'l3-s4', name: 'Juniper', x: 1320, y: 550, facing: -1, behavior: 'static' },
    { id: 'l3-s5', name: 'Moss', x: 1165, y: 865, facing: -1, behavior: 'static' },
  ],
  verse: VERSE_DEFAULT,
  familyTalkQuestion:
    'How can we be kind and help someone who feels lonely or left out this week?',
  stickerId: 'good-shepherd',
  stickerTitle: 'The Good Shepherd',
};

// ============================================================================
// CHAPTER 1 — SUNNY MEADOW (Levels 4–5)
// ============================================================================

const LEVEL_4 = buildLevel({
  id: 4,
  slug: 'wandering-lanes',
  chapterId: 1,
  name: 'Wandering Lanes',
  mechanicsLabel: 'Wandering Sheep',
  theme: 'meadow',
  world: { width: 1920, height: 1260 },
  shepherdStart: { x: 400, y: 630 },
  sheepfold: makeSheepfold(100, 512),
  paths: [
    {
      width: 78,
      points: [
        { x: 325, y: 630 },
        { x: 640, y: 630 },
        { x: 960, y: 590 },
        { x: 1320, y: 620 },
        { x: 1640, y: 620 },
      ],
    },
    {
      width: 72,
      points: [
        { x: 640, y: 630 },
        { x: 690, y: 360 },
        { x: 1020, y: 260 },
        { x: 1380, y: 280 },
        { x: 1620, y: 350 },
      ],
    },
    {
      width: 72,
      points: [
        { x: 640, y: 630 },
        { x: 720, y: 920 },
        { x: 1080, y: 990 },
        { x: 1460, y: 960 },
        { x: 1640, y: 860 },
      ],
    },
  ],
  sheepSpawns: [
    { id: 'l4-s1', x: 960, y: 590 },
    {
      id: 'l4-s2',
      x: 1020,
      y: 260,
      behavior: 'wander',
      patrolSpeed: 44,
      patrolPath: [
        { x: 760, y: 325 },
        { x: 1020, y: 260 },
        { x: 1380, y: 280 },
      ],
    },
    { id: 'l4-s3', x: 1640, y: 620 },
    {
      id: 'l4-s4',
      x: 1080,
      y: 990,
      behavior: 'wander',
      patrolSpeed: 42,
      patrolPath: [
        { x: 780, y: 935 },
        { x: 1080, y: 990 },
        { x: 1460, y: 960 },
      ],
    },
    { id: 'l4-s5', x: 1620, y: 350 },
  ],
  familyTalkQuestion: 'When you wander away or feel lost, who helps guide you safely back home?',
  obstacleCount: 28,
});

const LEVEL_5 = buildLevel({
  id: 5,
  slug: 'twin-bridge-brook',
  chapterId: 1,
  name: 'Twin-Bridge Brook',
  mechanicsLabel: 'Minimap & Bridges',
  theme: 'brook',
  world: { width: 2050, height: 1350 },
  minimapHint: 'Tip: Check the little map below to spot wandering sheep across the brook!',
  shepherdStart: { x: 400, y: 675 },
  sheepfold: makeSheepfold(100, 557),
  streams: [
    {
      width: 96,
      points: [
        { x: 980, y: -60 },
        { x: 1015, y: 220 },
        { x: 995, y: 390 },
        { x: 995, y: 560 },
        { x: 1045, y: 690 },
        { x: 995, y: 840 },
        { x: 995, y: 1040 },
        { x: 1020, y: 1420 },
      ],
    },
  ],
  bridges: [
    { x: 890, y: 355, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
    { x: 890, y: 895, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
  ],
  paths: [
    {
      width: 78,
      points: [
        { x: 325, y: 675 },
        { x: 560, y: 675 },
        { x: 690, y: 410 },
        { x: 890, y: 410 },
        { x: 1100, y: 410 },
        { x: 1380, y: 350 },
        { x: 1740, y: 330 },
      ],
    },
    {
      width: 76,
      points: [
        { x: 560, y: 675 },
        { x: 700, y: 950 },
        { x: 890, y: 950 },
        { x: 1100, y: 950 },
        { x: 1400, y: 1010 },
        { x: 1760, y: 990 },
      ],
    },
    {
      width: 70,
      points: [
        { x: 1380, y: 350 },
        { x: 1520, y: 670 },
        { x: 1400, y: 1010 },
      ],
    },
    {
      width: 68,
      points: [
        { x: 1520, y: 670 },
        { x: 1810, y: 660 },
      ],
    },
  ],
  sheepSpawns: [
    { id: 'l5-s1', x: 690, y: 410 },
    { id: 'l5-s2', x: 700, y: 950 },
    {
      id: 'l5-s3',
      x: 1380,
      y: 350,
      behavior: 'wander',
      patrolSpeed: 46,
      patrolPath: [
        { x: 1180, y: 390 },
        { x: 1380, y: 350 },
        { x: 1740, y: 330 },
      ],
    },
    {
      id: 'l5-s4',
      x: 1520,
      y: 670,
      behavior: 'wander',
      patrolLoop: true,
      patrolSpeed: 44,
      patrolPath: [
        { x: 1380, y: 350 },
        { x: 1520, y: 670 },
        { x: 1400, y: 1010 },
      ],
    },
    { id: 'l5-s5', x: 1810, y: 660 },
    {
      id: 'l5-s6',
      x: 1760,
      y: 990,
      behavior: 'wander',
      patrolSpeed: 46,
      patrolPath: [
        { x: 1400, y: 1010 },
        { x: 1760, y: 990 },
      ],
    },
  ],
  familyTalkQuestion: 'How do good maps and wise helpers keep us on the right path?',
  obstacleCount: 30,
});

// ============================================================================
// CHAPTER 2 — WHISPERING CREEK (Levels 6–10)
// ============================================================================

const LEVEL_6 = buildLevel({
  id: 6,
  slug: 'clover-loop-meadows',
  chapterId: 2,
  name: 'Clover Loop Meadows',
  mechanicsLabel: 'Looping Trails',
  theme: 'brook',
  world: { width: 2100, height: 1420 },
  shepherdStart: { x: 400, y: 710 },
  sheepfold: makeSheepfold(100, 592),
  streams: [
    {
      width: 96,
      points: [
        { x: 1120, y: -60 },
        { x: 1120, y: 310 },
        { x: 1165, y: 540 },
        { x: 1120, y: 710 },
        { x: 1120, y: 1100 },
        { x: 1160, y: 1480 },
      ],
    },
  ],
  bridges: [
    { x: 1015, y: 656, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
    { x: 1015, y: 270, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
  ],
  paths: [
    {
      width: 78,
      points: [
        { x: 325, y: 710 },
        { x: 640, y: 710 },
        { x: 1015, y: 710 },
        { x: 1225, y: 710 },
        { x: 1520, y: 710 },
        { x: 1840, y: 710 },
      ],
    },
    {
      width: 72,
      points: [
        { x: 640, y: 710 },
        { x: 660, y: 324 },
        { x: 1015, y: 324 },
        { x: 1225, y: 324 },
        { x: 1560, y: 300 },
        { x: 1810, y: 420 },
        { x: 1840, y: 710 },
      ],
    },
    {
      width: 72,
      points: [
        { x: 640, y: 710 },
        { x: 660, y: 1090 },
        { x: 900, y: 1160 },
      ],
    },
    {
      width: 70,
      points: [
        { x: 1520, y: 710 },
        { x: 1540, y: 1080 },
        { x: 1830, y: 1060 },
        { x: 1840, y: 710 },
      ],
    },
  ],
  sheepSpawns: [
    { id: 'l6-s1', x: 900, y: 1160 },
    {
      id: 'l6-s2',
      x: 660,
      y: 324,
      behavior: 'wander',
      patrolSpeed: 48,
      patrolPath: [
        { x: 640, y: 580 },
        { x: 660, y: 324 },
        { x: 890, y: 324 },
      ],
    },
    {
      id: 'l6-s3',
      x: 1560,
      y: 300,
      behavior: 'wander',
      patrolLoop: true,
      patrolSpeed: 50,
      patrolPath: [
        { x: 1320, y: 320 },
        { x: 1560, y: 300 },
        { x: 1810, y: 420 },
        { x: 1840, y: 710 },
        { x: 1520, y: 710 },
      ],
    },
    { id: 'l6-s4', x: 1840, y: 710 },
    {
      id: 'l6-s5',
      x: 1540,
      y: 1080,
      behavior: 'wander',
      patrolSpeed: 46,
      patrolPath: [
        { x: 1520, y: 800 },
        { x: 1540, y: 1080 },
        { x: 1830, y: 1060 },
      ],
    },
    { id: 'l6-s6', x: 1810, y: 420 },
  ],
  familyTalkQuestion: 'What is something joyful you noticed while exploring outside lately?',
  obstacleCount: 32,
});

const LEVEL_7 = buildLevel({
  id: 7,
  slug: 'shy-lamb-hollow',
  chapterId: 2,
  name: 'Shy Lamb Hollow',
  mechanicsLabel: 'Shy Sheep (Flute)',
  theme: 'brook',
  world: { width: 2150, height: 1450 },
  shepherdStart: { x: 400, y: 725 },
  sheepfold: makeSheepfold(100, 607),
  streams: [
    {
      width: 96,
      points: [
        { x: 1080, y: -60 },
        { x: 1080, y: 460 },
        { x: 1125, y: 725 },
        { x: 1080, y: 980 },
        { x: 1080, y: 1510 },
      ],
    },
  ],
  bridges: [
    { x: 975, y: 406, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
    { x: 975, y: 926, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
  ],
  paths: [
    {
      width: 78,
      points: [
        { x: 325, y: 725 },
        { x: 640, y: 725 },
        { x: 740, y: 460 },
        { x: 975, y: 460 },
        { x: 1185, y: 460 },
        { x: 1540, y: 360 },
        { x: 1870, y: 320 },
      ],
    },
    {
      width: 76,
      points: [
        { x: 640, y: 725 },
        { x: 740, y: 980 },
        { x: 975, y: 980 },
        { x: 1185, y: 980 },
        { x: 1540, y: 1080 },
        { x: 1870, y: 1120 },
      ],
    },
    {
      width: 72,
      points: [
        { x: 1540, y: 360 },
        { x: 1620, y: 720 },
        { x: 1540, y: 1080 },
      ],
    },
  ],
  sheepSpawns: [
    { id: 'l7-s1', x: 640, y: 725, behavior: 'static' },
    {
      id: 'l7-s2',
      x: 780,
      y: 460,
      behavior: 'shy',
      patrolSpeed: 40,
      patrolPath: [
        { x: 640, y: 690 },
        { x: 740, y: 460 },
        { x: 920, y: 460 },
      ],
    },
    {
      id: 'l7-s3',
      x: 1540,
      y: 360,
      behavior: 'shy',
      patrolSpeed: 42,
      patrolPath: [
        { x: 1320, y: 420 },
        { x: 1540, y: 360 },
        { x: 1870, y: 320 },
      ],
    },
    {
      id: 'l7-s4',
      x: 1620,
      y: 720,
      behavior: 'wander',
      patrolSpeed: 48,
      patrolPath: [
        { x: 1540, y: 460 },
        { x: 1620, y: 720 },
        { x: 1540, y: 980 },
      ],
    },
    {
      id: 'l7-s5',
      x: 1540,
      y: 1080,
      behavior: 'shy',
      patrolSpeed: 42,
      patrolPath: [
        { x: 1320, y: 1015 },
        { x: 1540, y: 1080 },
        { x: 1870, y: 1120 },
      ],
    },
    {
      id: 'l7-s6',
      x: 760,
      y: 980,
      behavior: 'wander',
      patrolSpeed: 45,
      patrolPath: [
        { x: 640, y: 790 },
        { x: 740, y: 980 },
        { x: 900, y: 980 },
      ],
    },
  ],
  familyTalkQuestion: 'Why does speaking gently help when someone is feeling shy or nervous?',
  obstacleCount: 34,
});

const LEVEL_8 = buildLevel({
  id: 8,
  slug: 'forked-creek-valley',
  chapterId: 2,
  name: 'Forked Creek Valley',
  mechanicsLabel: '2 Rivers & Stones',
  theme: 'brook',
  world: { width: 2450, height: 1620 },
  shepherdStart: { x: 400, y: 810 },
  sheepfold: makeSheepfold(100, 692),
  streams: [
    {
      width: 96,
      points: [
        { x: 960, y: -60 },
        { x: 960, y: 380 },
        { x: 990, y: 790 },
        { x: 960, y: 1210 },
        { x: 960, y: 1680 },
      ],
    },
    {
      width: 92,
      points: [
        { x: 1680, y: -60 },
        { x: 1680, y: 420 },
        { x: 1660, y: 810 },
        { x: 1680, y: 1220 },
        { x: 1680, y: 1680 },
      ],
    },
  ],
  bridges: [
    { x: 855, y: 340, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
    { x: 855, y: 1170, width: 210, height: 108, orientation: 'horizontal', style: 'stones' },
    { x: 1570, y: 756, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
  ],
  paths: [
    {
      width: 78,
      points: [
        { x: 325, y: 810 },
        { x: 640, y: 810 },
        { x: 690, y: 394 },
        { x: 855, y: 394 },
        { x: 1065, y: 394 },
        { x: 1340, y: 394 },
        { x: 1340, y: 810 },
        { x: 1570, y: 810 },
        { x: 1780, y: 810 },
        { x: 2140, y: 810 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 640, y: 810 },
        { x: 690, y: 1224 },
        { x: 855, y: 1224 },
        { x: 1065, y: 1224 },
        { x: 1340, y: 1224 },
        { x: 1340, y: 810 },
      ],
    },
    {
      width: 72,
      points: [
        { x: 2040, y: 310 },
        { x: 2140, y: 810 },
        { x: 2040, y: 1310 },
      ],
    },
  ],
  sheepSpawns: [
    { id: 'l8-s1', x: 690, y: 394 },
    {
      id: 'l8-s2',
      x: 1340,
      y: 394,
      behavior: 'wander',
      patrolSpeed: 48,
      patrolPath: [
        { x: 1180, y: 394 },
        { x: 1340, y: 394 },
        { x: 1340, y: 690 },
      ],
    },
    {
      id: 'l8-s3',
      x: 1340,
      y: 1224,
      behavior: 'shy',
      patrolSpeed: 44,
      patrolPath: [
        { x: 1180, y: 1224 },
        { x: 1340, y: 1224 },
        { x: 1340, y: 940 },
      ],
    },
    { id: 'l8-s4', x: 690, y: 1224, behavior: 'wander', patrolSpeed: 46, patrolPath: [{ x: 640, y: 880 }, { x: 690, y: 1224 }] },
    { id: 'l8-s5', x: 2040, y: 310, behavior: 'shy', patrolSpeed: 44, patrolPath: [{ x: 2040, y: 310 }, { x: 2140, y: 680 }] },
    { id: 'l8-s6', x: 2140, y: 810 },
    { id: 'l8-s7', x: 2040, y: 1310, behavior: 'wander', patrolSpeed: 48, patrolPath: [{ x: 2140, y: 950 }, { x: 2040, y: 1310 }] },
  ],
  familyTalkQuestion: 'What helps you stay patient when a journey takes a few extra turns?',
  obstacleCount: 40,
});

const LEVEL_9 = buildLevel({
  id: 9,
  slug: 'bell-and-gate',
  chapterId: 2,
  name: 'The Bell & The Gate',
  mechanicsLabel: 'Gates & Switches',
  theme: 'brook',
  world: { width: 2500, height: 1660 },
  shepherdStart: { x: 400, y: 830 },
  sheepfold: makeSheepfold(100, 712),
  streams: [
    {
      width: 96,
      points: [
        { x: 1260, y: -60 },
        { x: 1260, y: 420 },
        { x: 1260, y: 830 },
        { x: 1260, y: 1240 },
        { x: 1260, y: 1720 },
      ],
    },
  ],
  bridges: [
    { x: 1155, y: 776, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
  ],
  gates: [
    { id: 'l9-g1', x: 1132, y: 772, width: 28, height: 116, orientation: 'vertical', label: 'Bridge Gate' },
  ],
  switches: [
    { id: 'l9-sw1', type: 'bell', x: 860, y: 340, radius: 36, targetGateId: 'l9-g1' },
  ],
  paths: [
    {
      width: 78,
      points: [
        { x: 325, y: 830 },
        { x: 740, y: 830 },
        { x: 1155, y: 830 },
        { x: 1365, y: 830 },
        { x: 1760, y: 830 },
        { x: 2160, y: 830 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 740, y: 830 },
        { x: 740, y: 440 },
        { x: 860, y: 340 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 740, y: 830 },
        { x: 740, y: 1290 },
        { x: 960, y: 1360 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 1760, y: 830 },
        { x: 1760, y: 380 },
        { x: 2120, y: 320 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 1760, y: 830 },
        { x: 1760, y: 1290 },
        { x: 2120, y: 1340 },
      ],
    },
  ],
  sheepSpawns: [
    { id: 'l9-s1', x: 740, y: 490 },
    { id: 'l9-s2', x: 960, y: 1360, behavior: 'wander', patrolSpeed: 46, patrolPath: [{ x: 740, y: 1180 }, { x: 740, y: 1290 }, { x: 960, y: 1360 }] },
    { id: 'l9-s3', x: 1760, y: 830 },
    { id: 'l9-s4', x: 2120, y: 320, behavior: 'shy', patrolSpeed: 44, patrolPath: [{ x: 1760, y: 420 }, { x: 1760, y: 380 }, { x: 2120, y: 320 }] },
    { id: 'l9-s5', x: 2160, y: 830, behavior: 'wander', patrolSpeed: 48, patrolPath: [{ x: 1860, y: 830 }, { x: 2160, y: 830 }] },
    { id: 'l9-s6', x: 1760, y: 1290, behavior: 'shy', patrolSpeed: 44, patrolPath: [{ x: 1760, y: 1080 }, { x: 1760, y: 1290 }, { x: 2120, y: 1340 }] },
    { id: 'l9-s7', x: 2120, y: 1340 },
  ],
  familyTalkQuestion: 'Who is someone you can help by opening a door or lending a hand today?',
  obstacleCount: 40,
});

const LEVEL_10 = buildLevel({
  id: 10,
  slug: 'whispering-creek-finale',
  chapterId: 2,
  name: 'Creek Maze Finale',
  mechanicsLabel: '2 Gates & Shy Flock',
  theme: 'brook',
  world: { width: 2680, height: 1760 },
  shepherdStart: { x: 400, y: 880 },
  sheepfold: makeSheepfold(100, 762),
  streams: [
    {
      width: 96,
      points: [
        { x: 1060, y: -60 },
        { x: 1060, y: 520 },
        { x: 1060, y: 1240 },
        { x: 1060, y: 1820 },
      ],
    },
    {
      width: 94,
      points: [
        { x: 1840, y: -60 },
        { x: 1840, y: 460 },
        { x: 1840, y: 1260 },
        { x: 1840, y: 1820 },
      ],
    },
  ],
  bridges: [
    { x: 955, y: 416, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
    { x: 955, y: 1236, width: 210, height: 108, orientation: 'horizontal', style: 'stones' },
    { x: 1735, y: 826, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
  ],
  gates: [
    { id: 'l10-g1', x: 932, y: 412, width: 28, height: 116, orientation: 'vertical', label: 'North Gate' },
    { id: 'l10-g2', x: 1712, y: 822, width: 28, height: 116, orientation: 'vertical', label: 'East Gate' },
  ],
  switches: [
    { id: 'l10-sw1', type: 'floor', x: 640, y: 1420, radius: 36, targetGateId: 'l10-g1' },
    { id: 'l10-sw2', type: 'bell', x: 1440, y: 310, radius: 36, targetGateId: 'l10-g2' },
  ],
  paths: [
    {
      width: 78,
      points: [
        { x: 325, y: 880 },
        { x: 640, y: 880 },
        { x: 640, y: 470 },
        { x: 955, y: 470 },
        { x: 1165, y: 470 },
        { x: 1440, y: 470 },
        { x: 1440, y: 310 },
      ],
    },
    {
      width: 76,
      points: [
        { x: 640, y: 880 },
        { x: 640, y: 1290 },
        { x: 640, y: 1420 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 640, y: 1290 },
        { x: 955, y: 1290 },
        { x: 1165, y: 1290 },
        { x: 1440, y: 1290 },
        { x: 1440, y: 880 },
        { x: 1440, y: 470 },
      ],
    },
    {
      width: 76,
      points: [
        { x: 1440, y: 880 },
        { x: 1735, y: 880 },
        { x: 1945, y: 880 },
        { x: 2320, y: 880 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 2240, y: 340 },
        { x: 2320, y: 880 },
        { x: 2240, y: 1420 },
      ],
    },
  ],
  sheepSpawns: [
    { id: 'l10-s1', x: 640, y: 470 },
    { id: 'l10-s2', x: 640, y: 1290, behavior: 'wander', patrolSpeed: 48, patrolPath: [{ x: 640, y: 1020 }, { x: 640, y: 1290 }] },
    { id: 'l10-s3', x: 1440, y: 470, behavior: 'shy', patrolSpeed: 44, patrolPath: [{ x: 1260, y: 470 }, { x: 1440, y: 470 }, { x: 1440, y: 740 }] },
    { id: 'l10-s4', x: 1440, y: 1290, behavior: 'wander', patrolSpeed: 48, patrolPath: [{ x: 1250, y: 1290 }, { x: 1440, y: 1290 }, { x: 1440, y: 980 }] },
    { id: 'l10-s5', x: 2240, y: 340, behavior: 'shy', patrolSpeed: 46, patrolPath: [{ x: 2240, y: 340 }, { x: 2320, y: 700 }] },
    { id: 'l10-s6', x: 2320, y: 880 },
    { id: 'l10-s7', x: 2240, y: 1420, behavior: 'wander', patrolSpeed: 48, patrolPath: [{ x: 2320, y: 1020 }, { x: 2240, y: 1420 }] },
    { id: 'l10-s8', x: 2440, y: 880 },
  ],
  familyTalkQuestion: 'How do you feel when you solve a tricky puzzle together with your family?',
  obstacleCount: 44,
});

// ============================================================================
// CHAPTER 3 — PINEWOOD HILLS (Levels 11–15)
// ============================================================================

const LEVEL_11 = buildLevel({
  id: 11,
  slug: 'muddy-meadow-paths',
  chapterId: 3,
  name: 'Muddy Meadow Paths',
  mechanicsLabel: 'Mud & Plank Detours',
  theme: 'pinewood',
  world: { width: 2550, height: 1700 },
  shepherdStart: { x: 400, y: 850 },
  sheepfold: makeSheepfold(100, 732),
  streams: [
    {
      width: 96,
      points: [
        { x: 1320, y: -60 },
        { x: 1320, y: 420 },
        { x: 1350, y: 850 },
        { x: 1320, y: 1280 },
        { x: 1320, y: 1760 },
      ],
    },
  ],
  bridges: [
    { x: 1215, y: 796, width: 230, height: 108, orientation: 'horizontal', style: 'wood' },
    { x: 740, y: 800, width: 260, height: 84, orientation: 'horizontal', style: 'plank' },
    { x: 1620, y: 460, width: 260, height: 84, orientation: 'horizontal', style: 'plank' },
  ],
  slowZones: [
    { id: 'l11-m1', type: 'mud', x: 870, y: 842, rx: 145, ry: 86, slowFactor: 0.5 },
    { id: 'l11-m2', type: 'tallGrass', x: 840, y: 430, rx: 150, ry: 90, slowFactor: 0.58 },
    { id: 'l11-m3', type: 'mud', x: 1750, y: 502, rx: 145, ry: 88, slowFactor: 0.5 },
    { id: 'l11-m4', type: 'tallGrass', x: 1760, y: 1250, rx: 165, ry: 92, slowFactor: 0.58 },
  ],
  paths: [
    {
      width: 78,
      points: [
        { x: 325, y: 850 },
        { x: 640, y: 850 },
        { x: 1215, y: 850 },
        { x: 1445, y: 850 },
        { x: 1760, y: 850 },
        { x: 2220, y: 850 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 640, y: 850 },
        { x: 660, y: 430 },
        { x: 1020, y: 430 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 640, y: 850 },
        { x: 660, y: 1290 },
        { x: 1020, y: 1320 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 1560, y: 850 },
        { x: 1560, y: 502 },
        { x: 2020, y: 502 },
        { x: 2220, y: 360 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 1560, y: 850 },
        { x: 1560, y: 1250 },
        { x: 2140, y: 1280 },
      ],
    },
  ],
  sheepSpawns: [
    { id: 'l11-s1', x: 660, y: 430 },
    { id: 'l11-s2', x: 1020, y: 430, behavior: 'wander', patrolSpeed: 48, patrolPath: [{ x: 740, y: 430 }, { x: 1020, y: 430 }] },
    { id: 'l11-s3', x: 1020, y: 1320, behavior: 'shy', patrolSpeed: 44, patrolPath: [{ x: 660, y: 1290 }, { x: 1020, y: 1320 }] },
    { id: 'l11-s4', x: 1560, y: 502 },
    { id: 'l11-s5', x: 2220, y: 360, behavior: 'wander', patrolSpeed: 50, patrolPath: [{ x: 1960, y: 502 }, { x: 2220, y: 360 }] },
    { id: 'l11-s6', x: 2220, y: 850 },
    { id: 'l11-s7', x: 2140, y: 1280, behavior: 'shy', patrolSpeed: 46, patrolPath: [{ x: 1760, y: 1250 }, { x: 2140, y: 1280 }] },
    { id: 'l11-s8', x: 660, y: 1290 },
  ],
  familyTalkQuestion: 'When things feel slow or muddy, what helps you keep walking forward cheerfully?',
  obstacleCount: 44,
});

const LEVEL_12 = buildLevel({
  id: 12,
  slug: 'twin-gate-clearing',
  chapterId: 3,
  name: 'Twin-Gate Clearing',
  mechanicsLabel: '2 Gates & Mud',
  theme: 'pinewood',
  world: { width: 2720, height: 1800 },
  shepherdStart: { x: 420, y: 900 },
  sheepfold: makeSheepfold(100, 766, true),
  streams: [
    {
      width: 96,
      points: [
        { x: 1360, y: -60 },
        { x: 1360, y: 450 },
        { x: 1360, y: 900 },
        { x: 1360, y: 1350 },
        { x: 1360, y: 1860 },
      ],
    },
  ],
  bridges: [
    { x: 1255, y: 396, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
    { x: 1255, y: 1296, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
    { x: 1620, y: 858, width: 260, height: 84, orientation: 'horizontal', style: 'plank' },
  ],
  gates: [
    { id: 'l12-g1', x: 1232, y: 392, width: 28, height: 116, orientation: 'vertical', label: 'Pine Gate' },
    { id: 'l12-g2', x: 1232, y: 1292, width: 28, height: 116, orientation: 'vertical', label: 'Creek Gate' },
  ],
  switches: [
    { id: 'l12-sw1', type: 'floor', x: 960, y: 900, radius: 36, targetGateId: 'l12-g1' },
    { id: 'l12-sw2', type: 'bell', x: 1860, y: 320, radius: 36, targetGateId: 'l12-g2' },
  ],
  slowZones: [
    { id: 'l12-m1', type: 'mud', x: 760, y: 540, rx: 130, ry: 80, slowFactor: 0.52 },
    { id: 'l12-m2', type: 'mud', x: 1750, y: 900, rx: 150, ry: 88, slowFactor: 0.5 },
    { id: 'l12-m3', type: 'tallGrass', x: 2040, y: 1340, rx: 150, ry: 85, slowFactor: 0.58 },
  ],
  paths: [
    {
      width: 78,
      points: [
        { x: 360, y: 900 },
        { x: 960, y: 900 },
      ],
    },
    {
      width: 76,
      points: [
        { x: 760, y: 900 },
        { x: 760, y: 450 },
        { x: 1255, y: 450 },
        { x: 1465, y: 450 },
        { x: 1860, y: 450 },
        { x: 1860, y: 320 },
      ],
    },
    {
      width: 76,
      points: [
        { x: 760, y: 900 },
        { x: 760, y: 1350 },
        { x: 1255, y: 1350 },
        { x: 1465, y: 1350 },
        { x: 2340, y: 1350 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 1860, y: 450 },
        { x: 2260, y: 450 },
        { x: 2340, y: 900 },
        { x: 2340, y: 1350 },
      ],
    },
    {
      width: 72,
      points: [
        { x: 1560, y: 900 },
        { x: 2340, y: 900 },
      ],
    },
    {
      width: 72,
      points: [
        { x: 1560, y: 900 },
        { x: 1560, y: 450 },
      ],
    },
  ],
  sheepSpawns: [
    { id: 'l12-s1', x: 760, y: 450 },
    { id: 'l12-s2', x: 760, y: 1350, behavior: 'wander', patrolSpeed: 48, patrolPath: [{ x: 760, y: 1120 }, { x: 760, y: 1350 }, { x: 1080, y: 1350 }] },
    { id: 'l12-s3', x: 1560, y: 450 },
    { id: 'l12-s4', x: 2260, y: 450, behavior: 'shy', patrolSpeed: 45, patrolPath: [{ x: 1960, y: 450 }, { x: 2260, y: 450 }] },
    { id: 'l12-s5', x: 2340, y: 900, behavior: 'wander', patrolLoop: true, patrolSpeed: 50, patrolPath: [{ x: 2260, y: 450 }, { x: 2340, y: 900 }, { x: 2340, y: 1350 }] },
    { id: 'l12-s6', x: 2040, y: 1350, behavior: 'shy', patrolSpeed: 46, patrolPath: [{ x: 1700, y: 1350 }, { x: 2040, y: 1350 }, { x: 2340, y: 1350 }] },
    { id: 'l12-s7', x: 1560, y: 900 },
    { id: 'l12-s8', x: 1080, y: 1350 },
    { id: 'l12-s9', x: 1860, y: 450 },
  ],
  familyTalkQuestion: 'What kind word can brighten someone’s day when they feel stuck?',
  obstacleCount: 46,
});

const LEVEL_13 = buildLevel({
  id: 13,
  slug: 'wildflower-switchbacks',
  chapterId: 3,
  name: 'Wildflower Switchbacks',
  mechanicsLabel: 'Brisk Wanderers',
  theme: 'pinewood',
  world: { width: 2820, height: 1880 },
  shepherdStart: { x: 420, y: 940 },
  sheepfold: makeSheepfold(100, 806, true),
  streams: [
    {
      width: 96,
      points: [
        { x: 1410, y: -60 },
        { x: 1410, y: 500 },
        { x: 1440, y: 940 },
        { x: 1410, y: 1380 },
        { x: 1410, y: 1940 },
      ],
    },
  ],
  bridges: [
    { x: 1305, y: 316, width: 210, height: 108, orientation: 'horizontal', style: 'stones' },
    { x: 1305, y: 886, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
    { x: 1305, y: 1456, width: 210, height: 108, orientation: 'horizontal', style: 'stones' },
  ],
  slowZones: [
    { id: 'l13-m1', type: 'tallGrass', x: 1000, y: 650, rx: 140, ry: 85, slowFactor: 0.56 },
    { id: 'l13-m2', type: 'tallGrass', x: 1900, y: 1200, rx: 145, ry: 85, slowFactor: 0.56 },
  ],
  paths: [
    {
      width: 78,
      points: [
        { x: 360, y: 940 },
        { x: 760, y: 940 },
        { x: 1305, y: 940 },
        { x: 1515, y: 940 },
        { x: 2440, y: 940 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 760, y: 940 },
        { x: 760, y: 370 },
        { x: 1305, y: 370 },
        { x: 1515, y: 370 },
        { x: 2420, y: 370 },
        { x: 2440, y: 940 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 760, y: 940 },
        { x: 760, y: 1510 },
        { x: 1305, y: 1510 },
        { x: 1515, y: 1510 },
        { x: 2420, y: 1510 },
        { x: 2440, y: 940 },
      ],
    },
  ],
  sheepSpawns: [
    { id: 'l13-s1', x: 760, y: 370, behavior: 'wander', patrolSpeed: 64, pauseAtFlowers: true, patrolPath: [{ x: 760, y: 780 }, { x: 760, y: 370 }, { x: 1180, y: 370 }] },
    { id: 'l13-s2', x: 1080, y: 940 },
    { id: 'l13-s3', x: 760, y: 1510, behavior: 'wander', patrolSpeed: 62, pauseAtFlowers: true, patrolPath: [{ x: 760, y: 1120 }, { x: 760, y: 1510 }, { x: 1180, y: 1510 }] },
    { id: 'l13-s4', x: 1840, y: 370, behavior: 'wander', patrolSpeed: 66, pauseAtFlowers: true, patrolPath: [{ x: 1640, y: 370 }, { x: 2040, y: 370 }, { x: 2420, y: 370 }] },
    { id: 'l13-s5', x: 1880, y: 940, behavior: 'shy', patrolSpeed: 48, patrolPath: [{ x: 1680, y: 940 }, { x: 2060, y: 940 }, { x: 2440, y: 940 }] },
    { id: 'l13-s6', x: 1840, y: 1510, behavior: 'wander', patrolSpeed: 64, pauseAtFlowers: true, patrolPath: [{ x: 1640, y: 1510 }, { x: 2040, y: 1510 }, { x: 2420, y: 1510 }] },
    { id: 'l13-s7', x: 2420, y: 370 },
    { id: 'l13-s8', x: 2440, y: 940, behavior: 'shy', patrolSpeed: 46, patrolPath: [{ x: 2440, y: 580 }, { x: 2440, y: 940 }, { x: 2440, y: 1320 }] },
    { id: 'l13-s9', x: 2420, y: 1510 },
  ],
  familyTalkQuestion: 'Do you ever like stopping to thank God for pretty flowers and trees?',
  obstacleCount: 50,
});

const LEVEL_14 = buildLevel({
  id: 14,
  slug: 'lantern-pine-twilight',
  chapterId: 3,
  name: 'Lantern Pine Twilight',
  mechanicsLabel: 'Twilight & Fireflies',
  theme: 'starlit',
  twilightStrength: 0.68,
  fireflyHints: true,
  world: { width: 3100, height: 2020 },
  shepherdStart: { x: 420, y: 1010 },
  sheepfold: makeSheepfold(100, 876, true),
  streams: [
    {
      width: 98,
      points: [
        { x: 1550, y: -60 },
        { x: 1550, y: 520 },
        { x: 1585, y: 1010 },
        { x: 1550, y: 1520 },
        { x: 1550, y: 2080 },
      ],
    },
  ],
  bridges: [
    { x: 1445, y: 446, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
    { x: 1445, y: 1466, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
  ],
  paths: [
    {
      width: 78,
      points: [
        { x: 360, y: 1010 },
        { x: 820, y: 1010 },
        { x: 820, y: 500 },
        { x: 1445, y: 500 },
        { x: 1655, y: 500 },
        { x: 2220, y: 440 },
        { x: 2700, y: 460 },
      ],
    },
    {
      width: 78,
      points: [
        { x: 820, y: 1010 },
        { x: 820, y: 1520 },
        { x: 1445, y: 1520 },
        { x: 1655, y: 1520 },
        { x: 2220, y: 1580 },
        { x: 2700, y: 1560 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 2220, y: 440 },
        { x: 2260, y: 1010 },
        { x: 2220, y: 1580 },
      ],
    },
    {
      width: 72,
      points: [
        { x: 2260, y: 1010 },
        { x: 2740, y: 1010 },
      ],
    },
  ],
  sheepSpawns: [
    { id: 'l14-s1', x: 820, y: 500 },
    { id: 'l14-s2', x: 820, y: 1520 },
    { id: 'l14-s3', x: 1180, y: 500, behavior: 'wander', patrolSpeed: 48, patrolPath: [{ x: 960, y: 500 }, { x: 1320, y: 500 }] },
    { id: 'l14-s4', x: 1180, y: 1520, behavior: 'shy', patrolSpeed: 44, patrolPath: [{ x: 960, y: 1520 }, { x: 1320, y: 1520 }] },
    { id: 'l14-s5', x: 2220, y: 440 },
    { id: 'l14-s6', x: 2700, y: 460, behavior: 'wander', patrolSpeed: 50, patrolPath: [{ x: 2340, y: 450 }, { x: 2700, y: 460 }] },
    { id: 'l14-s7', x: 2260, y: 1010, behavior: 'shy', patrolSpeed: 45, patrolPath: [{ x: 2240, y: 680 }, { x: 2260, y: 1010 }, { x: 2240, y: 1340 }] },
    { id: 'l14-s8', x: 2740, y: 1010 },
    { id: 'l14-s9', x: 2220, y: 1580 },
    { id: 'l14-s10', x: 2700, y: 1560, behavior: 'wander', patrolSpeed: 48, patrolPath: [{ x: 2340, y: 1570 }, { x: 2700, y: 1560 }] },
  ],
  familyTalkQuestion: 'How does knowing Jesus is the Light of the World help us feel brave in the dark?',
  obstacleCount: 54,
});

const LEVEL_15 = buildLevel({
  id: 15,
  slug: 'pinewood-valley-finale',
  chapterId: 3,
  name: 'Pinewood Valley Finale',
  mechanicsLabel: '3 Bridges & 2 Gates',
  theme: 'starlit',
  twilightStrength: 0.64,
  fireflyHints: true,
  world: { width: 3280, height: 2140 },
  shepherdStart: { x: 420, y: 1070 },
  sheepfold: makeSheepfold(100, 936, true),
  streams: [
    {
      width: 98,
      points: [
        { x: 1620, y: -60 },
        { x: 1620, y: 480 },
        { x: 1650, y: 1070 },
        { x: 1620, y: 1640 },
        { x: 1620, y: 2200 },
      ],
    },
  ],
  bridges: [
    { x: 1515, y: 416, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
    { x: 1515, y: 1016, width: 230, height: 108, orientation: 'horizontal', style: 'stones' },
    { x: 1515, y: 1596, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
    { x: 960, y: 1028, width: 260, height: 84, orientation: 'horizontal', style: 'plank' },
  ],
  gates: [
    { id: 'l15-g1', x: 1492, y: 412, width: 28, height: 116, orientation: 'vertical', label: 'North Gate' },
    { id: 'l15-g2', x: 1492, y: 1592, width: 28, height: 116, orientation: 'vertical', label: 'South Gate' },
  ],
  switches: [
    { id: 'l15-sw1', type: 'bell', x: 820, y: 310, radius: 36, targetGateId: 'l15-g1' },
    { id: 'l15-sw2', type: 'floor', x: 2040, y: 1070, radius: 36, targetGateId: 'l15-g2' },
  ],
  slowZones: [
    { id: 'l15-m1', type: 'mud', x: 1090, y: 1070, rx: 140, ry: 85, slowFactor: 0.5 },
    { id: 'l15-m2', type: 'tallGrass', x: 2420, y: 690, rx: 155, ry: 90, slowFactor: 0.56 },
    { id: 'l15-m3', type: 'mud', x: 2420, y: 1480, rx: 145, ry: 88, slowFactor: 0.52 },
  ],
  paths: [
    {
      width: 78,
      points: [
        { x: 360, y: 1070 },
        { x: 820, y: 1070 },
        { x: 1515, y: 1070 },
        { x: 1745, y: 1070 },
        { x: 2840, y: 1070 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 820, y: 1070 },
        { x: 820, y: 470 },
        { x: 820, y: 310 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 820, y: 470 },
        { x: 1515, y: 470 },
        { x: 1725, y: 470 },
        { x: 2840, y: 470 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 820, y: 1070 },
        { x: 820, y: 1650 },
        { x: 1515, y: 1650 },
        { x: 1725, y: 1650 },
        { x: 2840, y: 1650 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 2840, y: 470 },
        { x: 2840, y: 1650 },
      ],
    },
  ],
  sheepSpawns: [
    { id: 'l15-s1', x: 820, y: 470 },
    { id: 'l15-s2', x: 820, y: 1650, behavior: 'wander', patrolSpeed: 50, patrolPath: [{ x: 820, y: 1320 }, { x: 820, y: 1650 }, { x: 1220, y: 1650 }] },
    { id: 'l15-s3', x: 1200, y: 470 },
    { id: 'l15-s4', x: 2040, y: 470, behavior: 'shy', patrolSpeed: 46, patrolPath: [{ x: 1860, y: 470 }, { x: 2280, y: 470 }] },
    { id: 'l15-s5', x: 2840, y: 470 },
    { id: 'l15-s6', x: 2440, y: 1070, behavior: 'wander', patrolSpeed: 52, patrolPath: [{ x: 2200, y: 1070 }, { x: 2680, y: 1070 }] },
    { id: 'l15-s7', x: 2840, y: 1070 },
    { id: 'l15-s8', x: 2040, y: 1650, behavior: 'shy', patrolSpeed: 46, patrolPath: [{ x: 1860, y: 1650 }, { x: 2300, y: 1650 }] },
    { id: 'l15-s9', x: 2840, y: 1650 },
    { id: 'l15-s10', x: 1220, y: 1650 },
  ],
  familyTalkQuestion: 'What is one peaceful thing you can do tonight before going to sleep?',
  obstacleCount: 58,
});

// ============================================================================
// CHAPTER 4 — STARLIGHT VALLEY (Levels 16–20)
// ============================================================================

const LEVEL_16 = buildLevel({
  id: 16,
  slug: 'twin-island-starlight',
  chapterId: 4,
  name: 'Twin-Island Starlight',
  mechanicsLabel: 'Big Flock (Flute)',
  theme: 'starlit',
  twilightStrength: 0.66,
  fireflyHints: true,
  maxComfortableChain: 5,
  world: { width: 3250, height: 2120 },
  shepherdStart: { x: 420, y: 1060 },
  sheepfold: makeSheepfold(100, 926, true),
  streams: [
    {
      width: 98,
      points: [
        { x: 1120, y: -60 },
        { x: 1120, y: 500 },
        { x: 1120, y: 1620 },
        { x: 1120, y: 2180 },
      ],
    },
    {
      width: 98,
      points: [
        { x: 2160, y: -60 },
        { x: 2160, y: 500 },
        { x: 2160, y: 1620 },
        { x: 2160, y: 2180 },
      ],
    },
  ],
  bridges: [
    { x: 1015, y: 456, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
    { x: 1015, y: 1556, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
    { x: 2055, y: 456, width: 210, height: 108, orientation: 'horizontal', style: 'stones' },
    { x: 2055, y: 1556, width: 210, height: 108, orientation: 'horizontal', style: 'stones' },
  ],
  paths: [
    {
      width: 78,
      points: [
        { x: 360, y: 1060 },
        { x: 740, y: 1060 },
        { x: 740, y: 510 },
        { x: 1015, y: 510 },
        { x: 1225, y: 510 },
        { x: 1640, y: 510 },
        { x: 2055, y: 510 },
        { x: 2265, y: 510 },
        { x: 2760, y: 510 },
      ],
    },
    {
      width: 78,
      points: [
        { x: 740, y: 1060 },
        { x: 740, y: 1610 },
        { x: 1015, y: 1610 },
        { x: 1225, y: 1610 },
        { x: 1640, y: 1610 },
        { x: 2055, y: 1610 },
        { x: 2265, y: 1610 },
        { x: 2760, y: 1610 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 1640, y: 510 },
        { x: 1640, y: 1610 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 2760, y: 510 },
        { x: 2760, y: 1610 },
      ],
    },
  ],
  sheepSpawns: [
    { id: 'l16-s1', x: 740, y: 510 },
    { id: 'l16-s2', x: 740, y: 1610 },
    { id: 'l16-s3', x: 1640, y: 510, behavior: 'wander', patrolSpeed: 50, patrolPath: [{ x: 1380, y: 510 }, { x: 1640, y: 510 }, { x: 1900, y: 510 }] },
    { id: 'l16-s4', x: 1640, y: 1060, behavior: 'shy', patrolSpeed: 46, patrolPath: [{ x: 1640, y: 740 }, { x: 1640, y: 1380 }] },
    { id: 'l16-s5', x: 1640, y: 1610, behavior: 'wander', patrolSpeed: 50, patrolPath: [{ x: 1380, y: 1610 }, { x: 1900, y: 1610 }] },
    { id: 'l16-s6', x: 2760, y: 510 },
    { id: 'l16-s7', x: 2760, y: 840, behavior: 'wander', patrolSpeed: 52, patrolPath: [{ x: 2760, y: 620 }, { x: 2760, y: 1120 }] },
    { id: 'l16-s8', x: 2760, y: 1280, behavior: 'shy', patrolSpeed: 46, patrolPath: [{ x: 2760, y: 1120 }, { x: 2760, y: 1540 }] },
    { id: 'l16-s9', x: 2760, y: 1610 },
    { id: 'l16-s10', x: 2480, y: 1610 },
  ],
  familyTalkQuestion: 'How do we take good care of a big group of friends or family members?',
  obstacleCount: 56,
});

const LEVEL_17 = buildLevel({
  id: 17,
  slug: 'sleepy-fox-meadow',
  chapterId: 4,
  name: 'Sleepy Fox Meadow',
  mechanicsLabel: 'Sleepy Fox & Breeze',
  theme: 'starlit',
  twilightStrength: 0.66,
  fireflyHints: true,
  maxComfortableChain: 5,
  world: { width: 3400, height: 2200 },
  shepherdStart: { x: 420, y: 1100 },
  sheepfold: makeSheepfold(100, 966, true),
  streams: [
    {
      width: 98,
      points: [
        { x: 1680, y: -60 },
        { x: 1680, y: 520 },
        { x: 1715, y: 1100 },
        { x: 1680, y: 1680 },
        { x: 1680, y: 2260 },
      ],
    },
  ],
  bridges: [
    { x: 1575, y: 506, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
    { x: 1575, y: 1586, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
  ],
  hazards: [
    {
      id: 'l17-h1',
      type: 'fox',
      speed: 62,
      radius: 24,
      loop: true,
      patrolPath: [
        { x: 1160, y: 560 },
        { x: 1420, y: 560 },
        { x: 1420, y: 800 },
        { x: 1160, y: 800 },
      ],
    },
    {
      id: 'l17-h2',
      type: 'breeze',
      speed: 68,
      radius: 24,
      loop: true,
      patrolPath: [
        { x: 2240, y: 920 },
        { x: 2660, y: 920 },
        { x: 2660, y: 1260 },
        { x: 2240, y: 1260 },
      ],
    },
  ],
  paths: [
    {
      width: 78,
      points: [
        { x: 360, y: 1100 },
        { x: 820, y: 1100 },
        { x: 820, y: 560 },
        { x: 1575, y: 560 },
        { x: 1785, y: 560 },
        { x: 2920, y: 560 },
      ],
    },
    {
      width: 78,
      points: [
        { x: 820, y: 1100 },
        { x: 820, y: 1640 },
        { x: 1575, y: 1640 },
        { x: 1785, y: 1640 },
        { x: 2920, y: 1640 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 2220, y: 560 },
        { x: 2220, y: 1640 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 2920, y: 560 },
        { x: 2920, y: 1640 },
      ],
    },
    {
      width: 72,
      points: [
        { x: 2220, y: 1100 },
        { x: 2920, y: 1100 },
      ],
    },
  ],
  sheepSpawns: [
    { id: 'l17-s1', x: 820, y: 560 },
    { id: 'l17-s2', x: 820, y: 1640 },
    { id: 'l17-s3', x: 1200, y: 1640, behavior: 'wander', patrolSpeed: 50, patrolPath: [{ x: 960, y: 1640 }, { x: 1420, y: 1640 }] },
    { id: 'l17-s4', x: 2000, y: 560 },
    { id: 'l17-s5', x: 2560, y: 560, behavior: 'shy', patrolSpeed: 46, patrolPath: [{ x: 2340, y: 560 }, { x: 2780, y: 560 }] },
    { id: 'l17-s6', x: 2920, y: 560 },
    { id: 'l17-s7', x: 2920, y: 1100, behavior: 'wander', patrolSpeed: 52, patrolPath: [{ x: 2920, y: 740 }, { x: 2920, y: 1460 }] },
    { id: 'l17-s8', x: 2560, y: 1100 },
    { id: 'l17-s9', x: 2920, y: 1640 },
    { id: 'l17-s10', x: 2560, y: 1640, behavior: 'shy', patrolSpeed: 46, patrolPath: [{ x: 2340, y: 1640 }, { x: 2780, y: 1640 }] },
    { id: 'l17-s11', x: 2000, y: 1640 },
  ],
  familyTalkQuestion: 'When something surprises you, what helps you take a calm breath and try again?',
  obstacleCount: 58,
});

const LEVEL_18 = buildLevel({
  id: 18,
  slug: 'river-labyrinth',
  chapterId: 4,
  name: 'River Labyrinth',
  mechanicsLabel: 'All Mechanics Mix',
  theme: 'starlit',
  twilightStrength: 0.7,
  fireflyHints: true,
  maxComfortableChain: 5,
  world: { width: 3520, height: 2280 },
  shepherdStart: { x: 420, y: 1140 },
  sheepfold: makeSheepfold(100, 1006, true),
  streams: [
    {
      width: 98,
      points: [
        { x: 1160, y: -60 },
        { x: 1160, y: 600 },
        { x: 1160, y: 1680 },
        { x: 1160, y: 2340 },
      ],
    },
    {
      width: 98,
      points: [
        { x: 2280, y: -60 },
        { x: 2280, y: 600 },
        { x: 2280, y: 1680 },
        { x: 2280, y: 2340 },
      ],
    },
  ],
  bridges: [
    { x: 1055, y: 486, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
    { x: 1055, y: 1666, width: 210, height: 108, orientation: 'horizontal', style: 'stones' },
    { x: 2175, y: 1086, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
    { x: 1580, y: 1098, width: 260, height: 84, orientation: 'horizontal', style: 'plank' },
  ],
  gates: [
    { id: 'l18-g1', x: 1032, y: 482, width: 28, height: 116, orientation: 'vertical', label: 'West Gate' },
    { id: 'l18-g2', x: 2152, y: 1082, width: 28, height: 116, orientation: 'vertical', label: 'Valley Gate' },
  ],
  switches: [
    { id: 'l18-sw1', type: 'floor', x: 760, y: 1720, radius: 36, targetGateId: 'l18-g1' },
    { id: 'l18-sw2', type: 'bell', x: 1720, y: 360, radius: 36, targetGateId: 'l18-g2' },
  ],
  slowZones: [
    { id: 'l18-m1', type: 'mud', x: 1710, y: 1140, rx: 145, ry: 88, slowFactor: 0.5 },
    { id: 'l18-m2', type: 'tallGrass', x: 2740, y: 680, rx: 160, ry: 90, slowFactor: 0.56 },
  ],
  hazards: [
    {
      id: 'l18-h1',
      type: 'fox',
      speed: 62,
      radius: 24,
      loop: true,
      patrolPath: [
        { x: 1620, y: 1540 },
        { x: 1920, y: 1540 },
        { x: 1920, y: 1760 },
        { x: 1620, y: 1760 },
      ],
    },
    {
      id: 'l18-h2',
      type: 'breeze',
      speed: 70,
      radius: 24,
      loop: true,
      patrolPath: [
        { x: 2680, y: 1520 },
        { x: 3040, y: 1520 },
        { x: 3040, y: 1780 },
        { x: 2680, y: 1780 },
      ],
    },
  ],
  paths: [
    {
      width: 78,
      points: [
        { x: 360, y: 1140 },
        { x: 760, y: 1140 },
        { x: 760, y: 540 },
        { x: 1055, y: 540 },
        { x: 1265, y: 540 },
        { x: 1720, y: 540 },
        { x: 1720, y: 360 },
      ],
    },
    {
      width: 76,
      points: [
        { x: 760, y: 1140 },
        { x: 760, y: 1720 },
        { x: 1055, y: 1720 },
        { x: 1265, y: 1720 },
        { x: 1460, y: 1720 },
        { x: 1460, y: 1140 },
        { x: 1460, y: 540 },
      ],
    },
    {
      width: 78,
      points: [
        { x: 1460, y: 1140 },
        { x: 2175, y: 1140 },
        { x: 2385, y: 1140 },
        { x: 3080, y: 1140 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 3080, y: 460 },
        { x: 3080, y: 1840 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 2620, y: 460 },
        { x: 3080, y: 460 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 2620, y: 1840 },
        { x: 3080, y: 1840 },
      ],
    },
  ],
  sheepSpawns: [
    { id: 'l18-s1', x: 760, y: 540 },
    { id: 'l18-s2', x: 760, y: 1460 },
    { id: 'l18-s3', x: 1460, y: 540, behavior: 'wander', patrolSpeed: 50, patrolPath: [{ x: 1460, y: 540 }, { x: 1460, y: 980 }] },
    { id: 'l18-s4', x: 1720, y: 540 },
    { id: 'l18-s5', x: 1460, y: 1720 },
    { id: 'l18-s6', x: 2620, y: 460, behavior: 'shy', patrolSpeed: 48, patrolPath: [{ x: 2620, y: 460 }, { x: 3080, y: 460 }] },
    { id: 'l18-s7', x: 3080, y: 460 },
    { id: 'l18-s8', x: 3080, y: 820, behavior: 'wander', patrolSpeed: 52, patrolPath: [{ x: 3080, y: 600 }, { x: 3080, y: 1060 }] },
    { id: 'l18-s9', x: 3080, y: 1140 },
    { id: 'l18-s10', x: 3080, y: 1840, behavior: 'shy', patrolSpeed: 48, patrolPath: [{ x: 2620, y: 1840 }, { x: 3080, y: 1840 }] },
    { id: 'l18-s11', x: 2620, y: 1840 },
  ],
  familyTalkQuestion: 'What makes your family feel like a safe, cozy home?',
  obstacleCount: 62,
});

const LEVEL_19 = buildLevel({
  id: 19,
  slug: 'starlight-ridge',
  chapterId: 4,
  name: 'Starlight Ridge',
  mechanicsLabel: '4 Bridges & 12 Sheep',
  theme: 'starlit',
  twilightStrength: 0.72,
  fireflyHints: true,
  maxComfortableChain: 6,
  world: { width: 3680, height: 2360 },
  shepherdStart: { x: 420, y: 1180 },
  sheepfold: makeSheepfold(100, 1046, true),
  streams: [
    {
      width: 98,
      points: [
        { x: 1240, y: -60 },
        { x: 1240, y: 580 },
        { x: 1240, y: 1780 },
        { x: 1240, y: 2420 },
      ],
    },
    {
      width: 98,
      points: [
        { x: 2440, y: -60 },
        { x: 2440, y: 580 },
        { x: 2440, y: 1780 },
        { x: 2440, y: 2420 },
      ],
    },
  ],
  bridges: [
    { x: 1135, y: 446, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
    { x: 1135, y: 1806, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
    { x: 2335, y: 446, width: 210, height: 108, orientation: 'horizontal', style: 'stones' },
    { x: 2335, y: 1806, width: 210, height: 108, orientation: 'horizontal', style: 'stones' },
  ],
  gates: [
    { id: 'l19-g1', x: 1112, y: 442, width: 28, height: 116, orientation: 'vertical', label: 'Ridge North' },
    { id: 'l19-g2', x: 2312, y: 1802, width: 28, height: 116, orientation: 'vertical', label: 'Ridge South' },
  ],
  switches: [
    { id: 'l19-sw1', type: 'bell', x: 820, y: 1180, radius: 36, targetGateId: 'l19-g1' },
    { id: 'l19-sw2', type: 'floor', x: 1840, y: 1180, radius: 36, targetGateId: 'l19-g2' },
  ],
  slowZones: [
    { id: 'l19-m1', type: 'tallGrass', x: 1840, y: 740, rx: 140, ry: 80, slowFactor: 0.56 },
    { id: 'l19-m2', type: 'mud', x: 3000, y: 1180, rx: 140, ry: 86, slowFactor: 0.52 },
  ],
  hazards: [
    {
      id: 'l19-h1',
      type: 'fox',
      speed: 64,
      radius: 24,
      loop: true,
      patrolPath: [
        { x: 1620, y: 1500 },
        { x: 2040, y: 1500 },
        { x: 2040, y: 1700 },
        { x: 1620, y: 1700 },
      ],
    },
  ],
  paths: [
    {
      width: 78,
      points: [
        { x: 360, y: 1180 },
        { x: 820, y: 1180 },
      ],
    },
    {
      width: 76,
      points: [
        { x: 760, y: 1180 },
        { x: 760, y: 500 },
        { x: 1135, y: 500 },
        { x: 1345, y: 500 },
        { x: 1840, y: 500 },
        { x: 2335, y: 500 },
        { x: 2545, y: 500 },
        { x: 3180, y: 500 },
      ],
    },
    {
      width: 76,
      points: [
        { x: 760, y: 1180 },
        { x: 760, y: 1860 },
        { x: 1135, y: 1860 },
        { x: 1345, y: 1860 },
        { x: 1840, y: 1860 },
        { x: 2335, y: 1860 },
        { x: 2545, y: 1860 },
        { x: 3180, y: 1860 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 1840, y: 500 },
        { x: 1840, y: 1860 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 3180, y: 500 },
        { x: 3180, y: 1860 },
      ],
    },
  ],
  sheepSpawns: [
    { id: 'l19-s1', x: 760, y: 500 },
    { id: 'l19-s2', x: 760, y: 1860 },
    { id: 'l19-s3', x: 1560, y: 500, behavior: 'wander', patrolSpeed: 52, patrolPath: [{ x: 1460, y: 500 }, { x: 1840, y: 500 }] },
    { id: 'l19-s4', x: 2120, y: 500, behavior: 'shy', patrolSpeed: 48, patrolPath: [{ x: 1840, y: 500 }, { x: 2220, y: 500 }] },
    { id: 'l19-s5', x: 1840, y: 920 },
    { id: 'l19-s6', x: 1840, y: 1420 },
    { id: 'l19-s7', x: 1560, y: 1860, behavior: 'wander', patrolSpeed: 50, patrolPath: [{ x: 1460, y: 1860 }, { x: 1840, y: 1860 }] },
    { id: 'l19-s8', x: 2120, y: 1860 },
    { id: 'l19-s9', x: 2860, y: 500, behavior: 'shy', patrolSpeed: 48, patrolPath: [{ x: 2640, y: 500 }, { x: 3180, y: 500 }] },
    { id: 'l19-s10', x: 3180, y: 920, behavior: 'wander', patrolSpeed: 54, patrolPath: [{ x: 3180, y: 660 }, { x: 3180, y: 1420 }] },
    { id: 'l19-s11', x: 3180, y: 1500 },
    { id: 'l19-s12', x: 2860, y: 1860, behavior: 'shy', patrolSpeed: 48, patrolPath: [{ x: 2640, y: 1860 }, { x: 3180, y: 1860 }] },
  ],
  familyTalkQuestion: 'Look how far the Good Shepherd walked — how does it feel to be loved that much?',
  obstacleCount: 64,
});

const LEVEL_20 = buildLevel({
  id: 20,
  slug: 'grand-starlight-finale',
  chapterId: 4,
  name: 'Grand Starlight Finale',
  subtitle: '12 Sheep • Golden Lamb',
  mechanicsLabel: 'Grand Finale',
  theme: 'starlit',
  twilightStrength: 0.72,
  fireflyHints: true,
  maxComfortableChain: 6,
  isGrandFinale: true,
  world: { width: 3840, height: 2460 },
  shepherdStart: { x: 430, y: 1230 },
  sheepfold: makeSheepfold(100, 1096, true),
  terrainZones: [
    // Four gentle themed biome washes across the Grand Finale world
    { type: 'meadowPatch', x: 650, y: 1230, rx: 520, ry: 480, color: 'rgba(138, 166, 120, 0.25)' },
    { type: 'meadowPatch', x: 1840, y: 620, rx: 540, ry: 420, color: 'rgba(93, 138, 168, 0.16)' },
    { type: 'meadowPatch', x: 1840, y: 1840, rx: 540, ry: 420, color: 'rgba(90, 118, 86, 0.26)' },
    { type: 'hill', x: 3260, y: 1230, rx: 540, ry: 680, color: 'rgba(53, 85, 112, 0.34)' },
  ],
  streams: [
    {
      width: 98,
      points: [
        { x: 1280, y: -60 },
        { x: 1280, y: 620 },
        { x: 1280, y: 1840 },
        { x: 1280, y: 2520 },
      ],
    },
    {
      width: 98,
      points: [
        { x: 2560, y: -60 },
        { x: 2560, y: 620 },
        { x: 2560, y: 1840 },
        { x: 2560, y: 2520 },
      ],
    },
  ],
  bridges: [
    { x: 1175, y: 466, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
    { x: 1175, y: 1886, width: 210, height: 108, orientation: 'horizontal', style: 'stones' },
    { x: 2455, y: 466, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
    { x: 2455, y: 1886, width: 210, height: 108, orientation: 'horizontal', style: 'wood' },
    { x: 1790, y: 1188, width: 260, height: 84, orientation: 'horizontal', style: 'plank' },
  ],
  gates: [
    { id: 'l20-g1', x: 1152, y: 462, width: 28, height: 116, orientation: 'vertical', label: 'Creek Gate' },
    { id: 'l20-g2', x: 2432, y: 462, width: 28, height: 116, orientation: 'vertical', label: 'Starlight Gate' },
  ],
  switches: [
    { id: 'l20-sw1', type: 'bell', x: 820, y: 900, radius: 36, targetGateId: 'l20-g1' },
    { id: 'l20-sw2', type: 'floor', x: 1920, y: 1580, radius: 36, targetGateId: 'l20-g2' },
  ],
  slowZones: [
    { id: 'l20-m1', type: 'mud', x: 1920, y: 1230, rx: 145, ry: 88, slowFactor: 0.5 },
    { id: 'l20-m2', type: 'tallGrass', x: 3000, y: 860, rx: 145, ry: 86, slowFactor: 0.56 },
    { id: 'l20-m3', type: 'mud', x: 3000, y: 1620, rx: 145, ry: 86, slowFactor: 0.52 },
  ],
  hazards: [
    {
      id: 'l20-h1',
      type: 'fox',
      speed: 62,
      radius: 24,
      loop: true,
      patrolPath: [
        { x: 1600, y: 780 },
        { x: 2180, y: 780 },
        { x: 2180, y: 980 },
        { x: 1600, y: 980 },
      ],
    },
    {
      id: 'l20-h2',
      type: 'breeze',
      speed: 70,
      radius: 24,
      loop: true,
      patrolPath: [
        { x: 2860, y: 1020 },
        { x: 3180, y: 1020 },
        { x: 3180, y: 1440 },
        { x: 2860, y: 1440 },
      ],
    },
  ],
  paths: [
    {
      width: 78,
      points: [
        { x: 360, y: 1230 },
        { x: 820, y: 1230 },
      ],
    },
    {
      width: 76,
      points: [
        { x: 820, y: 1230 },
        { x: 820, y: 900 },
        { x: 820, y: 520 },
        { x: 1175, y: 520 },
        { x: 1385, y: 520 },
        { x: 1920, y: 520 },
        { x: 2455, y: 520 },
        { x: 2665, y: 520 },
        { x: 3340, y: 520 },
      ],
    },
    {
      width: 76,
      points: [
        { x: 820, y: 1230 },
        { x: 820, y: 1940 },
        { x: 1175, y: 1940 },
        { x: 1385, y: 1940 },
        { x: 1920, y: 1940 },
        { x: 2455, y: 1940 },
        { x: 2665, y: 1940 },
        { x: 3340, y: 1940 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 1920, y: 520 },
        { x: 1920, y: 1230 },
        { x: 1920, y: 1580 },
        { x: 1920, y: 1940 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 1620, y: 1230 },
        { x: 2220, y: 1230 },
      ],
    },
    {
      width: 74,
      points: [
        { x: 3340, y: 520 },
        { x: 3340, y: 1940 },
      ],
    },
    {
      width: 72,
      points: [
        { x: 3340, y: 1230 },
        { x: 3560, y: 1230 },
      ],
    },
  ],
  sheepSpawns: [
    { id: 'l20-s1', name: 'Meadow', x: 820, y: 520 },
    { id: 'l20-s2', name: 'Clover', x: 820, y: 1940 },
    { id: 'l20-s3', name: 'Pip', x: 1560, y: 520, behavior: 'wander', patrolSpeed: 52, patrolPath: [{ x: 1480, y: 520 }, { x: 1920, y: 520 }] },
    { id: 'l20-s4', name: 'Willow', x: 2220, y: 520, behavior: 'shy', patrolSpeed: 48, patrolPath: [{ x: 1920, y: 520 }, { x: 2320, y: 520 }] },
    { id: 'l20-s5', name: 'Juniper', x: 1620, y: 1230 },
    { id: 'l20-s6', name: 'Bramble', x: 2220, y: 1230 },
    { id: 'l20-s7', name: 'Daisy', x: 1560, y: 1940, behavior: 'wander', patrolSpeed: 52, patrolPath: [{ x: 1480, y: 1940 }, { x: 1920, y: 1940 }] },
    { id: 'l20-s8', name: 'Moss', x: 2220, y: 1940 },
    { id: 'l20-s9', name: 'Starry', x: 2960, y: 520, behavior: 'shy', patrolSpeed: 48, patrolPath: [{ x: 2780, y: 520 }, { x: 3340, y: 520 }] },
    { id: 'l20-s10', name: 'Cloud', x: 3340, y: 860, behavior: 'wander', patrolSpeed: 54, patrolPath: [{ x: 3340, y: 620 }, { x: 3340, y: 1120 }] },
    { id: 'l20-s11', name: 'Luma', x: 2960, y: 1940, behavior: 'shy', patrolSpeed: 48, patrolPath: [{ x: 2780, y: 1940 }, { x: 3340, y: 1940 }] },
    {
      id: 'l20-s12',
      name: 'Goldie',
      x: 3560,
      y: 1230,
      behavior: 'shy',
      isGoldenLamb: true,
      patrolSpeed: 44,
      patrolPath: [
        { x: 3380, y: 1230 },
        { x: 3560, y: 1230 },
      ],
    },
  ],
  verse: {
    text: 'Rejoice with me! I have found my lost sheep.',
    reference: 'Luke 15:6 (NIrV)',
  },
  familyTalkQuestion:
    'Who can we celebrate with this week and share the good news that God loves them?',
  obstacleCount: 68,
});

export const LEVELS = [
  LEVEL_1,
  LEVEL_2,
  LEVEL_3,
  LEVEL_4,
  LEVEL_5,
  LEVEL_6,
  LEVEL_7,
  LEVEL_8,
  LEVEL_9,
  LEVEL_10,
  LEVEL_11,
  LEVEL_12,
  LEVEL_13,
  LEVEL_14,
  LEVEL_15,
  LEVEL_16,
  LEVEL_17,
  LEVEL_18,
  LEVEL_19,
  LEVEL_20,
];

export function getLevelById(id) {
  const numericId = Number(id);
  return LEVELS.find((level) => level.id === numericId) || LEVELS[0];
}

export function getChapterForLevel(levelId) {
  const numericId = Number(levelId);
  return CHAPTERS.find((chapter) => chapter.levels.includes(numericId)) || CHAPTERS[0];
}

function translateWithFallback(t, key, fallback) {
  if (typeof t === 'function') {
    const value = t(key);
    if (typeof value === 'string' && value !== '' && value !== key) {
      return value;
    }
  }
  return fallback;
}

export function getLocalizedChapterText(chapter, t) {
  const prefix = `adventures.good_shepherd.chapters.${chapter.id}`;
  return {
    name: translateWithFallback(t, `${prefix}.name`, chapter.name),
    subtitle: translateWithFallback(t, `${prefix}.subtitle`, chapter.subtitle),
    description: translateWithFallback(t, `${prefix}.description`, chapter.description),
  };
}

export function getLocalizedLevelText(level, t) {
  const prefix = `adventures.good_shepherd.levels.${level.id}`;
  const isFinale = Boolean(level.isGrandFinale);
  const verseTextKey = isFinale
    ? 'adventures.good_shepherd.verses.finale_text'
    : 'adventures.good_shepherd.verses.default_text';
  const verseRefKey = isFinale
    ? 'adventures.good_shepherd.verses.finale_ref'
    : 'adventures.good_shepherd.verses.default_ref';

  return {
    name: translateWithFallback(t, `${prefix}.name`, level.name),
    subtitle: translateWithFallback(t, `${prefix}.subtitle`, level.subtitle),
    mechanicsLabel: level.mechanicsLabel
      ? translateWithFallback(t, `${prefix}.mechanics`, level.mechanicsLabel)
      : '',
    familyTalkQuestion: translateWithFallback(
      t,
      `${prefix}.question`,
      level.familyTalkQuestion,
    ),
    verseText: translateWithFallback(t, verseTextKey, level.verse?.text || VERSE_DEFAULT.text),
    verseRef: translateWithFallback(
      t,
      verseRefKey,
      level.verse?.reference || VERSE_DEFAULT.reference,
    ),
    minimapHint: level.minimapHint
      ? translateWithFallback(
          t,
          `adventures.good_shepherd.toasts.minimap_hint_${level.id}`,
          level.minimapHint,
        )
      : null,
    stickerTitle: translateWithFallback(
      t,
      'adventures.good_shepherd.sticker.good_shepherd',
      level.stickerTitle || 'The Good Shepherd',
    ),
  };
}
