import enHome from '@lang/en/home.json';

const CATALOG_EPISODE_META = [
  {
    id: 'shepherds-and-baby-jesus',
    sceneKey: 'god-rested',
    youtubeId: 'VD1oYyRl5lk',
    category: 'christmas',
    extraCategories: ['meditation'],
  },
  {
    id: 'birth-of-jesus',
    sceneKey: 'baby-jumped-for-joy',
    youtubeId: 'vRDPVMerwjs',
    category: 'christmas',
    extraCategories: [],
  },
  {
    id: 'god-rested',
    sceneKey: 'god-rested',
    youtubeId: 'x0OVlwKFsWQ',
    category: 'ot',
    extraCategories: ['meditation'],
  },
  {
    id: 'josephs-dream',
    sceneKey: 'josephs-dream',
    youtubeId: 'KRICBime4Kw',
    category: 'christmas',
    extraCategories: ['meditation'],
  },
  {
    id: 'zechariah-voice-back',
    sceneKey: 'zechariah-voice-back',
    youtubeId: '9BJX8vlYWcM',
    category: 'christmas',
    extraCategories: [],
  },
  {
    id: 'zechariah-silent',
    sceneKey: 'zechariah-silent',
    youtubeId: 'cr03WpO63Og',
    category: 'christmas',
    extraCategories: ['meditation'],
  },
  {
    id: 'angel-visited-mary',
    sceneKey: 'angel-visited-mary',
    youtubeId: 'LJsZ76rSiDM',
    category: 'christmas',
    extraCategories: ['meditation'],
  },
  {
    id: 'family-quiz-luke1',
    sceneKey: 'family-quiz-luke1',
    youtubeId: 'ZMt9QyARqvs',
    category: 'quiz',
    extraCategories: ['christmas'],
  },
];

const CATALOG_SHORT_META = [
  {
    id: 'short-best-news',
    youtubeId: 'AFbPdQ9_hSg',
    bg: 'bg-amberglow/60',
    icon: '✨',
  },
  {
    id: 'short-wax-tablets',
    youtubeId: '0CjMb6EKCHY',
    bg: 'bg-olivelight',
    icon: '🪵',
  },
  {
    id: 'short-shepherds',
    youtubeId: '0BE1uAolSw4',
    bg: 'bg-limestone',
    icon: '🐑',
  },
  {
    id: 'short-baby-jesus',
    youtubeId: 'xvDTfS3o0kM',
    bg: 'bg-dusklight',
    icon: '⭐',
  },
];

const EPISODE_FILTER_KEYS = ['all', 'christmas', 'meditation', 'ot', 'quiz'];

const CANONICAL_CATEGORIES_BY_YOUTUBE_ID = {
  R23NnLNR6C4: ['meditation'],
  '3T9CloBNALI': ['meditation'],
  xSvuEHdzrII: ['meditation', 'ot'],
  VD1oYyRl5lk: ['christmas', 'meditation'],
  ztB7JFEBwXY: ['meditation', 'ot'],
  Rn4tXzwg44s: ['meditation'],
  KkvEHgMjlfA: ['meditation'],
  '2QJff0kwn00': ['meditation', 'ot'],
  fQVKLthmz4s: ['meditation', 'ot'],
  pUp5gaAWntM: ['christmas'],
  vRDPVMerwjs: ['christmas'],
  ofhWUjZ0y44: ['quiz', 'christmas'],
  x0OVlwKFsWQ: ['ot', 'meditation'],
  KRICBime4Kw: ['christmas', 'meditation'],
  ZMt9QyARqvs: ['quiz', 'christmas'],
  '9BJX8vlYWcM': ['christmas'],
  S1JLt999bIY: ['christmas'],
  LJsZ76rSiDM: ['christmas', 'meditation'],
  cr03WpO63Og: ['christmas', 'meditation'],
};

const OT_SERIES_SLUGS = new Set([
  'genesis',
  'exodus',
  'joshua',
  'samuel',
  '1-samuel',
  '2-samuel',
  'psalm',
  'psalms',
  'proverbs',
  'lamentations',
  'daniel',
  'jonah',
]);

const VALID_CATEGORY_IDS = new Set(['christmas', 'meditation', 'ot', 'quiz']);

function hydrateEpisode(meta, copy) {
  return {
    ...meta,
    title: copy?.title ?? '',
    scripture: copy?.scripture ?? '',
    duration: copy?.duration ?? '',
    tagLabel: copy?.tagLabel ?? '',
    summary: copy?.summary ?? '',
    wonderQuestion: copy?.wonderQuestion ?? '',
    readAlong: Array.isArray(copy?.readAlong) ? copy.readAlong : [],
  };
}

