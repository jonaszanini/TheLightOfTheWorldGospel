export const STICKER_BOOK_KEY = 'lotw_sticker_book';

export const STICKER_CATALOG = [
  {
    id: 'good-shepherd',
    title: 'The Good Shepherd',
    subtitle: 'Luke 15:4–6 • Adventure',
    description: 'Guided the lost little sheep safely home across the hills.',
    icon: 'sheep',
    accent: 'amber',
  },
  {
    id: 'hidden-objects',
    title: 'Gentle Explorer',
    subtitle: 'Hidden Objects • Discovery',
    description: 'Spotted quiet storybook treasures hidden in our Bible scenes.',
    icon: 'search',
    accent: 'olive',
  },
  {
    id: 'coloring-studio',
    title: 'Coloring Artist',
    subtitle: 'Coloring Studio • Calm Art',
    description: 'Created peaceful Bible artwork with family and friends.',
    icon: 'palette',
    accent: 'dusk',
  },
  {
    id: 'bible-quiz',
    title: 'Scripture Listener',
    subtitle: 'Family Quiz • Luke 1–2',
    description: 'Listened closely to the clues in our gentle Bible guessing game.',
    icon: 'tablet',
    accent: 'amber',
  },
  {
    id: 'boat-sunset-sailor',
    title: 'Sunset Sailor',
    subtitle: 'The Boat of Peace • Ch. 1',
    description: 'Sailed calmly through Golden Afternoon to the sunset harbor.',
    icon: 'boat',
    accent: 'amber',
  },
  {
    id: 'boat-lantern-keeper',
    title: 'Lantern Keeper',
    subtitle: 'The Boat of Peace • Ch. 2',
    description: 'Shined the warm lantern light across Gathering Clouds.',
    icon: 'lantern',
    accent: 'dusk',
  },
  {
    id: 'boat-brave-heart',
    title: 'Brave in the Storm',
    subtitle: 'The Boat of Peace • Ch. 3',
    description: 'Trusted Jesus and brought peace through The Night Storm.',
    icon: 'wave',
    accent: 'dusk',
  },
  {
    id: 'boat-peace-captain',
    title: 'Captain of Peace',
    subtitle: 'The Boat of Peace • Ch. 4',
    description: 'Completed all 20 stages and reached The Sunny Harbor!',
    icon: 'dove',
    accent: 'olive',
  },
  {
    id: 'star-oasis-traveler',
    title: 'Oasis Traveler',
    subtitle: 'Follow the Star • Stage 5',
    description: 'Journeyed peacefully across Eastern Oasis & Golden Dunes.',
    icon: 'palm',
    accent: 'amber',
  },
  {
    id: 'star-canyon-seeker',
    title: 'Canyon Seeker',
    subtitle: 'Follow the Star • Stage 10',
    description: 'Followed the shining Star through Starlit Desert Canyon.',
    icon: 'canyon',
    accent: 'dusk',
  },
  {
    id: 'star-hillside-guide',
    title: 'Hillside Guide',
    subtitle: 'Follow the Star • Stage 15',
    description: 'Walked gently over Judean Olive Hills under the silver moon.',
    icon: 'olive',
    accent: 'olive',
  },
  {
    id: 'star-bethlehem-joy',
    title: 'Star of Bethlehem',
    subtitle: 'Follow the Star • Stage 20',
    description: 'Completed all 20 stages and arrived at Bethlehem with joy!',
    icon: 'star',
    accent: 'amber',
  },
];

const CATALOG_BY_ID = Object.fromEntries(
  STICKER_CATALOG.map((item) => [item.id, item]),
);

function createEmptyBook() {
  return {
    unlocked: [],
    stickers: {},
  };
}

function normalizeLevels(rawLevels) {
  if (!Array.isArray(rawLevels)) {
    return [];
  }
  return Array.from(
    new Set(
      rawLevels
        .map((level) => Number(level))
        .filter((level) => Number.isFinite(level) && level > 0),
    ),
  ).sort((a, b) => a - b);
}

