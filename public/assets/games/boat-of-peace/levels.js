/**
 * Data-driven 20-stage catalog for "The Boat of Peace"
 * (Mark 4:39, Isaiah 41:10, Psalm 56:3, John 14:27 — NIrV).
 * Organized into 4 themed chapters of 5 stages each, with 3 age-friendly difficulty modes.
 * Zero external assets or network requests.
 */

export const DIFFICULTIES = {
  easy: {
    id: 'easy',
    name: 'Little Sailor',
    ageLabel: 'Ages 3–4',
    description: 'Extra calm speed, wide open lanes, and a big golden Peace Wave.',
    speedMultiplier: 0.72,
    densityMultiplier: 0.7,
    peaceRadiusMultiplier: 1.35,
    peaceCooldown: 1.2,
    starMagnetRadius: 90,
    bonusStarTrails: false,
  },
  normal: {
    id: 'normal',
    name: 'Brave Explorer',
    ageLabel: 'Ages 5–6',
    description: 'Steady storybook sailing with balanced waves and gentle stars.',
    speedMultiplier: 1.0,
    densityMultiplier: 1.0,
    peaceRadiusMultiplier: 1.0,
    peaceCooldown: 2.0,
    starMagnetRadius: 50,
    bonusStarTrails: false,
  },
  challenge: {
    id: 'challenge',
    name: 'Master Captain',
    ageLabel: 'Ages 7–8',
    description: 'Livelier waves, bonus golden star trails, and timed Peace Waves.',
    speedMultiplier: 1.28,
    densityMultiplier: 1.25,
    peaceRadiusMultiplier: 0.88,
    peaceCooldown: 2.6,
    starMagnetRadius: 30,
    bonusStarTrails: true,
  },
};

export const CHAPTERS = [
  {
    id: 1,
    slug: 'golden-afternoon',
    name: 'Golden Afternoon',
    subtitle: 'First Sails & Calm Waves',
    description: 'Warm sunlit waters, gentle ripples, and your very first golden stars.',
    accent: '#E09F3E',
    sky: ['#F4D06F', '#E09F3E'],
    water: ['#5D8AA8', '#4A7491'],
    hills: ['#8B9D6D', '#6B8058'],
    verse: {
      text: 'He said to the waves, "Quiet! Be still!" Then the wind died down. It was completely calm.',
      reference: 'Mark 4:39 (NIrV)',
    },
    sticker: {
      id: 'boat-sunset-sailor',
      title: 'Sunset Sailor',
      unlockStage: 5,
    },
    stages: [1, 2, 3, 4, 5],
  },
  {
    id: 2,
    slug: 'gathering-clouds',
    name: 'Gathering Clouds',
    subtitle: 'Reeds & Warm Lantern Light',
    description: 'Steer around drifting reeds, calm twin waves, and glow through dusk.',
    accent: '#355570',
    sky: ['#6B7FA3', '#355570'],
    water: ['#3E6582', '#2E506B'],
    hills: ['#4F6A73', '#354E5A'],
    verse: {
      text: 'So do not be afraid. I am with you. Do not be terrified. I am your God.',
      reference: 'Isaiah 41:10 (NIrV)',
    },
    sticker: {
      id: 'boat-lantern-keeper',
      title: 'Lantern Keeper',
      unlockStage: 10,
    },
    stages: [6, 7, 8, 9, 10],
  },
  {
    id: 3,
    slug: 'the-night-storm',
    name: 'The Night Storm',
    subtitle: 'Peace Under the Stars',
    description: 'Trust Jesus through rolling swells, swirling breezes, and starry night rain.',
    accent: '#1E3145',
    sky: ['#1E3145', '#355570'],
    water: ['#223A52', '#182C40'],
    hills: ['#243A4E', '#18293A'],
    verse: {
      text: 'When I am afraid, I put my trust in you.',
      reference: 'Psalm 56:3 (NIrV)',
    },
    sticker: {
      id: 'boat-brave-heart',
      title: 'Brave in the Storm',
      unlockStage: 15,
    },
    stages: [11, 12, 13, 14, 15],
  },
  {
    id: 4,
    slug: 'morning-light',
    name: 'Morning Light on the Shore',
    subtitle: 'Dawn Doves & Sunny Harbor',
    description: 'Follow gliding white doves over sparkling turquoise water all the way home.',
    accent: '#5BA8A6',
    sky: ['#E8A2A2', '#F4D06F', '#FAF5EA'],
    water: ['#5BA8A6', '#44898B'],
    hills: ['#7A9B76', '#5F7F60'],
    verse: {
      text: 'I leave my peace with you. I give my peace to you. Do not let your hearts be troubled.',
      reference: 'John 14:27 (NIrV)',
    },
    sticker: {
      id: 'boat-peace-captain',
      title: 'Captain of Peace',
      unlockStage: 20,
    },
    stages: [16, 17, 18, 19, 20],
  },
];

