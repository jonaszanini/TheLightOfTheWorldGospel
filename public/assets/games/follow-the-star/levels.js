/**
 * Data-driven 20-stage catalog for "Follow the Star"
 * (Matthew 2:1-12, Psalm 119:105, Luke 2:11 — NIrV).
 * Organized into 4 storybook sceneries of 5 handcrafted stages each,
 * with 3 age-friendly difficulty modes and zero external assets.
 */

export const LOGICAL_W = 1280;
export const LOGICAL_H = 720;
export const GROUND_Y = 580;

const GIFT_NAMES = {
  gold: 'Gift of Gold',
  frankincense: 'Gift of Frankincense',
  myrrh: 'Gift of Myrrh',
};

export const SCENERIES = [
  {
    id: 1,
    name: 'Eastern Oasis & Golden Dunes',
    shortName: 'Eastern Oasis',
    sky: ['#8C6B7A', '#E09F3E', '#F4D06F'],
    isDark: false,
    stickerId: 'star-oasis-traveler',
    stickerTitle: 'Oasis Traveler',
    verse: {
      text: 'When they saw the star, they were filled with joy.',
      reference: 'Matthew 2:10 (NIrV)',
    },
    stages: [1, 2, 3, 4, 5],
  },
  {
    id: 2,
    name: 'Starlit Desert Canyon',
    shortName: 'Starlit Canyon',
    sky: ['#1E3145', '#355570', '#C86D51'],
    isDark: true,
    stickerId: 'star-canyon-seeker',
    stickerTitle: 'Canyon Seeker',
    verse: {
      text: 'We saw his star when it rose. Now we have come to worship him.',
      reference: 'Matthew 2:2 (NIrV)',
    },
    stages: [6, 7, 8, 9, 10],
  },
  {
    id: 3,
    name: 'Judean Olive Hills',
    shortName: 'Olive Hills',
    sky: ['#1A2D40', '#253C52', '#4F6342'],
    isDark: true,
    stickerId: 'star-hillside-guide',
    stickerTitle: 'Hillside Guide',
    verse: {
      text: 'Your word is like a lamp that shows me the way.',
      reference: 'Psalm 119:105 (NIrV)',
    },
    stages: [11, 12, 13, 14, 15],
  },
  {
    id: 4,
    name: 'The Road to Bethlehem',
    shortName: 'Bethlehem Road',
    sky: ['#131F2E', '#1A2A3D', '#355570'],
    isDark: true,
    stickerId: 'star-bethlehem-joy',
    stickerTitle: 'Star of Bethlehem',
    verse: {
      text: 'Today in the town of David a Savior has been born to you.',
      reference: 'Luke 2:11 (NIrV)',
    },
    stages: [16, 17, 18, 19, 20],
  },
];

export const DIFFICULTIES = {
  easy: {
    id: 'easy',
    name: 'Little Traveler',
    ageLabel: 'Ages 3–4',
    description: 'Gentle trot, extra generous jump, calm rolling leaves.',
    speedMultiplier: 0.8,
    jumpMultiplier: 1.15,
    rollingSpeedMultiplier: 0.65,
    giftHeightScale: 0.88,
  },
  normal: {
    id: 'normal',
    name: 'Brave Seeker',
    ageLabel: 'Ages 5–6',
    description: 'Balanced storybook platforming rhythm.',
    speedMultiplier: 1.0,
    jumpMultiplier: 1.0,
    rollingSpeedMultiplier: 1.0,
    giftHeightScale: 1.0,
  },
  challenge: {
    id: 'challenge',
    name: 'Master Astronomer',
    ageLabel: 'Ages 7–8',
    description: 'Livelier camel trot and brisker rolling hops.',
    speedMultiplier: 1.22,
    jumpMultiplier: 0.96,
    rollingSpeedMultiplier: 1.32,
    giftHeightScale: 1.04,
  },
};

function plat(x, y, w, h = 24, kind = 'sand_mound') {
  return { x, y, w, h, kind };
}

function obs(x, w, h, kind = 'stone', baseY = GROUND_Y) {
  return { x, y: baseY - h, w, h, kind };
}

function haz(x, w, kind = 'oasis_pool') {
  return { x, w, kind };
}

function roller(id, type, minX, maxX, speed, radius = 20, phase = 0, startX = null) {
  return {
    id,
    type,
    minX,
    maxX,
    startX: startX === null ? Math.round((minX + maxX) / 2) : startX,
    speed,
    radius,
    phase,
  };
}

function gift(stageId, index, type, x, y) {
  return {
    id: `s${stageId}-g${index + 1}`,
    type,
    name: GIFT_NAMES[type] || 'Royal Gift',
    x,
    y,
  };
}

function sparkArc(prefix, startX, endX, baseY, peakHeight, count) {
  const out = [];
  if (count <= 1) {
    out.push({ id: `${prefix}-1`, x: Math.round((startX + endX) / 2), y: Math.round(baseY - peakHeight) });
    return out;
  }
  for (let i = 0; i < count; i += 1) {
    const t = i / (count - 1);
    const x = Math.round(startX + (endX - startX) * t);
    const arc = 4 * t * (1 - t);
    const y = Math.round(baseY - arc * peakHeight);
    out.push({ id: `${prefix}-${i + 1}`, x, y });
  }
  return out;
}

function sparkLine(prefix, startX, endX, y, count) {
  const out = [];
  if (count <= 1) {
    out.push({ id: `${prefix}-1`, x: Math.round((startX + endX) / 2), y: Math.round(y) });
    return out;
  }
  for (let i = 0; i < count; i += 1) {
    const t = i / (count - 1);
    out.push({
      id: `${prefix}-${i + 1}`,
      x: Math.round(startX + (endX - startX) * t),
      y: Math.round(y),
    });
  }
  return out;
}

function sceneryFor(sceneryId) {
  return SCENERIES.find((scenery) => scenery.id === sceneryId) || SCENERIES[0];
}