function hydrateShort(meta, copy) {
  return {
    ...meta,
    title: copy?.title ?? '',
    subtitle: copy?.subtitle ?? '',
    badge: copy?.badge ?? '',
    scripture: copy?.scripture ?? '',
    duration: copy?.duration ?? '',
    summary: copy?.summary ?? '',
    wonderQuestion: copy?.wonderQuestion ?? '',
    readAlong: Array.isArray(copy?.readAlong) ? copy.readAlong : [],
  };
}

function resolveCatalogEpisodeCopy(id, t, messages) {
  const localized = messages?.home?.catalog?.episodes?.[id];
  if (localized && typeof localized === 'object') {
    return localized;
  }

  return enHome.catalog.episodes[id] ?? null;
}

function resolveCatalogShortCopy(id, t, messages) {
  const localized = messages?.home?.catalog?.shorts?.[id];
  if (localized && typeof localized === 'object') {
    return localized;
  }

  return enHome.catalog.shorts[id] ?? null;
}

export function getLocalizedCatalogEpisodes(messages, t) {
  return CATALOG_EPISODE_META.map((meta) =>
    hydrateEpisode(meta, resolveCatalogEpisodeCopy(meta.id, t, messages)),
  );
}

export function getLocalizedCatalogShorts(messages, t) {
  return CATALOG_SHORT_META.map((meta) =>
    hydrateShort(meta, resolveCatalogShortCopy(meta.id, t, messages)),
  );
}

export function getLocalizedEpisodeFilters(t) {
  return EPISODE_FILTER_KEYS.map((key) => ({
    key,
    label: typeof t === 'function' ? t(`home.filters.${key}`) : enHome.filters[key],
  }));
}

export const STORYBOOK_EPISODES = CATALOG_EPISODE_META.map((meta) =>
  hydrateEpisode(meta, enHome.catalog.episodes[meta.id]),
);

export const STORYBOOK_SHORTS = CATALOG_SHORT_META.map((meta) =>
  hydrateShort(meta, enHome.catalog.shorts[meta.id]),
);

export const EPISODE_FILTERS = EPISODE_FILTER_KEYS.map((key) => ({
  key,
  label: enHome.filters[key],
}));

export function formatDurationLabel(durationSeconds, fallback = '', t = null) {
  const seconds = Number(durationSeconds);
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return fallback;
  }

  if (seconds < 90) {
    const count = Math.round(seconds);
    return typeof t === 'function' ? t('home.duration.seconds', { count }) : `${count} sec`;
  }

  const count = Math.max(1, Math.round(seconds / 60));
  return typeof t === 'function' ? t('home.duration.minutes', { count }) : `${count} min`;
}

export function categorizeEpisode(episode) {
  const categories = new Set();

  if (Array.isArray(episode?.categories)) {
    episode.categories.forEach((cat) => {
      if (VALID_CATEGORY_IDS.has(cat)) {
        categories.add(cat);
      }
    });
  }

  if (VALID_CATEGORY_IDS.has(episode?.category)) {
    categories.add(episode.category);
  }

  if (Array.isArray(episode?.extraCategories)) {
    episode.extraCategories.forEach((cat) => {
      if (VALID_CATEGORY_IDS.has(cat)) {
        categories.add(cat);
      }
    });
  }

  const youtubeId = episode?.youtubeId ?? episode?.youtube_id;
  if (youtubeId && CANONICAL_CATEGORIES_BY_YOUTUBE_ID[youtubeId]) {
    CANONICAL_CATEGORIES_BY_YOUTUBE_ID[youtubeId].forEach((cat) => categories.add(cat));
  }

  const slug = String(episode?.slug ?? episode?.id ?? '').toLowerCase();
  if (slug !== '') {
    const catalogMeta = CATALOG_EPISODE_META.find(
      (item) => slug === item.id || slug.startsWith(`${item.id}-`),
    );
    if (catalogMeta) {
      categories.add(catalogMeta.category);
      catalogMeta.extraCategories.forEach((cat) => categories.add(cat));
    }
  }

  const seriesSlug = String(episode?.seriesSlug ?? episode?.series_slug ?? '').toLowerCase();
  if (seriesSlug !== '' && OT_SERIES_SLUGS.has(seriesSlug)) {
    categories.add('ot');
  }

  return Array.from(categories);
}

export function findMatchingCatalogEntry(episode, messages = null, t = null) {
  const entries = messages ? getLocalizedCatalogEpisodes(messages, t) : STORYBOOK_EPISODES;
  const youtubeId = episode?.youtubeId ?? episode?.youtube_id;
  if (youtubeId) {
    const byYoutube = entries.find((item) => item.youtubeId === youtubeId);
    if (byYoutube) {
      return byYoutube;
    }
  }

  const slugLower = String(episode?.slug ?? episode?.id ?? '').toLowerCase();
  if (slugLower !== '') {
    return entries.find(
      (item) => slugLower === item.id || slugLower.includes(item.id),
    ) ?? null;
  }

  return null;
}