function chapterFor(chapterId) {
  return CHAPTERS.find((chapter) => chapter.id === chapterId) || CHAPTERS[0];
}

function makeStage({
  id,
  chapterId,
  name,
  subtitle,
  distance,
  baseSpeed,
  lanternGlow,
  rainIntensity,
  dovesEnabled = false,
  isGrandFinale = false,
  spawnConfig,
  familyTalkQuestion,
}) {
  const chapter = chapterFor(chapterId);
  const stickerReward =
    chapter.sticker && chapter.sticker.unlockStage === id
      ? { id: chapter.sticker.id, title: chapter.sticker.title }
      : null;

  return {
    id,
    chapterId,
    name,
    subtitle,
    distance,
    baseSpeed,
    lanternGlow,
    rainIntensity,
    dovesEnabled,
    isGrandFinale,
    spawnConfig: {
      waveCount: spawnConfig.waveCount ?? 0,
      gustCount: spawnConfig.gustCount ?? 0,
      reedCount: spawnConfig.reedCount ?? 0,
      cloudCount: spawnConfig.cloudCount ?? 0,
      rockCount: spawnConfig.rockCount ?? 0,
      whirlpoolCount: spawnConfig.whirlpoolCount ?? 0,
      starArcs: spawnConfig.starArcs ?? 5,
      formations: [...(spawnConfig.formations || ['single'])],
    },
    verse: { ...chapter.verse },
    familyTalkQuestion,
    stickerReward,
  };
}