function makeStage({
  id,
  sceneryId,
  name,
  length,
  landmarkType,
  isGrandFinale = false,
  stickerReward = null,
  familyTalkQuestion,
  platforms = [],
  obstacles = [],
  hazards = [],
  rollers = [],
  sparkles = [],
  gifts = [],
}) {
  const scenery = sceneryFor(sceneryId);
  return {
    id,
    sceneryId,
    name,
    length,
    isGrandFinale,
    landmarkType,
    verse: { ...scenery.verse },
    familyTalkQuestion,
    stickerReward,
    platforms,
    obstacles,
    hazards,
    rollers,
    sparkles,
    gifts,
  };
}

export const STAGES = [
  // =========================================================================
  // Scenery 1: Eastern Oasis & Golden Dunes (Stages 1–5, no rollers)
  // =========================================================================
  makeStage({
    id: 1,
    sceneryId: 1,
    name: 'First Steps Under the Star',
    length: 2600,
    landmarkType: 'oasis',
    familyTalkQuestion: 'What makes you feel excited when you start a brand new adventure?',
    platforms: [
      plat(740, 515, 220, 26, 'sand_mound'),
      plat(1240, 505, 240, 26, 'sand_mound'),
      plat(1820, 510, 230, 26, 'wood_step'),
    ],
    obstacles: [
      obs(530, 52, 34, 'stone'),
      obs(1600, 58, 38, 'stone'),
    ],
    hazards: [],
    rollers: [],
    sparkles: [
      ...sparkArc('s1-a1', 460, 650, 540, 72, 4),
      ...sparkLine('s1-l1', 775, 925, 470, 3),
      ...sparkLine('s1-l2', 1280, 1440, 460, 3),
      ...sparkArc('s1-a2', 1530, 1730, 536, 78, 4),
      ...sparkLine('s1-l3', 1860, 2015, 465, 3),
    ],
    gifts: [
      gift(1, 0, 'gold', 850, 425),
      gift(1, 1, 'frankincense', 1360, 415),
      gift(1, 2, 'myrrh', 1995, 420),
    ],
  }),

  makeStage({
    id: 2,
    sceneryId: 1,
    name: 'Palm Tree Path',
    length: 2800,
    landmarkType: 'oasis',
    familyTalkQuestion: 'How does it feel to look up at the stars together with your family?',
    platforms: [
      plat(620, 510, 210, 26, 'sand_mound'),
      plat(940, 450, 200, 24, 'wood_step'),
      plat(1420, 505, 230, 26, 'sand_mound'),
      plat(1960, 495, 210, 26, 'sand_mound'),
    ],
    obstacles: [
      obs(450, 50, 36, 'stone'),
      obs(1230, 44, 42, 'cactus'),
      obs(1770, 52, 40, 'cactus'),
    ],
    hazards: [],
    rollers: [],
    sparkles: [
      ...sparkArc('s2-a1', 390, 560, 538, 70, 4),
      ...sparkLine('s2-l1', 660, 795, 468, 3),
      ...sparkLine('s2-l2', 980, 1105, 408, 3),
      ...sparkArc('s2-a2', 1170, 1340, 534, 84, 4),
      ...sparkLine('s2-l3', 1465, 1605, 462, 3),
      ...sparkArc('s2-a3', 1715, 1875, 532, 82, 4),
    ],
    gifts: [
      gift(2, 0, 'gold', 725, 420),
      gift(2, 1, 'frankincense', 1535, 415),
      gift(2, 2, 'myrrh', 2115, 405),
    ],
  }),

  makeStage({
    id: 3,
    sceneryId: 1,
    name: 'Oasis Crossing',
    length: 3000,
    landmarkType: 'oasis',
    familyTalkQuestion: 'Who helps guide you when you are trying something new?',
    platforms: [
      plat(640, 520, 115, 22, 'stepping_stone'),
      plat(805, 500, 115, 22, 'stepping_stone'),
      plat(970, 520, 115, 22, 'stepping_stone'),
      plat(1420, 495, 220, 26, 'sand_mound'),
      plat(1870, 520, 270, 22, 'bridge'),
      plat(2260, 490, 190, 26, 'wood_step'),
    ],
    obstacles: [
      obs(450, 54, 36, 'stone'),
      obs(1220, 46, 42, 'cactus'),
    ],
    hazards: [
      haz(620, 485, 'oasis_pool'),
      haz(1840, 330, 'oasis_pool'),
    ],
    rollers: [],
    sparkles: [
      ...sparkArc('s3-a1', 400, 555, 536, 70, 3),
      ...sparkArc('s3-a2', 640, 1085, 482, 58, 6),
      ...sparkLine('s3-l1', 1460, 1600, 450, 3),
      ...sparkLine('s3-l2', 1905, 2105, 476, 4),
      ...sparkArc('s3-a3', 2180, 2380, 470, 56, 3),
    ],
    gifts: [
      gift(3, 0, 'gold', 862, 412),
      gift(3, 1, 'frankincense', 1530, 405),
      gift(3, 2, 'myrrh', 2355, 402),
    ],
  }),

  makeStage({
    id: 4,
    sceneryId: 1,
    name: 'Golden Dune Hops',
    length: 3200,
    landmarkType: 'oasis',
    familyTalkQuestion: 'What is one joyful thing God has given our family to enjoy?',
    platforms: [
      plat(580, 510, 180, 26, 'sand_mound'),
      plat(840, 435, 190, 24, 'sand_mound'),
      plat(1110, 505, 180, 26, 'sand_mound'),
      plat(1560, 500, 160, 24, 'wood_step'),
      plat(1790, 415, 190, 24, 'sand_mound'),
      plat(2050, 485, 180, 24, 'sand_mound'),
      plat(2480, 505, 220, 26, 'sand_mound'),
    ],
    obstacles: [
      obs(410, 54, 38, 'stone'),
      obs(1390, 48, 44, 'cactus'),
      obs(2320, 58, 42, 'stone'),
    ],
    hazards: [],
    rollers: [],
    sparkles: [
      ...sparkArc('s4-a1', 360, 520, 536, 74, 3),
      ...sparkArc('s4-a2', 620, 990, 465, 92, 5),
      ...sparkLine('s4-l1', 1140, 1260, 460, 3),
      ...sparkArc('s4-a3', 1335, 1495, 530, 82, 3),
      ...sparkArc('s4-a4', 1620, 2140, 455, 96, 5),
      ...sparkLine('s4-l2', 2520, 2660, 462, 3),
    ],
    gifts: [
      gift(4, 0, 'gold', 935, 345),
      gift(4, 1, 'frankincense', 1885, 325),
      gift(4, 2, 'myrrh', 2590, 415),
    ],
  }),

  makeStage({
    id: 5,
    sceneryId: 1,
    name: 'Leaving the Oasis',
    length: 3400,
    landmarkType: 'oasis',
    stickerReward: { id: 'star-oasis-traveler', title: 'Oasis Traveler' },
    familyTalkQuestion: 'When we see something bright and good like the star, how can we share joy?',
    platforms: [
      plat(620, 520, 115, 22, 'stepping_stone'),
      plat(795, 490, 115, 22, 'stepping_stone'),
      plat(970, 520, 115, 22, 'stepping_stone'),
      plat(1320, 495, 210, 26, 'sand_mound'),
      plat(1610, 410, 190, 24, 'wood_step'),
      plat(1960, 515, 290, 22, 'bridge'),
      plat(2410, 495, 180, 26, 'sand_mound'),
      plat(2670, 420, 210, 24, 'sand_mound'),
    ],
    obstacles: [
      obs(440, 52, 38, 'stone'),
      obs(1180, 48, 44, 'cactus'),
      obs(2295, 52, 42, 'stone'),
    ],
    hazards: [
      haz(600, 505, 'oasis_pool'),
      haz(1930, 350, 'oasis_pool'),
    ],
    rollers: [],
    sparkles: [
      ...sparkArc('s5-a1', 390, 540, 536, 74, 3),
      ...sparkArc('s5-a2', 640, 1080, 476, 68, 5),
      ...sparkLine('s5-l1', 1360, 1495, 450, 3),
      ...sparkLine('s5-l2', 1650, 1760, 366, 3),
      ...sparkLine('s5-l3', 2000, 2210, 470, 4),
      ...sparkArc('s5-a3', 2460, 2820, 458, 92, 5),
    ],
    gifts: [
      gift(5, 0, 'gold', 852, 398),
      gift(5, 1, 'frankincense', 1705, 320),
      gift(5, 2, 'myrrh', 2775, 330),
    ],
  }),

  // =========================================================================
  // Scenery 2: Starlit Desert Canyon (Stages 6–10, no rollers)
  // =========================================================================
  makeStage({
    id: 6,
    sceneryId: 2,
    name: 'Red Rock Trail',
    length: 3500,
    landmarkType: 'arch',
    familyTalkQuestion: 'What helps you stay curious and keep going on a longer trail?',
    platforms: [
      plat(580, 500, 210, 26, 'sandstone'),
      plat(880, 420, 210, 26, 'sandstone'),
      plat(1420, 500, 220, 26, 'sandstone'),
      plat(1900, 500, 180, 26, 'sandstone'),
      plat(2150, 415, 210, 26, 'sandstone'),
      plat(2620, 495, 230, 26, 'sandstone'),
    ],
    obstacles: [
      obs(410, 58, 42, 'boulder'),
      obs(1230, 62, 46, 'boulder'),
      obs(1730, 50, 44, 'cactus'),
      obs(2470, 56, 44, 'boulder'),
    ],
    hazards: [],
    rollers: [],
    sparkles: [
      ...sparkArc('s6-a1', 355, 520, 530, 82, 3),
      ...sparkLine('s6-l1', 625, 750, 455, 3),
      ...sparkLine('s6-l2', 925, 1055, 376, 3),
      ...sparkArc('s6-a2', 1170, 1345, 528, 86, 4),
      ...sparkLine('s6-l3', 1465, 1595, 456, 3),
      ...sparkArc('s6-a3', 1960, 2300, 455, 92, 4),
      ...sparkLine('s6-l4', 2665, 2810, 452, 3),
    ],
    gifts: [
      gift(6, 0, 'gold', 985, 332),
      gift(6, 1, 'frankincense', 2255, 325),
      gift(6, 2, 'myrrh', 2735, 405),
    ],
  }),

  makeStage({
    id: 7,
    sceneryId: 2,
    name: 'Canyon Arches',
    length: 3650,
    landmarkType: 'arch',
    familyTalkQuestion: 'Who is someone brave in our family who loves helping others?',
    platforms: [
      plat(580, 500, 175, 26, 'sandstone'),
      plat(815, 405, 220, 26, 'sandstone'),
      plat(1095, 495, 175, 26, 'sandstone'),
      plat(1520, 520, 120, 22, 'stepping_stone'),
      plat(1710, 480, 130, 22, 'stepping_stone'),
      plat(1910, 520, 120, 22, 'stepping_stone'),
      plat(2280, 495, 190, 26, 'sandstone'),
      plat(2550, 400, 210, 26, 'sandstone'),
      plat(2840, 495, 190, 26, 'sandstone'),
    ],
    obstacles: [
      obs(410, 56, 44, 'boulder'),
      obs(1360, 54, 42, 'stone'),
      obs(2130, 58, 46, 'boulder'),
    ],
    hazards: [
      haz(1495, 560, 'dry_stream'),
    ],
    rollers: [],
    sparkles: [
      ...sparkArc('s7-a1', 625, 1215, 456, 102, 5),
      ...sparkArc('s7-a2', 1525, 2025, 470, 74, 5),
      ...sparkArc('s7-a3', 2080, 2240, 528, 80, 3),
      ...sparkArc('s7-a4', 2335, 2970, 452, 98, 5),
      ...sparkLine('s7-l1', 2875, 2995, 452, 3),
    ],
    gifts: [
      gift(7, 0, 'gold', 925, 315),
      gift(7, 1, 'frankincense', 1775, 390),
      gift(7, 2, 'myrrh', 2655, 312),
    ],
  }),

  makeStage({
    id: 8,
    sceneryId: 2,
    name: 'Twin Boulders',
    length: 3800,
    landmarkType: 'arch',
    familyTalkQuestion: 'When you see two tricky rocks in your way, what calm plan can you make?',
    platforms: [
      plat(680, 505, 190, 26, 'sandstone'),
      plat(1090, 475, 190, 26, 'sandstone'),
      plat(1540, 495, 210, 26, 'sandstone'),
      plat(1820, 405, 200, 26, 'sandstone'),
      plat(2280, 495, 190, 26, 'sandstone'),
      plat(2560, 410, 190, 26, 'sandstone'),
      plat(2980, 500, 220, 26, 'sandstone'),
    ],
    obstacles: [
      obs(420, 56, 44, 'boulder'),
      obs(535, 58, 48, 'boulder'),
      obs(935, 50, 46, 'cactus'),
      obs(1365, 56, 44, 'boulder'),
      obs(2100, 58, 46, 'boulder'),
      obs(2825, 52, 42, 'boulder'),
      obs(3310, 54, 44, 'stone'),
    ],
    hazards: [],
    rollers: [],
    sparkles: [
      ...sparkArc('s8-a1', 370, 625, 522, 86, 4),
      ...sparkLine('s8-l1', 725, 830, 460, 3),
      ...sparkLine('s8-l2', 1135, 1245, 430, 3),
      ...sparkArc('s8-a2', 1600, 1980, 456, 98, 5),
      ...sparkArc('s8-a3', 2045, 2215, 526, 84, 3),
      ...sparkLine('s8-l3', 2600, 2715, 365, 3),
      ...sparkArc('s8-a4', 2770, 2930, 526, 84, 3),
    ],
    gifts: [
      gift(8, 0, 'gold', 1185, 385),
      gift(8, 1, 'frankincense', 1920, 315),
      gift(8, 2, 'myrrh', 3090, 410),
    ],
  }),

  makeStage({
    id: 9,
    sceneryId: 2,
    name: 'Whispering Valley',
    length: 3950,
    landmarkType: 'overlook',
    familyTalkQuestion: 'What sounds do you love listening to when the evening gets quiet?',
    platforms: [
      plat(560, 505, 180, 26, 'sandstone'),
      plat(810, 420, 180, 26, 'sandstone'),
      plat(1060, 340, 210, 26, 'sandstone'),
      plat(1520, 515, 120, 22, 'stepping_stone'),
      plat(1710, 480, 125, 22, 'stepping_stone'),
      plat(1900, 515, 120, 22, 'stepping_stone'),
      plat(2240, 500, 190, 26, 'sandstone'),
      plat(2520, 415, 200, 26, 'sandstone'),
      plat(2820, 495, 190, 26, 'sandstone'),
      plat(3190, 495, 230, 26, 'sandstone'),
    ],
    obstacles: [
      obs(390, 54, 42, 'stone'),
      obs(1345, 58, 46, 'boulder'),
      obs(2095, 50, 44, 'cactus'),
      obs(3050, 58, 46, 'boulder'),
    ],
    hazards: [
      haz(1495, 550, 'dry_stream'),
    ],
    rollers: [],
    sparkles: [
      ...sparkArc('s9-a1', 610, 1210, 420, 125, 5),
      ...sparkArc('s9-a2', 1530, 2010, 468, 72, 5),
      ...sparkLine('s9-l1', 2280, 2395, 455, 3),
      ...sparkLine('s9-l2', 2560, 2680, 370, 3),
      ...sparkArc('s9-a3', 2985, 3155, 524, 88, 3),
      ...sparkLine('s9-l3', 3235, 3380, 452, 3),
    ],
    gifts: [
      gift(9, 0, 'gold', 1165, 250),
      gift(9, 1, 'frankincense', 1772, 392),
      gift(9, 2, 'myrrh', 3305, 405),
    ],
  }),

  makeStage({
    id: 10,
    sceneryId: 2,
    name: 'High Mesa Overlook',
    length: 4150,
    landmarkType: 'overlook',
    stickerReward: { id: 'star-canyon-seeker', title: 'Canyon Seeker' },
    familyTalkQuestion: 'What does it mean to worship Jesus with a thankful heart?',
    platforms: [
      plat(580, 500, 175, 26, 'sandstone'),
      plat(820, 410, 180, 26, 'sandstone'),
      plat(1070, 320, 220, 26, 'sandstone'),
      plat(1440, 495, 180, 26, 'sandstone'),
      plat(1720, 515, 280, 22, 'bridge'),
      plat(2130, 495, 180, 26, 'sandstone'),
      plat(2390, 405, 190, 26, 'sandstone'),
      plat(2660, 315, 220, 26, 'sandstone'),
      plat(3040, 485, 200, 26, 'sandstone'),
      plat(3320, 405, 220, 26, 'sandstone'),
    ],
    obstacles: [
      obs(410, 58, 44, 'boulder'),
      obs(1340, 48, 42, 'cactus'),
      obs(2920, 58, 48, 'boulder'),
    ],
    hazards: [
      haz(1690, 340, 'dry_stream'),
    ],
    rollers: [],
    sparkles: [
      ...sparkLine('s10-l1', 620, 725, 455, 3),
      ...sparkLine('s10-l2', 860, 965, 366, 3),
      ...sparkLine('s10-l3', 1115, 1255, 275, 3),
      ...sparkLine('s10-l4', 1765, 1960, 468, 4),
      ...sparkArc('s10-a1', 2180, 2780, 430, 130, 5),
      ...sparkArc('s10-a2', 2860, 3005, 520, 88, 3),
      ...sparkLine('s10-l5', 3365, 3500, 362, 3),
    ],
    gifts: [
      gift(10, 0, 'gold', 1180, 232),
      gift(10, 1, 'frankincense', 2770, 228),
      gift(10, 2, 'myrrh', 3430, 318),
    ],
  }),

  // =========================================================================
  // Scenery 3: Judean Olive Hills (Stages 11–15, gentle wind_leaf / tumbleweed rollers)
  // =========================================================================
  makeStage({
    id: 11,
    sceneryId: 3,
    name: 'Olive Grove Breeze',
    length: 4250,
    landmarkType: 'village',
    familyTalkQuestion: 'How is God’s Word like a glowing lantern when it gets dark outside?',
    platforms: [
      plat(620, 505, 220, 24, 'terrace'),
      plat(1140, 515, 280, 22, 'bridge'),
      plat(1720, 495, 210, 24, 'terrace'),
      plat(2010, 415, 200, 24, 'terrace'),
      plat(2620, 500, 220, 24, 'terrace'),
      plat(3220, 495, 240, 24, 'terrace'),
    ],
    obstacles: [
      obs(430, 56, 40, 'bush'),
      obs(970, 58, 44, 'bush'),
      obs(1560, 56, 42, 'stone'),
      obs(2970, 62, 46, 'bush'),
    ],
    hazards: [
      haz(1110, 340, 'brook'),
    ],
    rollers: [
      roller('s11-r1', 'wind_leaf', 2260, 2560, 58, 19, 0.2),
    ],
    sparkles: [
      ...sparkArc('s11-a1', 375, 540, 532, 76, 3),
      ...sparkLine('s11-l1', 665, 800, 460, 3),
      ...sparkLine('s11-l2', 1185, 1380, 468, 4),
      ...sparkArc('s11-a2', 1775, 2170, 455, 92, 4),
      ...sparkArc('s11-a3', 2310, 2510, 526, 86, 4),
      ...sparkLine('s11-l3', 3265, 3420, 452, 3),
    ],
    gifts: [
      gift(11, 0, 'gold', 1280, 425),
      gift(11, 1, 'frankincense', 2110, 325),
      gift(11, 2, 'myrrh', 3340, 405),
    ],
  }),

  makeStage({
    id: 12,
    sceneryId: 3,
    name: "Shepherd's Bridges",
    length: 4400,
    landmarkType: 'village',
    familyTalkQuestion: 'Who are the kind helpers in your life who look after you like a shepherd?',
    platforms: [
      plat(620, 515, 280, 22, 'bridge'),
      plat(1060, 495, 200, 24, 'terrace'),
      plat(1580, 515, 120, 22, 'stepping_stone'),
      plat(1770, 480, 125, 22, 'stepping_stone'),
      plat(1960, 515, 120, 22, 'stepping_stone'),
      plat(2480, 495, 210, 24, 'terrace'),
      plat(2780, 415, 200, 24, 'terrace'),
      plat(3220, 515, 300, 22, 'bridge'),
    ],
    obstacles: [
      obs(440, 54, 42, 'bush'),
      obs(1420, 58, 44, 'stone'),
      obs(3080, 56, 42, 'bush'),
      obs(3760, 62, 46, 'boulder'),
    ],
    hazards: [
      haz(590, 340, 'brook'),
      haz(1555, 550, 'brook'),
      haz(3190, 360, 'brook'),
    ],
    rollers: [
      roller('s12-r1', 'wind_leaf', 2130, 2430, 64, 19, 0.5),
      roller('s12-r2', 'tumbleweed', 3580, 3725, 68, 20, 1.1),
    ],
    sparkles: [
      ...sparkLine('s12-l1', 665, 860, 468, 4),
      ...sparkLine('s12-l2', 1100, 1220, 450, 3),
      ...sparkArc('s12-a1', 1595, 2070, 468, 72, 5),
      ...sparkArc('s12-a2', 2180, 2380, 526, 84, 4),
      ...sparkLine('s12-l3', 2820, 2945, 370, 3),
      ...sparkLine('s12-l4', 3265, 3475, 468, 4),
    ],
    gifts: [
      gift(12, 0, 'gold', 1160, 405),
      gift(12, 1, 'frankincense', 2880, 325),
      gift(12, 2, 'myrrh', 3370, 425),
    ],
  }),

  makeStage({
    id: 13,
    sceneryId: 3,
    name: 'Limestone Terraces',
    length: 4550,
    landmarkType: 'overlook',
    familyTalkQuestion: 'What is something small you can climb or finish one steady step at a time?',
    platforms: [
      plat(580, 500, 185, 24, 'terrace'),
      plat(845, 415, 195, 24, 'terrace'),
      plat(1120, 330, 210, 24, 'terrace'),
      plat(1680, 495, 210, 24, 'terrace'),
      plat(2180, 515, 280, 22, 'bridge'),
      plat(2620, 490, 190, 24, 'terrace'),
      plat(2890, 400, 200, 24, 'terrace'),
      plat(3170, 315, 220, 24, 'terrace'),
      plat(3640, 495, 220, 24, 'terrace'),
    ],
    obstacles: [
      obs(415, 58, 44, 'boulder'),
      obs(1980, 56, 42, 'bush'),
      obs(3490, 58, 46, 'stone'),
    ],
    hazards: [
      haz(2150, 340, 'brook'),
    ],
    rollers: [
      roller('s13-r1', 'tumbleweed', 1375, 1635, 72, 21, 0.0),
      roller('s13-r2', 'wind_leaf', 3890, 4160, 74, 19, 1.4),
    ],
    sparkles: [
      ...sparkArc('s13-a1', 625, 1265, 425, 120, 5),
      ...sparkArc('s13-a2', 1415, 1595, 524, 88, 4),
      ...sparkLine('s13-l1', 2225, 2420, 468, 4),
      ...sparkArc('s13-a3', 2675, 3315, 420, 125, 5),
      ...sparkLine('s13-l2', 3680, 3825, 452, 3),
    ],
    gifts: [
      gift(13, 0, 'gold', 1225, 242),
      gift(13, 1, 'frankincense', 2320, 425),
      gift(13, 2, 'myrrh', 3750, 405),
    ],
  }),

  makeStage({
    id: 14,
    sceneryId: 3,
    name: 'Firefly Meadows',
    length: 4700,
    landmarkType: 'village',
    familyTalkQuestion: 'Where do you notice tiny happy surprises like fireflies around you?',
    platforms: [
      plat(620, 500, 210, 24, 'terrace'),
      plat(1090, 515, 120, 22, 'stepping_stone'),
      plat(1280, 480, 125, 22, 'stepping_stone'),
      plat(1470, 515, 120, 22, 'stepping_stone'),
      plat(1960, 495, 200, 24, 'terrace'),
      plat(2240, 405, 200, 24, 'terrace'),
      plat(2820, 500, 220, 24, 'terrace'),
      plat(3380, 515, 290, 22, 'bridge'),
      plat(3820, 485, 210, 24, 'terrace'),
    ],
    obstacles: [
      obs(440, 58, 42, 'bush'),
      obs(920, 56, 44, 'planter'),
      obs(3150, 58, 44, 'bush'),
    ],
    hazards: [
      haz(1065, 550, 'brook'),
      haz(3350, 350, 'brook'),
    ],
    rollers: [
      roller('s14-r1', 'wind_leaf', 1645, 1915, 76, 19, 0.3),
      roller('s14-r2', 'tumbleweed', 2495, 2765, 78, 21, 1.0),
    ],
    sparkles: [
      ...sparkLine('s14-l1', 660, 790, 455, 3),
      ...sparkArc('s14-a1', 1105, 1580, 468, 72, 5),
      ...sparkArc('s14-a2', 1685, 1875, 524, 88, 4),
      ...sparkLine('s14-l2', 2280, 2405, 360, 3),
      ...sparkArc('s14-a3', 2535, 2725, 524, 88, 4),
      ...sparkLine('s14-l3', 3425, 3630, 468, 4),
      ...sparkLine('s14-l4', 3860, 3990, 440, 3),
    ],
    gifts: [
      gift(14, 0, 'gold', 1342, 390),
      gift(14, 1, 'frankincense', 2340, 315),
      gift(14, 2, 'myrrh', 3925, 395),
    ],
  }),

  makeStage({
    id: 15,
    sceneryId: 3,
    name: 'Ridge Before Bethlehem',
    length: 4900,
    landmarkType: 'overlook',
    stickerReward: { id: 'star-hillside-guide', title: 'Hillside Guide' },
    familyTalkQuestion: 'How does it feel knowing God always lights the path right in front of us?',
    platforms: [
      plat(580, 500, 185, 24, 'terrace'),
      plat(840, 410, 195, 24, 'terrace'),
      plat(1110, 325, 210, 24, 'terrace'),
      plat(1740, 515, 290, 22, 'bridge'),
      plat(2180, 495, 190, 24, 'terrace'),
      plat(2450, 400, 200, 24, 'terrace'),
      plat(2730, 310, 220, 24, 'terrace'),
      plat(3360, 500, 200, 24, 'terrace'),
      plat(3640, 415, 210, 24, 'terrace'),
      plat(4120, 495, 220, 24, 'terrace'),
    ],
    obstacles: [
      obs(410, 56, 44, 'bush'),
      obs(1600, 58, 46, 'boulder'),
      obs(3220, 56, 42, 'stone'),
      obs(3960, 58, 44, 'planter'),
    ],
    hazards: [
      haz(1710, 350, 'brook'),
    ],
    rollers: [
      roller('s15-r1', 'wind_leaf', 1350, 1555, 76, 19, 0.2),
      roller('s15-r2', 'tumbleweed', 2980, 3180, 82, 21, 0.8),
      roller('s15-r3', 'wind_leaf', 4370, 4545, 78, 19, 1.5),
    ],
    sparkles: [
      ...sparkArc('s15-a1', 625, 1265, 425, 122, 5),
      ...sparkLine('s15-l1', 1785, 1990, 468, 4),
      ...sparkArc('s15-a2', 2235, 2875, 420, 128, 5),
      ...sparkArc('s15-a3', 3010, 3155, 524, 86, 3),
      ...sparkLine('s15-l2', 3685, 3810, 370, 3),
      ...sparkLine('s15-l3', 4165, 4305, 452, 3),
    ],
    gifts: [
      gift(15, 0, 'gold', 1215, 235),
      gift(15, 1, 'frankincense', 2840, 222),
      gift(15, 2, 'myrrh', 4230, 405),
    ],
  }),

  // =========================================================================
  // Scenery 4: The Road to Bethlehem (Stages 16–20, gentle tumbleweed / basket rollers)
  // =========================================================================
  makeStage({
    id: 16,
    sceneryId: 4,
    name: 'Lantern Road',
    length: 4950,
    landmarkType: 'village',
    familyTalkQuestion: 'What makes a glowing lantern feel warm and welcoming at night?',
    platforms: [
      plat(580, 500, 210, 24, 'lantern_ledge'),
      plat(880, 415, 200, 24, 'lantern_ledge'),
      plat(1500, 495, 220, 24, 'village_step'),
      plat(1920, 515, 290, 22, 'bridge'),
      plat(2520, 495, 210, 24, 'lantern_ledge'),
      plat(2810, 410, 210, 24, 'lantern_ledge'),
      plat(3460, 495, 210, 24, 'village_step'),
      plat(3840, 485, 220, 24, 'lantern_ledge'),
    ],
    obstacles: [
      obs(410, 58, 44, 'planter'),
      obs(1320, 58, 46, 'wall'),
      obs(2360, 56, 44, 'planter'),
      obs(3290, 62, 48, 'wall'),
    ],
    hazards: [
      haz(1890, 350, 'brook'),
    ],
    rollers: [
      roller('s16-r1', 'basket', 1110, 1275, 80, 21, 0.2),
      roller('s16-r2', 'tumbleweed', 3060, 3250, 86, 22, 0.9),
      roller('s16-r3', 'basket', 4110, 4560, 84, 21, 1.6),
    ],
    sparkles: [
      ...sparkLine('s16-l1', 625, 750, 455, 3),
      ...sparkLine('s16-l2', 920, 1040, 370, 3),
      ...sparkLine('s16-l3', 1545, 1680, 452, 3),
      ...sparkLine('s16-l4', 1965, 2165, 468, 4),
      ...sparkArc('s16-a1', 2575, 2970, 450, 96, 5),
      ...sparkLine('s16-l5', 3885, 4015, 440, 3),
      ...sparkArc('s16-a2', 4220, 4460, 520, 92, 4),
    ],
    gifts: [
      gift(16, 0, 'gold', 980, 325),
      gift(16, 1, 'frankincense', 2915, 320),
      gift(16, 2, 'myrrh', 3950, 395),
    ],
  }),

  makeStage({
    id: 17,
    sceneryId: 4,
    name: 'Hillside Steps',
    length: 5050,
    landmarkType: 'village',
    familyTalkQuestion: 'Why do you think the wise men traveled so far just to say thank you to Jesus?',
    platforms: [
      plat(580, 500, 180, 24, 'village_step'),
      plat(835, 410, 185, 24, 'village_step'),
      plat(1095, 320, 215, 24, 'lantern_ledge'),
      plat(1720, 515, 300, 22, 'bridge'),
      plat(2180, 495, 190, 24, 'village_step'),
      plat(2445, 405, 195, 24, 'village_step'),
      plat(2720, 315, 215, 24, 'lantern_ledge'),
      plat(3380, 500, 200, 24, 'village_step'),
      plat(3660, 415, 210, 24, 'lantern_ledge'),
      plat(4240, 495, 230, 24, 'village_step'),
    ],
    obstacles: [
      obs(410, 58, 46, 'wall'),
      obs(1560, 58, 44, 'planter'),
      obs(3220, 62, 48, 'wall'),
      obs(4050, 56, 44, 'planter'),
    ],
    hazards: [
      haz(1690, 360, 'brook'),
    ],
    rollers: [
      roller('s17-r1', 'tumbleweed', 1345, 1525, 86, 22, 0.3),
      roller('s17-r2', 'basket', 2970, 3180, 90, 21, 1.0),
      roller('s17-r3', 'tumbleweed', 4505, 4695, 88, 22, 1.7),
    ],
    sparkles: [
      ...sparkArc('s17-a1', 625, 1255, 425, 122, 5),
      ...sparkLine('s17-l1', 1765, 1975, 468, 4),
      ...sparkArc('s17-a2', 2235, 2875, 425, 128, 5),
      ...sparkLine('s17-l2', 3420, 3545, 455, 3),
      ...sparkLine('s17-l3', 3705, 3830, 370, 3),
      ...sparkLine('s17-l4', 4285, 4425, 452, 3),
    ],
    gifts: [
      gift(17, 0, 'gold', 1202, 232),
      gift(17, 1, 'frankincense', 2827, 228),
      gift(17, 2, 'myrrh', 4355, 405),
    ],
  }),

  makeStage({
    id: 18,
    sceneryId: 4,
    name: 'Courtyard Hop',
    length: 5150,
    landmarkType: 'village',
    familyTalkQuestion: 'What is one kind gift you can share with someone without needing money?',
    platforms: [
      plat(580, 505, 185, 24, 'village_step'),
      plat(980, 480, 190, 24, 'lantern_ledge'),
      plat(1420, 500, 195, 24, 'village_step'),
      plat(1700, 410, 200, 24, 'lantern_ledge'),
      plat(2320, 515, 290, 22, 'bridge'),
      plat(2760, 495, 190, 24, 'village_step'),
      plat(3030, 405, 200, 24, 'lantern_ledge'),
      plat(3640, 495, 200, 24, 'village_step'),
      plat(3940, 410, 210, 24, 'lantern_ledge'),
      plat(4380, 500, 210, 24, 'village_step'),
    ],
    obstacles: [
      obs(410, 56, 44, 'planter'),
      obs(840, 56, 46, 'planter'),
      obs(1265, 58, 48, 'wall'),
      obs(2175, 56, 44, 'planter'),
      obs(3485, 58, 46, 'wall'),
      obs(4230, 56, 44, 'planter'),
    ],
    hazards: [
      haz(2290, 350, 'brook'),
    ],
    rollers: [
      roller('s18-r1', 'basket', 1940, 2140, 92, 21, 0.1),
      roller('s18-r2', 'tumbleweed', 3260, 3450, 96, 22, 0.8),
      roller('s18-r3', 'basket', 4625, 4800, 90, 21, 1.5),
    ],
    sparkles: [
      ...sparkLine('s18-l1', 620, 725, 460, 3),
      ...sparkLine('s18-l2', 1020, 1130, 435, 3),
      ...sparkArc('s18-a1', 1475, 1855, 452, 98, 4),
      ...sparkLine('s18-l3', 2365, 2565, 468, 4),
      ...sparkArc('s18-a2', 2815, 3180, 448, 98, 4),
      ...sparkLine('s18-l4', 3985, 4110, 365, 3),
      ...sparkLine('s18-l5', 4425, 4545, 455, 3),
    ],
    gifts: [
      gift(18, 0, 'gold', 1800, 320),
      gift(18, 1, 'frankincense', 3130, 315),
      gift(18, 2, 'myrrh', 4485, 410),
    ],
  }),

  makeStage({
    id: 19,
    sceneryId: 4,
    name: 'Almost at the Stable',
    length: 5250,
    landmarkType: 'stable',
    familyTalkQuestion: 'What would you say to Baby Jesus if you visited Him in Bethlehem?',
    platforms: [
      plat(580, 500, 185, 24, 'lantern_ledge'),
      plat(845, 410, 195, 24, 'village_step'),
      plat(1120, 320, 210, 24, 'lantern_ledge'),
      plat(1640, 515, 120, 22, 'stepping_stone'),
      plat(1830, 480, 125, 22, 'stepping_stone'),
      plat(2020, 515, 120, 22, 'stepping_stone'),
      plat(2480, 495, 195, 24, 'village_step'),
      plat(2755, 405, 200, 24, 'lantern_ledge'),
      plat(3035, 315, 220, 24, 'lantern_ledge'),
      plat(3620, 515, 300, 22, 'bridge'),
      plat(4080, 495, 200, 24, 'village_step'),
      plat(4360, 410, 210, 24, 'lantern_ledge'),
    ],
    obstacles: [
      obs(410, 58, 46, 'wall'),
      obs(1480, 56, 44, 'planter'),
      obs(3470, 58, 48, 'wall'),
    ],
    hazards: [
      haz(1615, 550, 'brook'),
      haz(3590, 360, 'brook'),
    ],
    rollers: [
      roller('s19-r1', 'tumbleweed', 2200, 2445, 96, 22, 0.2),
      roller('s19-r2', 'basket', 3285, 3435, 98, 21, 0.9),
      roller('s19-r3', 'tumbleweed', 4615, 4880, 94, 22, 1.4),
    ],
    sparkles: [
      ...sparkArc('s19-a1', 625, 1275, 425, 122, 5),
      ...sparkArc('s19-a2', 1655, 2130, 468, 72, 5),
      ...sparkArc('s19-a3', 2535, 3195, 425, 126, 5),
      ...sparkLine('s19-l1', 3665, 3875, 468, 4),
      ...sparkLine('s19-l2', 4405, 4530, 365, 3),
      ...sparkArc('s19-a4', 4645, 4850, 520, 90, 4),
    ],
    gifts: [
      gift(19, 0, 'gold', 1225, 230),
      gift(19, 1, 'frankincense', 3145, 225),
      gift(19, 2, 'myrrh', 4465, 320),
    ],
  }),

  makeStage({
    id: 20,
    sceneryId: 4,
    name: 'The Star Stops Over Bethlehem',
    length: 5400,
    landmarkType: 'stable',
    isGrandFinale: true,
    stickerReward: { id: 'star-bethlehem-joy', title: 'Star of Bethlehem' },
    familyTalkQuestion: 'What was your favorite part of following the star all the way to Jesus?',
    platforms: [
      plat(580, 500, 185, 24, 'lantern_ledge'),
      plat(845, 410, 195, 24, 'village_step'),
      plat(1120, 320, 210, 24, 'lantern_ledge'),
      plat(1660, 515, 300, 22, 'bridge'),
      plat(2100, 495, 195, 24, 'terrace'),
      plat(2375, 405, 200, 24, 'lantern_ledge'),
      plat(2655, 310, 220, 24, 'lantern_ledge'),
      plat(3220, 515, 120, 22, 'stepping_stone'),
      plat(3415, 480, 125, 22, 'stepping_stone'),
      plat(3610, 515, 120, 22, 'stepping_stone'),
      plat(4080, 495, 200, 24, 'village_step'),
      plat(4360, 405, 210, 24, 'lantern_ledge'),
      plat(4650, 490, 200, 24, 'lantern_ledge'),
    ],
    obstacles: [
      obs(410, 56, 44, 'planter'),
      obs(1510, 58, 46, 'wall'),
      obs(3080, 56, 44, 'planter'),
      obs(3940, 58, 48, 'wall'),
    ],
    hazards: [
      haz(1630, 360, 'brook'),
      haz(3195, 560, 'brook'),
    ],
    rollers: [
      roller('s20-r1', 'basket', 1350, 1480, 96, 21, 0.2),
      roller('s20-r2', 'tumbleweed', 2895, 3045, 102, 22, 0.8),
      roller('s20-r3', 'basket', 3785, 3910, 98, 21, 1.3),
      roller('s20-r4', 'tumbleweed', 4885, 5045, 92, 20, 1.9),
    ],
    sparkles: [
      ...sparkArc('s20-a1', 625, 1275, 425, 122, 5),
      ...sparkLine('s20-l1', 1705, 1915, 468, 4),
      ...sparkArc('s20-a2', 2155, 2815, 420, 128, 5),
      ...sparkArc('s20-a3', 3235, 3720, 468, 72, 5),
      ...sparkLine('s20-l2', 4120, 4240, 450, 3),
      ...sparkLine('s20-l3', 4405, 4530, 360, 3),
      ...sparkLine('s20-l4', 4695, 4815, 445, 3),
    ],
    gifts: [
      gift(20, 0, 'gold', 1225, 230),
      gift(20, 1, 'frankincense', 2765, 220),
      gift(20, 2, 'myrrh', 4465, 315),
    ],
  }),
];