function normalizeBook(parsed) {
  if (!parsed) {
    return createEmptyBook();
  }

  const unlockedSet = new Set();
  const stickers = {};

  if (Array.isArray(parsed)) {
    for (const entry of parsed) {
      if (typeof entry === 'string' && entry.trim() !== '') {
        const id = entry.trim();
        const catalog = CATALOG_BY_ID[id];
        unlockedSet.add(id);
        stickers[id] = {
          id,
          title: catalog?.title ?? id,
          unlockedAt: null,
          levelsCompleted: [],
        };
      } else if (entry && typeof entry === 'object' && typeof entry.id === 'string' && entry.id.trim() !== '') {
        const id = entry.id.trim();
        const catalog = CATALOG_BY_ID[id];
        unlockedSet.add(id);
        stickers[id] = {
          id,
          title: typeof entry.title === 'string' && entry.title.trim() !== '' ? entry.title : catalog?.title ?? id,
          unlockedAt: typeof entry.unlockedAt === 'string' ? entry.unlockedAt : null,
          levelsCompleted: normalizeLevels(entry.levelsCompleted),
        };
      }
    }
    return { unlocked: Array.from(unlockedSet), stickers };
  }

  if (typeof parsed === 'object') {
    const rawStickers = parsed.stickers && typeof parsed.stickers === 'object' && !Array.isArray(parsed.stickers)
      ? parsed.stickers
      : {};

    for (const [key, value] of Object.entries(rawStickers)) {
      const id = typeof value?.id === 'string' && value.id.trim() !== '' ? value.id.trim() : key;
      if (!id) {
        continue;
      }
      const catalog = CATALOG_BY_ID[id];
      unlockedSet.add(id);
      stickers[id] = {
        id,
        title: typeof value?.title === 'string' && value.title.trim() !== '' ? value.title : catalog?.title ?? id,
        unlockedAt: typeof value?.unlockedAt === 'string' ? value.unlockedAt : null,
        levelsCompleted: normalizeLevels(value?.levelsCompleted),
      };
    }

    if (Array.isArray(parsed.unlocked)) {
      for (const rawId of parsed.unlocked) {
        if (typeof rawId !== 'string' || rawId.trim() === '') {
          continue;
        }
        const id = rawId.trim();
        unlockedSet.add(id);
        if (!stickers[id]) {
          const catalog = CATALOG_BY_ID[id];
          stickers[id] = {
            id,
            title: catalog?.title ?? id,
            unlockedAt: null,
            levelsCompleted: [],
          };
        }
      }
    }

    return { unlocked: Array.from(unlockedSet), stickers };
  }

  return createEmptyBook();
}

export function readStickerBook() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createEmptyBook();
  }
  try {
    const raw = window.localStorage.getItem(STICKER_BOOK_KEY);
    if (!raw || raw.trim() === '') {
      return createEmptyBook();
    }
    return normalizeBook(JSON.parse(raw));
  } catch {
    return createEmptyBook();
  }
}

export function unlockSticker(id, meta = {}) {
  const book = readStickerBook();
  if (typeof id !== 'string' || id.trim() === '') {
    return book;
  }
  const cleanId = id.trim();
  const catalog = CATALOG_BY_ID[cleanId];
  const existing = book.stickers[cleanId];
  const incomingLevels = [];

  if (Array.isArray(meta.levelsCompleted)) {
    incomingLevels.push(...meta.levelsCompleted);
  }
  if (meta.levelId !== undefined && meta.levelId !== null) {
    incomingLevels.push(meta.levelId);
  }

  const levelsCompleted = normalizeLevels([
    ...(existing?.levelsCompleted ?? []),
    ...incomingLevels,
  ]);

  if (!book.unlocked.includes(cleanId)) {
    book.unlocked.push(cleanId);
  }

  book.stickers[cleanId] = {
    id: cleanId,
    title: typeof meta.title === 'string' && meta.title.trim() !== ''
      ? meta.title
      : existing?.title ?? catalog?.title ?? cleanId,
    unlockedAt: existing?.unlockedAt ?? new Date().toISOString(),
    levelsCompleted,
  };

  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(STICKER_BOOK_KEY, JSON.stringify(book));
    } catch {
      // Ignore storage quota or private-browsing errors.
    }
  }

  return book;
}

export function isStickerUnlocked(id) {
  if (typeof id !== 'string' || id.trim() === '') {
    return false;
  }
  return readStickerBook().unlocked.includes(id.trim());
}

export function readGameProgressSummary(game) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { completed: 0, total: game.totalStages, stars: 0 };
  }
  try {
    const raw = window.localStorage.getItem(game.progressKey);
    if (!raw) {
      return { completed: 0, total: game.totalStages, stars: 0 };
    }
    const parsed = JSON.parse(raw);

    if (game.slug === 'good-shepherd') {
      const completed = Array.isArray(parsed.completedLevels) ? parsed.completedLevels.length : 0;
      return { completed, total: game.totalStages, stars: completed };
    }

    const starsMap = parsed?.stars && typeof parsed.stars === 'object' ? parsed.stars : {};
    const starValues = Object.values(starsMap)
      .map((val) => Number(val))
      .filter((val) => Number.isFinite(val) && val > 0);
    const completed = starValues.length;
    const totalStars = starValues.reduce((sum, val) => sum + val, 0);
    return { completed, total: game.totalStages, stars: totalStars };
  } catch {
    return { completed: 0, total: game.totalStages, stars: 0 };
  }
}