export const STAGES = [
  // Chapter 1: Golden Afternoon
  makeStage({
    id: 1,
    chapterId: 1,
    name: 'First Sail',
    subtitle: 'Steering & Star Arcs',
    distance: 6200,
    baseSpeed: 168,
    lanternGlow: 0.25,
    rainIntensity: 0,
    spawnConfig: {
      waveCount: 2,
      gustCount: 0,
      reedCount: 0,
      cloudCount: 0,
      starArcs: 5,
      formations: ['single'],
    },
    familyTalkQuestion: 'What makes you feel calm and happy when you go on a little trip?',
  }),
  makeStage({
    id: 2,
    chapterId: 1,
    name: 'Gentle Ripples',
    subtitle: 'Meet the Peace Wave',
    distance: 6800,
    baseSpeed: 169,
    lanternGlow: 0.25,
    rainIntensity: 0,
    spawnConfig: {
      waveCount: 4,
      gustCount: 0,
      reedCount: 0,
      cloudCount: 0,
      rockCount: 1,
      whirlpoolCount: 0,
      starArcs: 5,
      formations: ['single'],
    },
    familyTalkQuestion: 'How do you think Jesus’ friends felt when He told the waves to be still?',
  }),
  makeStage({
    id: 3,
    chapterId: 1,
    name: 'Starry Path',
    subtitle: 'Curved Star Trails',
    distance: 7300,
    baseSpeed: 170,
    lanternGlow: 0.25,
    rainIntensity: 0,
    spawnConfig: {
      waveCount: 4,
      gustCount: 0,
      reedCount: 0,
      cloudCount: 0,
      rockCount: 2,
      whirlpoolCount: 1,
      starArcs: 7,
      formations: ['single'],
    },
    familyTalkQuestion: 'What kind of cozy song or prayer helps your heart feel peaceful?',
  }),
  makeStage({
    id: 4,
    chapterId: 1,
    name: 'Whispering Breeze',
    subtitle: 'Swirling Wind Gusts',
    distance: 7800,
    baseSpeed: 171,
    lanternGlow: 0.25,
    rainIntensity: 0,
    spawnConfig: {
      waveCount: 4,
      gustCount: 2,
      reedCount: 0,
      cloudCount: 0,
      rockCount: 2,
      whirlpoolCount: 1,
      starArcs: 6,
      formations: ['single'],
    },
    familyTalkQuestion: 'When the wind gets loud outside, who is always right there with us?',
  }),
  makeStage({
    id: 5,
    chapterId: 1,
    name: 'Sunset Harbor',
    subtitle: 'Chapter 1 Finale',
    distance: 8400,
    baseSpeed: 172,
    lanternGlow: 0.25,
    rainIntensity: 0,
    dovesEnabled: true,
    spawnConfig: {
      waveCount: 5,
      gustCount: 2,
      reedCount: 0,
      cloudCount: 0,
      rockCount: 3,
      whirlpoolCount: 2,
      starArcs: 7,
      formations: ['single', 'twin'],
    },
    familyTalkQuestion: 'What is one thing from today that you want to thank God for tonight?',
  }),

  // Chapter 2: Gathering Clouds
  makeStage({
    id: 6,
    chapterId: 2,
    name: 'Floating Reeds',
    subtitle: 'Steer Around the Logs',
    distance: 8700,
    baseSpeed: 173,
    lanternGlow: 0.55,
    rainIntensity: 0.45,
    spawnConfig: {
      waveCount: 4,
      gustCount: 1,
      reedCount: 2,
      cloudCount: 0,
      rockCount: 2,
      whirlpoolCount: 1,
      starArcs: 6,
      formations: ['single'],
    },
    familyTalkQuestion: 'How does taking a slow, deep breath help when something feels tricky?',
  }),
  makeStage({
    id: 7,
    chapterId: 2,
    name: 'Twin Waves',
    subtitle: 'Side-by-Side Swells',
    distance: 9000,
    baseSpeed: 174,
    lanternGlow: 0.55,
    rainIntensity: 0.45,
    spawnConfig: {
      waveCount: 6,
      gustCount: 1,
      reedCount: 2,
      cloudCount: 0,
      rockCount: 3,
      whirlpoolCount: 2,
      starArcs: 6,
      formations: ['twin', 'single'],
    },
    familyTalkQuestion: 'Who is someone you can ask for help when you feel a little worried?',
  }),
  makeStage({
    id: 8,
    chapterId: 2,
    name: 'Swirling Skies',
    subtitle: 'Gusts & Rain Clouds',
    distance: 9400,
    baseSpeed: 175,
    lanternGlow: 0.55,
    rainIntensity: 0.45,
    spawnConfig: {
      waveCount: 5,
      gustCount: 3,
      reedCount: 2,
      cloudCount: 2,
      rockCount: 3,
      whirlpoolCount: 2,
      starArcs: 7,
      formations: ['single', 'twin'],
    },
    familyTalkQuestion: 'What reminds you that God is with you even on cloudy, rainy days?',
  }),
  makeStage({
    id: 9,
    chapterId: 2,
    name: 'Lantern Glow',
    subtitle: 'Shining Through Dusk',
    distance: 9700,
    baseSpeed: 176,
    lanternGlow: 0.85,
    rainIntensity: 0.45,
    spawnConfig: {
      waveCount: 5,
      gustCount: 3,
      reedCount: 3,
      cloudCount: 2,
      rockCount: 4,
      whirlpoolCount: 2,
      starArcs: 7,
      formations: ['twin', 'staggered3', 'single'],
    },
    familyTalkQuestion: 'How can our family be a warm light for someone else this week?',
  }),
  makeStage({
    id: 10,
    chapterId: 2,
    name: 'Twilight Crossing',
    subtitle: 'Chapter 2 Finale',
    distance: 10100,
    baseSpeed: 177,
    lanternGlow: 0.85,
    rainIntensity: 0.45,
    spawnConfig: {
      waveCount: 6,
      gustCount: 3,
      reedCount: 3,
      cloudCount: 3,
      rockCount: 4,
      whirlpoolCount: 3,
      starArcs: 8,
      formations: ['single', 'twin', 'staggered3'],
    },
    familyTalkQuestion: 'Can we practice saying together: "I am not afraid, because God is with me"?',
  }),

  // Chapter 3: The Night Storm
  makeStage({
    id: 11,
    chapterId: 3,
    name: 'Starlit Sea',
    subtitle: 'Lantern Light at Night',
    distance: 10300,
    baseSpeed: 177,
    lanternGlow: 1.0,
    rainIntensity: 0.65,
    spawnConfig: {
      waveCount: 5,
      gustCount: 2,
      reedCount: 3,
      cloudCount: 3,
      rockCount: 4,
      whirlpoolCount: 3,
      starArcs: 8,
      formations: ['single', 'twin'],
    },
    familyTalkQuestion: 'What helps you feel safe when the sky gets dark at bedtime?',
  }),
  makeStage({
    id: 12,
    chapterId: 3,
    name: 'Rolling Swells',
    subtitle: 'Stepping Waves',
    distance: 10600,
    baseSpeed: 178,
    lanternGlow: 1.0,
    rainIntensity: 0.65,
    spawnConfig: {
      waveCount: 7,
      gustCount: 2,
      reedCount: 3,
      cloudCount: 3,
      rockCount: 4,
      whirlpoolCount: 3,
      starArcs: 7,
      formations: ['staggered3', 'twin', 'single'],
    },
    familyTalkQuestion: 'When you feel scared, what is something brave you can ask God to help you do?',
  }),
  makeStage({
    id: 13,
    chapterId: 3,
    name: 'Winds of Galilee',
    subtitle: 'Drifting Breezes',
    distance: 10900,
    baseSpeed: 179,
    lanternGlow: 1.0,
    rainIntensity: 0.65,
    spawnConfig: {
      waveCount: 5,
      gustCount: 5,
      reedCount: 3,
      cloudCount: 3,
      rockCount: 5,
      whirlpoolCount: 3,
      starArcs: 8,
      formations: ['single', 'staggered3'],
    },
    familyTalkQuestion: 'How does it feel to know that Jesus listens every time you talk to Him?',
  }),
  makeStage({
    id: 14,
    chapterId: 3,
    name: 'Peace in the Dark',
    subtitle: 'Calm Clusters',
    distance: 11200,
    baseSpeed: 180,
    lanternGlow: 1.0,
    rainIntensity: 0.65,
    spawnConfig: {
      waveCount: 6,
      gustCount: 4,
      reedCount: 4,
      cloudCount: 4,
      rockCount: 5,
      whirlpoolCount: 4,
      starArcs: 8,
      formations: ['cluster', 'twin', 'staggered3'],
    },
    familyTalkQuestion: 'What is your favorite cozy thing to hug or remember when you need peace?',
  }),
  makeStage({
    id: 15,
    chapterId: 3,
    name: 'Heart of the Storm',
    subtitle: 'Chapter 3 Finale',
    distance: 11500,
    baseSpeed: 181,
    lanternGlow: 1.0,
    rainIntensity: 0.65,
    spawnConfig: {
      waveCount: 7,
      gustCount: 5,
      reedCount: 4,
      cloudCount: 4,
      rockCount: 5,
      whirlpoolCount: 4,
      starArcs: 9,
      formations: ['single', 'twin', 'staggered3', 'cluster'],
    },
    familyTalkQuestion: 'How did trusting Jesus help you keep going all the way through the night storm?',
  }),

  // Chapter 4: Morning Light on the Shore
  makeStage({
    id: 16,
    chapterId: 4,
    name: 'First Light',
    subtitle: 'Breaking Dawn & Doves',
    distance: 11000,
    baseSpeed: 178,
    lanternGlow: 0.35,
    rainIntensity: 0,
    dovesEnabled: true,
    spawnConfig: {
      waveCount: 5,
      gustCount: 3,
      reedCount: 3,
      cloudCount: 1,
      rockCount: 4,
      whirlpoolCount: 3,
      starArcs: 8,
      formations: ['single', 'twin'],
    },
    familyTalkQuestion: 'What makes mornings feel fresh and joyful after a rainy night?',
  }),
  makeStage({
    id: 17,
    chapterId: 4,
    name: 'Dancing Waves',
    subtitle: 'Calm Water Corridors',
    distance: 11400,
    baseSpeed: 180,
    lanternGlow: 0.35,
    rainIntensity: 0,
    dovesEnabled: true,
    spawnConfig: {
      waveCount: 7,
      gustCount: 3,
      reedCount: 3,
      cloudCount: 1,
      rockCount: 5,
      whirlpoolCount: 3,
      starArcs: 9,
      formations: ['corridor', 'twin', 'single'],
    },
    familyTalkQuestion: 'What is one way you can share Jesus’ peace with a friend or sibling today?',
  }),
  makeStage({
    id: 18,
    chapterId: 4,
    name: 'Morning Breeze',
    subtitle: 'Lively Breezes & Reeds',
    distance: 11700,
    baseSpeed: 182,
    lanternGlow: 0.35,
    rainIntensity: 0,
    dovesEnabled: true,
    spawnConfig: {
      waveCount: 6,
      gustCount: 5,
      reedCount: 5,
      cloudCount: 1,
      rockCount: 5,
      whirlpoolCount: 4,
      starArcs: 9,
      formations: ['single', 'corridor', 'staggered3'],
    },
    familyTalkQuestion: 'Who is someone you love talking with when you feel excited or thankful?',
  }),
  makeStage({
    id: 19,
    chapterId: 4,
    name: 'Almost Home',
    subtitle: 'The Full Galilee Mix',
    distance: 12000,
    baseSpeed: 184,
    lanternGlow: 0.35,
    rainIntensity: 0,
    dovesEnabled: true,
    spawnConfig: {
      waveCount: 7,
      gustCount: 5,
      reedCount: 5,
      cloudCount: 2,
      rockCount: 6,
      whirlpoolCount: 4,
      starArcs: 10,
      formations: ['twin', 'staggered3', 'corridor', 'cluster'],
    },
    familyTalkQuestion: 'When you arrive home after a long day, what gives you the biggest smile?',
  }),
  makeStage({
    id: 20,
    chapterId: 4,
    name: 'The Sunny Harbor',
    subtitle: 'Grand Finale',
    distance: 12400,
    baseSpeed: 185,
    lanternGlow: 0.35,
    rainIntensity: 0,
    dovesEnabled: true,
    isGrandFinale: true,
    spawnConfig: {
      waveCount: 8,
      gustCount: 5,
      reedCount: 5,
      cloudCount: 2,
      rockCount: 6,
      whirlpoolCount: 5,
      starArcs: 12,
      formations: ['single', 'twin', 'staggered3', 'corridor', 'cluster'],
    },
    familyTalkQuestion: 'What was your favorite part of sailing with Jesus across all 20 stages?',
  }),
];