export function getSceneryById(id) {
  const numericId = Number(id);
  return SCENERIES.find((scenery) => scenery.id === numericId) || SCENERIES[0];
}

export function getDifficultyById(id) {
  if (typeof id === 'string' && Object.prototype.hasOwnProperty.call(DIFFICULTIES, id)) {
    return DIFFICULTIES[id];
  }
  return DIFFICULTIES.normal;
}

export function getStageById(id) {
  const numericId = Number(id);
  return STAGES.find((stage) => stage.id === numericId) || STAGES[0];
}

function translateOrFallback(t, key, fallback) {
  if (typeof t === 'function') {
    const value = t(key);
    if (typeof value === 'string' && value !== '' && value !== key) {
      return value;
    }
  }
  return fallback;
}

export function localizeScenery(scenery, t) {
  if (!scenery) {
    return null;
  }
  const prefix = `adventures.follow_the_star.sceneries.s${scenery.id}`;
  return {
    ...scenery,
    name: translateOrFallback(t, `${prefix}.name`, scenery.name),
    shortName: translateOrFallback(t, `${prefix}.short_name`, scenery.shortName || scenery.name),
    stickerTitle: scenery.stickerId
      ? translateOrFallback(t, `adventures.follow_the_star.stickers.${scenery.stickerId}`, scenery.stickerTitle)
      : scenery.stickerTitle,
    verse: {
      text: translateOrFallback(t, `${prefix}.verse_text`, scenery.verse?.text || ''),
      reference: translateOrFallback(t, `${prefix}.verse_ref`, scenery.verse?.reference || ''),
    },
  };
}