export function getStageById(id) {
  const numericId = Number(id);
  return STAGES.find((stage) => stage.id === numericId) || STAGES[0];
}

export function getChapterById(id) {
  const numericId = Number(id);
  return CHAPTERS.find((chapter) => chapter.id === numericId) || CHAPTERS[0];
}

export function getDifficultyById(id) {
  if (typeof id === 'string' && Object.prototype.hasOwnProperty.call(DIFFICULTIES, id)) {
    return DIFFICULTIES[id];
  }
  return DIFFICULTIES.normal;
}

function resolveText(t, key, fallback) {
  if (typeof t !== 'function') {
    return fallback;
  }
  const value = t(key);
  return typeof value === 'string' && value !== '' && value !== key ? value : fallback;
}

export function localizeDifficulty(diff, t) {
  if (!diff || typeof diff !== 'object') {
    return diff;
  }
  const prefix = `adventures.boat_of_peace.difficulties.${diff.id}`;
  return {
    ...diff,
    name: resolveText(t, `${prefix}.name`, diff.name),
    ageLabel: resolveText(t, `${prefix}.age_label`, diff.ageLabel),
    description: resolveText(t, `${prefix}.description`, diff.description),
  };
}

export function localizeChapter(chapter, t) {
  if (!chapter || typeof chapter !== 'object') {
    return chapter;
  }
  const prefix = `adventures.boat_of_peace.chapters.${chapter.id}`;
  const sticker = chapter.sticker
    ? {
        ...chapter.sticker,
        title: resolveText(t, `adventures.boat_of_peace.stickers.${chapter.sticker.id}`, chapter.sticker.title),
      }
    : null;
  return {
    ...chapter,
    name: resolveText(t, `${prefix}.name`, chapter.name),
    subtitle: resolveText(t, `${prefix}.subtitle`, chapter.subtitle),
    description: resolveText(t, `${prefix}.description`, chapter.description),
    verse: {
      text: resolveText(t, `${prefix}.verse_text`, chapter.verse?.text || ''),
      reference: resolveText(t, `${prefix}.verse_ref`, chapter.verse?.reference || ''),
    },
    sticker,
  };
}

export function localizeStage(stage, t) {
  if (!stage || typeof stage !== 'object') {
    return stage;
  }
  const prefix = `adventures.boat_of_peace.stages.${stage.id}`;
  const chapterPrefix = `adventures.boat_of_peace.chapters.${stage.chapterId}`;
  const stickerReward = stage.stickerReward
    ? {
        ...stage.stickerReward,
        title: resolveText(t, `adventures.boat_of_peace.stickers.${stage.stickerReward.id}`, stage.stickerReward.title),
      }
    : null;
  return {
    ...stage,
    name: resolveText(t, `${prefix}.name`, stage.name),
    subtitle: resolveText(t, `${prefix}.subtitle`, stage.subtitle),
    familyTalkQuestion: resolveText(t, `${prefix}.family_question`, stage.familyTalkQuestion),
    verse: {
      text: resolveText(t, `${chapterPrefix}.verse_text`, stage.verse?.text || ''),
      reference: resolveText(t, `${chapterPrefix}.verse_ref`, stage.verse?.reference || ''),
    },
    stickerReward,
  };
}