export function localizeDifficulty(diff, t) {
  if (!diff) {
    return null;
  }
  const prefix = `adventures.follow_the_star.difficulties.${diff.id}`;
  return {
    ...diff,
    name: translateOrFallback(t, `${prefix}.name`, diff.name),
    ageLabel: translateOrFallback(t, `${prefix}.age_label`, diff.ageLabel),
    description: translateOrFallback(t, `${prefix}.description`, diff.description),
  };
}

export function localizeStage(stage, t) {
  if (!stage) {
    return null;
  }
  const scenery = localizeScenery(getSceneryById(stage.sceneryId), t);
  const prefix = `adventures.follow_the_star.stages.s${stage.id}`;
  return {
    ...stage,
    name: translateOrFallback(t, `${prefix}.name`, stage.name),
    familyTalkQuestion: translateOrFallback(t, `${prefix}.family_talk`, stage.familyTalkQuestion),
    verse: scenery ? { ...scenery.verse } : { ...stage.verse },
    localizedStickerTitle: stage.stickerReward?.id
      ? translateOrFallback(t, `adventures.follow_the_star.stickers.${stage.stickerReward.id}`, stage.stickerReward.title)
      : null,
  };
}

export function getLocalizedGiftName(giftKey, t) {
  const key = String(giftKey || '').toLowerCase();
  const fallback = GIFT_NAMES[key] || 'Royal Gift';
  if (Object.prototype.hasOwnProperty.call(GIFT_NAMES, key)) {
    return translateOrFallback(t, `adventures.follow_the_star.gifts.${key}`, fallback);
  }
  return translateOrFallback(t, 'adventures.follow_the_star.gifts.royal_gift', fallback);
}
