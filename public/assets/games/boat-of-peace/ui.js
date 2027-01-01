import { createTranslator, normalizeLocale } from '../../shared/i18n.js';
import {
  CHAPTERS,
  DIFFICULTIES,
  STAGES,
  getChapterById,
  getDifficultyById,
  getStageById,
  localizeChapter,
  localizeDifficulty,
  localizeStage,
} from './levels.js';
import { createBoatAudio } from './audio.js';
import { createBoatEngine } from './engine.js';
import { createBoatRenderer } from './renderer.js';

const SETTINGS_KEY = 'lotw_boat_peace_settings';
const PROGRESS_KEY = 'lotw_boat_peace_progress';
const STICKER_BOOK_KEY = 'lotw_sticker_book';

const WELCOME_NARRATION =
  'Welcome aboard The Boat of Peace! Steer gently up and down to gather glowing golden stars. Press Spacebar to send out a Peace Wave and calm the waves until you reach the sunny harbor.';

const HUD_RING_RADIUS = 19;
const HUD_RING_CIRCUMFERENCE = 2 * Math.PI * HUD_RING_RADIUS;
const TOUCH_RING_RADIUS = 41;
const TOUCH_RING_CIRCUMFERENCE = 2 * Math.PI * TOUCH_RING_RADIUS;

const STICKER_TITLES = {
  'boat-sunset-sailor': 'Sunset Sailor',
  'boat-lantern-keeper': 'Lantern Keeper',
  'boat-brave-heart': 'Brave in the Storm',
  'boat-peace-captain': 'Captain of Peace',
};

const FALLBACK_EN = {
  page_title: 'The Boat of Peace — Play & Learn',
  title: 'The Boat of Peace',
  loading: 'Preparing the golden sea…',
  error_title: 'The harbor is still preparing the boat!',
  error_body: 'We couldn’t load the game right now. Please head back and try again in a moment.',
  back_to_games: 'Back to Games',
  audio: {
    intro_narration: WELCOME_NARRATION,
  },
  canvas: {
    aria_label: 'The Boat of Peace interactive sailing scene',
    peace_ribbon: 'Peace, be still!',
  },
  hud: {
    toolbar_aria: 'Game controls',
    quit: 'Quit',
    quit_aria: 'Quit to Games (Q)',
    map: 'Map',
    map_aria: 'Open Stage Map',
    stage_badge: 'Stage {stage}',
    voyage_aria: 'Journey progress to harbor',
    stars_aria: 'Collected stars',
    peace_wave_aria: 'Send Peace Wave (Spacebar)',
    peace_wave_title: 'Peace Wave (Spacebar)',
    guide: 'Guide',
    guide_aria: 'Game Guide (G)',
    guide_title: 'Game Guide (G)',
    pause_aria: 'Pause game (P)',
    resume_aria: 'Resume game (P)',
    pause_title: 'Pause / Resume (P)',
    touch_toggle_aria: 'Toggle touch controls',
    touch_toggle_title: 'Touch Controls',
    music_mute_aria: 'Mute music',
    music_unmute_aria: 'Unmute music',
    music_title: 'Music On/Off',
    sfx_mute_aria: 'Mute sound effects',
    sfx_unmute_aria: 'Unmute sound effects',
    sfx_title: 'Sound Effects On/Off',
    menu: 'Menu',
    menu_aria: 'Game menu',
    menu_title: 'Menu',
  },
  touch: {
    controls_aria: 'Touch steering controls',
    joystick_aria: 'Steering joystick',
    peace_wave_aria: 'Send Peace Wave',
    peace_wave_line1: 'Peace',
    peace_wave_line2: 'Wave',
  },
  welcome: {
    eyebrow: 'Stage {stage} of {total} • {name}',
    subtitle: 'Mark 4:39 (NIrV) • {stages} Stages • {chapters} Chapters',
    control_steer_key: 'Arrows / WASD',
    touch_control_steer_key: 'Touch Joystick',
    control_steer_desc: 'Sail across whole sea',
    control_wave_key: 'Spacebar',
    touch_control_wave_key: 'Peace Wave Button',
    control_wave_desc: 'Peace Wave',
    difficulty_aria: 'Choose difficulty mode',
    sailing_mode: 'Sailing Mode',
    hear_story: 'Hear Story',
    hear_story_aria: 'Hear Story instructions',
    start_sailing: 'Start Sailing',
    stage_map: 'Stage Map',
    back_to_games_link: '← Back to Games',
  },
  complete: {
    badge_stage: 'Chapter {chapter} • Stage {stage} Complete',
    badge_finale: 'Grand Finale Complete • All {total} Stages!',
    title_stage: 'Safe in the Harbor!',
    title_finale: 'Welcome to the Sunny Harbor!',
    stars_aria: 'Earned {earned} of 3 stars ({collected} of {total} golden stars gathered)',
    family_talk_label: 'Family Talk Question',
    default_question: 'When something feels stormy or scary, how can we remember that Jesus is right beside us?',
    sticker_unlocked: 'Sticker Unlocked: “{title}”',
    next_stage: 'Next Stage',
    replay: 'Replay',
    stage_map: 'Stage Map',
  },
  pause: {
    eyebrow: 'Rest a Moment',
    title: 'Game Paused',
    subtitle: 'Take a breath — your boat is safe and waiting.',
    resume: 'Resume Sailing',
    guide: 'Game Guide',
    map: 'Stage Map',
    restart: 'Restart Stage',
    quit: 'Quit to Games',
  },
  guide: {
    eyebrow: 'Captain’s Handbook',
    title: 'How to Sail',
    objective_heading: 'Objective',
    objective_text: 'Steer your boat anywhere across the entire Sea of Galilee to gather golden stars and reach the glowing harbor. Watch out for sea rocks (they bump loose 1–2 stars) and swirling whirlpools (they gently pull you away from nearby stars). Use your Peace Wave to calm rolling waves, wind gusts, rain clouds, and whirlpools into bonus stars!',
    controls_heading: 'Controls & Commands',
    control_1_key: 'Arrows / WASD',
    control_1_desc: 'Sail anywhere on screen',
    control_2_key: 'Space / Enter',
    control_2_desc: 'Send Peace Wave',
    control_3_key: 'P',
    control_3_desc: 'Pause / Resume',
    control_4_key: 'G / ?',
    control_4_desc: 'Open this Guide',
    control_5_key: 'Q',
    control_5_desc: 'Quit to Games',
    control_6_key: '4-Way Touch Pad',
    control_6_desc: 'Phone & tablet sailing',
    got_it: 'Got It! Keep Sailing',
  },
  menu: {
    resume: 'Resume',
    stage_map: 'Stage Map',
    guide: 'Game Guide',
    touch_controls: 'Touch Controls',
    music: 'Music',
    sfx: 'Sound Effects',
    on: 'On',
    off: 'Off',
    quit: 'Quit to Games',
  },
  map: {
    aria_label: 'Stage Map',
    summary: '{completed} / {total} Stages • {stars} / {maxStars} Stars',
    difficulty_aria: 'Difficulty mode',
    chapter_eyebrow: 'Chapter {chapter}',
    sticker_tooltip: 'Sticker: {title}',
    stage_stars_aria: '{earned} of 3 stars',
    stage_unlocked_aria: 'Stage {stage}: {name}, {earned} of 3 stars',
    stage_locked_aria: 'Stage {stage}: {name} (locked)',
  },
  toasts: {
    stage_start: 'Stage {stage}: {name}',
    whirlpool_pull: 'A whirlpool is pulling you off course! Use Peace Wave or steer wide!',
    rock_drop_one: 'Careful of the rocks! You dropped a star.',
    rock_drop_many: 'Careful of the rocks! You dropped {count} stars.',
  },
  stickers: { ...STICKER_TITLES },
  difficulties: Object.fromEntries(
    Object.values(DIFFICULTIES).map((diff) => [
      diff.id,
      { name: diff.name, age_label: diff.ageLabel, description: diff.description },
    ]),
  ),
  chapters: Object.fromEntries(
    CHAPTERS.map((chapter) => [
      String(chapter.id),
      {
        name: chapter.name,
        subtitle: chapter.subtitle,
        description: chapter.description,
        verse_text: chapter.verse?.text || '',
        verse_ref: chapter.verse?.reference || '',
      },
    ]),
  ),
  stages: Object.fromEntries(
    STAGES.map((stage) => [
      String(stage.id),
      {
        name: stage.name,
        subtitle: stage.subtitle,
        family_question: stage.familyTalkQuestion || '',
      },
    ]),
  ),
};

function createBoatTranslator(options = {}) {
  const locale = normalizeLocale(options?.locale);
  const fallbackMessages = { adventures: { boat_of_peace: FALLBACK_EN } };
  const t = typeof options?.t === 'function'
    ? options.t
    : createTranslator(options?.messages || {}, fallbackMessages);
  const tr = (key, params) => {
    const fullKey = `adventures.boat_of_peace.${key}`;
    const value = t(fullKey, params);
    if (typeof value === 'string' && value !== '' && value !== fullKey) {
      return value;
    }
    return createTranslator(fallbackMessages, fallbackMessages)(fullKey, params);
  };
  return { locale, t, tr };
}

const DIFFICULTY_ORDER = ['easy', 'normal', 'challenge'];

const ICONS = {
  back: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>`,
  map: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" fill="#FFF3D1"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>`,
  gear: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2" fill="#FFF3D1"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  speakerOn: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4V5z" fill="#FFF3D1"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a9.5 9.5 0 0 1 0 14"/></svg>`,
  speakerOff: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4V5z" fill="#ECE3D2"/><path d="M16 9l6 6"/><path d="M22 9l-6 6"/></svg>`,
  musicOn: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.6" fill="#FFF3D1"/><circle cx="17.5" cy="16" r="2.6" fill="#FFF3D1"/></svg>`,
  musicOff: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V6l11-2v12" opacity="0.45"/><circle cx="6.5" cy="18" r="2.6" fill="#ECE3D2" opacity="0.55"/><circle cx="17.5" cy="16" r="2.6" fill="#ECE3D2" opacity="0.55"/><line x1="3" y1="3" x2="21" y2="21" stroke="#A63A32" stroke-width="2.4"/></svg>`,
  gamepad: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="6.5" width="19" height="11" rx="5" fill="#FFF3D1"/><path d="M8 10v4M6 12h4"/><circle cx="15.5" cy="11" r="0.9" fill="#2B1D14"/><circle cx="17.5" cy="13" r="0.9" fill="#2B1D14"/></svg>`,
  peaceWave: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="#C68324" stroke-width="2" opacity="0.6"/><circle cx="12" cy="12" r="5" fill="#FFD166" stroke="#2B1D14" stroke-width="1.8"/><circle cx="12" cy="12" r="1.8" fill="#FFF3D1"/></svg>`,
  peaceWaveLg: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9.5" stroke="#2B1D14" stroke-width="1.6" stroke-dasharray="3 2" opacity="0.55"/><circle cx="12" cy="12" r="5.5" fill="#FFF3D1" stroke="#2B1D14" stroke-width="2"/><circle cx="12" cy="12" r="2" fill="#E09F3E"/></svg>`,
  miniBoat: `<svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M5 17H23L20 22H8L5 17Z" fill="#B6763E" stroke="#2B1D14" stroke-width="2" stroke-linejoin="round"/><line x1="14" y1="17" x2="14" y2="5" stroke="#2B1D14" stroke-width="2.2" stroke-linecap="round"/><path d="M14.5 6Q22 9 20.5 15H14.5Z" fill="#FAF5EA" stroke="#2B1D14" stroke-width="1.8" stroke-linejoin="round"/><circle cx="22.5" cy="13.5" r="1.8" fill="#FFD166"/></svg>`,
  shore: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="11" r="6" fill="#E09F3E" stroke="#2B1D14" stroke-width="2"/><path d="M4 18Q12 14 20 18" stroke="#6B8058" stroke-width="3" stroke-linecap="round"/></svg>`,
  arrowUp: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 15l-6-6-6 6"/></svg>`,
  arrowDown: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>`,
  arrowLeft: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>`,
  arrowRight: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>`,
  guide: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" fill="#FFF3D1"/><circle cx="12" cy="9" r="0.8" fill="#2B1D14"/><path d="M12 12v3"/></svg>`,
  pause: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1.2" fill="#FFF3D1"/><rect x="14" y="4" width="4" height="16" rx="1.2" fill="#FFF3D1"/></svg>`,
  play: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4" fill="#E09F3E"/></svg>`,
  quit: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  menu: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>`,
  lock: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#5A4638" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" fill="#E5D3B3"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
  sticker: `<svg width="13" height="13" viewBox="0 0 24 24" fill="#FFF3D1" stroke="#2B1D14" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5l2.8 5.7 6.3.9-4.5 4.4 1 6.3L12 16.8l-5.6 3 1-6.3-4.5-4.4 6.3-.9L12 2.5z"/></svg>`,
};

function starSvg(filled, size = 14) {
  const fill = filled ? '#FFD166' : '#E5D3B3';
  const stroke = filled ? '#2B1D14' : '#8A7868';
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.5z"/></svg>`;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function detectTouchDevice() {
  if (typeof window === 'undefined') {
    return false;
  }
  const coarse = Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  const touchEvents = 'ontouchstart' in window;
  return coarse || touchEvents;
}

function readSettings() {
  const fallback = { difficulty: 'normal', unlockAll: false };
  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      return fallback;
    }
    const parsed = JSON.parse(raw);
    const diffId = typeof parsed?.difficulty === 'string' && DIFFICULTIES[parsed.difficulty]
      ? parsed.difficulty
      : 'normal';
    return {
      difficulty: diffId,
      unlockAll: Boolean(parsed?.unlockAll),
    };
  } catch {
    return fallback;
  }
}

function writeSettings(settings) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify({
      difficulty: DIFFICULTIES[settings.difficulty] ? settings.difficulty : 'normal',
      unlockAll: Boolean(settings.unlockAll),
    }));
  } catch {
    // Ignore storage quota or private mode failures.
  }
}

function readProgress() {
  const fallback = { unlockedUpTo: 1, stars: {} };
  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) {
      return fallback;
    }
    const parsed = JSON.parse(raw);
    const unlockedRaw = Number(parsed?.unlockedUpTo);
    const unlockedUpTo = Number.isFinite(unlockedRaw)
      ? clamp(Math.floor(unlockedRaw), 1, STAGES.length)
      : 1;
    const stars = {};
    if (parsed?.stars && typeof parsed.stars === 'object' && !Array.isArray(parsed.stars)) {
      for (const [key, value] of Object.entries(parsed.stars)) {
        const stageNum = Number(key);
        const earned = Number(value);
        if (stageNum >= 1 && stageNum <= STAGES.length && earned >= 1) {
          stars[String(stageNum)] = clamp(Math.floor(earned), 1, 3);
        }
      }
    }
    return { unlockedUpTo, stars };
  } catch {
    return fallback;
  }
}

function writeProgress(progress) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private mode failures.
  }
}

function recordStickerUnlocked(stickerReward, stageId) {
  if (!stickerReward?.id || typeof window === 'undefined' || !window.localStorage) {
    return;
  }

  const stickerId = String(stickerReward.id).trim();
  if (!stickerId) {
    return;
  }
  const stickerTitle = stickerReward.title || STICKER_TITLES[stickerId] || stickerId;
  const numericStageId = Number(stageId || 1);

  let book = { unlocked: [], stickers: {} };

  try {
    const raw = window.localStorage.getItem(STICKER_BOOK_KEY);
    if (raw && raw.trim() !== '') {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (typeof item === 'string' && item.trim() !== '') {
            const id = item.trim();
            book.unlocked.push(id);
            book.stickers[id] = {
              id,
              title: STICKER_TITLES[id] || id,
              unlockedAt: null,
              levelsCompleted: [],
            };
          } else if (item && typeof item === 'object' && item.id) {
            const id = String(item.id).trim();
            book.unlocked.push(id);
            book.stickers[id] = {
              id,
              title: item.title || STICKER_TITLES[id] || id,
              unlockedAt: item.unlockedAt || null,
              levelsCompleted: Array.isArray(item.levelsCompleted) ? item.levelsCompleted : [],
            };
          }
        }
      } else if (parsed && typeof parsed === 'object') {
        book.unlocked = Array.isArray(parsed.unlocked) ? parsed.unlocked.filter(Boolean) : [];
        book.stickers =
          parsed.stickers && typeof parsed.stickers === 'object' && !Array.isArray(parsed.stickers)
            ? { ...parsed.stickers }
            : {};
      }
    }
  } catch {
    book = { unlocked: [], stickers: {} };
  }

  if (!book.unlocked.includes(stickerId)) {
    book.unlocked.push(stickerId);
  }

  const existing = book.stickers[stickerId] || {};
  const existingLevels = Array.isArray(existing.levelsCompleted)
    ? existing.levelsCompleted.map((n) => Number(n)).filter((n) => Number.isFinite(n) && n > 0)
    : [];
  const levelsCompleted = Array.from(new Set([...existingLevels, numericStageId])).sort((a, b) => a - b);

  book.stickers[stickerId] = {
    id: stickerId,
    title: existing.title || stickerTitle,
    unlockedAt: existing.unlockedAt || new Date().toISOString(),
    levelsCompleted,
  };

  try {
    window.localStorage.setItem(STICKER_BOOK_KEY, JSON.stringify(book));
  } catch {
    // Ignore storage quota or private mode failures.
  }
}

function buildDifficultyPillsHtml(activeDiffId, t) {
  return DIFFICULTY_ORDER.map((id) => {
    const diff = localizeDifficulty(getDifficultyById(id), t);
    const pressed = diff.id === activeDiffId;
    return `
      <button
        type="button"
        class="bop-diff-pill"
        data-action="difficulty"
        data-difficulty-id="${escapeHtml(diff.id)}"
        aria-pressed="${pressed ? 'true' : 'false'}"
        title="${escapeHtml(diff.description)}"
      >
        <span>${escapeHtml(diff.name)}</span>
        <span class="bop-diff-age">${escapeHtml(diff.ageLabel || '')}</span>
      </button>
    `;
  }).join('');
}

function buildFloatStarsHtml() {
  const positions = [
    { left: '8%', top: '12%', delay: '0s', size: '24px' },
    { left: '88%', top: '14%', delay: '0.8s', size: '28px' },
    { left: '12%', top: '76%', delay: '1.3s', size: '22px' },
    { left: '86%', top: '74%', delay: '0.5s', size: '24px' },
    { left: '24%', top: '9%', delay: '2.0s', size: '20px' },
    { left: '76%', top: '9%', delay: '1.1s', size: '20px' },
  ];
  return positions
    .map(
      (star) =>
        `<span class="bop-float-star" style="left:${star.left};top:${star.top};font-size:${star.size};animation-delay:${star.delay}" aria-hidden="true">★</span>`,
    )
    .join('');
}

function chapterHeaderGradient(chapter) {
  const sky = Array.isArray(chapter?.sky) ? chapter.sky : ['#F4D06F', '#E09F3E'];
  if (sky.length >= 3) {
    return `linear-gradient(110deg, ${sky[0]} 0%, ${sky[1]} 55%, ${sky[2]} 100%)`;
  }
  return `linear-gradient(110deg, ${sky[0]} 0%, ${sky[1] || sky[0]} 100%)`;
}

function isTouchOrMobileViewport() {
  if (typeof window === 'undefined') {
    return false;
  }
  const coarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  return Boolean(coarse || window.innerWidth < 768);
}

export function mountBoatOfPeaceGame(container, options = {}) {
  const { locale, t, tr } = createBoatTranslator(options);
  const backUrl = options.backUrl || '/play';
  const onNavigateBack =
    typeof options.onNavigateBack === 'function'
      ? options.onNavigateBack
      : () => {
          window.location.href = backUrl;
        };

  let settings = readSettings();
  let progress = readProgress();
  let currentDifficulty = localizeDifficulty(getDifficultyById(settings.difficulty), t);
  let currentStage = localizeStage(
    getStageById(
      options.initialStage !== undefined ? options.initialStage : clamp(progress.unlockedUpTo || 1, 1, STAGES.length),
    ),
    t,
  );
  let screen = 'welcome';
  let prevScreenBeforeMap = 'welcome';
  let settingsPopoverOpen = false;
  let pauseModalOpen = false;
  let guideModalOpen = false;
  let mobileMenuOpen = false;
  let pausedBeforeGuide = false;
  let touchUiVisible = detectTouchDevice();
  let toastTimer = null;
  let renderRafId = null;
  let destroyed = false;

  const totalStages = STAGES.length;

  const root = document.createElement('div');
  root.className = 'bop-root';
  root.setAttribute('data-screen', screen);
  root.setAttribute('data-stage', String(currentStage.id));
  root.setAttribute('data-difficulty', currentDifficulty.id);
  root.setAttribute('data-stars', '0');
  root.setAttribute('data-muted', 'false');
  root.setAttribute('data-paused', 'false');
  root.setAttribute('data-touch-ui', touchUiVisible ? 'true' : 'false');

  root.innerHTML = `
    <header class="bop-hud" data-role="hud" role="toolbar" aria-label="${escapeHtml(tr('hud.toolbar_aria'))}">
      <div class="bop-hud-left">
        <button type="button" class="bop-btn bop-btn-quit bop-desktop-only" data-action="back" aria-label="${escapeHtml(tr('hud.quit_aria'))}" title="${escapeHtml(tr('hud.quit_aria'))}">
          ${ICONS.quit}
          <span class="bop-hud-back-text">${escapeHtml(tr('hud.quit'))}</span>
        </button>
        <button type="button" class="bop-btn bop-btn-map bop-desktop-only" data-action="open-map" aria-label="${escapeHtml(tr('hud.map_aria'))}">
          ${ICONS.map}
          <span class="bop-hud-map-text">${escapeHtml(tr('hud.map'))}</span>
        </button>
        <span class="bop-stage-badge" data-role="hud-stage-badge">${escapeHtml(tr('hud.stage_badge', { stage: currentStage.id }))}</span>
      </div>

      <div class="bop-hud-center">
        <div class="bop-voyage" aria-label="${escapeHtml(tr('hud.voyage_aria'))}">
          <div class="bop-voyage-track">
            <div class="bop-voyage-fill" data-role="voyage-fill"></div>
            <span class="bop-voyage-boat" data-role="voyage-boat">${ICONS.miniBoat}</span>
          </div>
          <span class="bop-voyage-shore" aria-hidden="true">${ICONS.shore}</span>
        </div>
      </div>

      <div class="bop-hud-right">
        <div class="bop-star-counter" data-role="star-counter" aria-live="polite" aria-label="${escapeHtml(tr('hud.stars_aria'))}">
          ${starSvg(true, 16)}
          <span data-role="star-count">0</span>
        </div>
        <button type="button" class="bop-hud-peace-btn is-ready bop-desktop-only" data-action="peace-wave" aria-label="${escapeHtml(tr('hud.peace_wave_aria'))}" title="${escapeHtml(tr('hud.peace_wave_title'))}">
          <svg class="bop-peace-ring-svg" viewBox="0 0 44 44" aria-hidden="true">
            <circle class="bop-peace-ring-bg" cx="22" cy="22" r="${HUD_RING_RADIUS}" />
            <circle class="bop-peace-ring-fg" data-role="hud-peace-ring" cx="22" cy="22" r="${HUD_RING_RADIUS}" stroke-dasharray="${HUD_RING_CIRCUMFERENCE.toFixed(2)}" stroke-dashoffset="0" />
          </svg>
          ${ICONS.peaceWave}
        </button>
        <button type="button" class="bop-btn bop-btn-guide bop-desktop-only" data-action="open-guide" aria-label="${escapeHtml(tr('hud.guide_aria'))}" title="${escapeHtml(tr('hud.guide_title'))}">
          ${ICONS.guide}
          <span class="bop-guide-label">${escapeHtml(tr('hud.guide'))}</span>
        </button>
        <button type="button" class="bop-btn bop-btn-icon bop-btn-pause bop-desktop-only" data-action="toggle-pause" aria-pressed="false" aria-label="${escapeHtml(tr('hud.pause_aria'))}" title="${escapeHtml(tr('hud.pause_title'))}">
          <span data-role="pause-icon">${ICONS.pause}</span>
        </button>
        <button type="button" class="bop-btn bop-btn-icon bop-btn-toggle bop-btn-touch-toggle bop-desktop-only" data-action="touch-toggle" aria-pressed="${touchUiVisible ? 'true' : 'false'}" aria-label="${escapeHtml(tr('hud.touch_toggle_aria'))}" title="${escapeHtml(tr('hud.touch_toggle_title'))}">
          ${ICONS.gamepad}
        </button>
        <button type="button" class="bop-btn bop-btn-icon bop-desktop-only" data-action="mute-music" aria-pressed="false" aria-label="${escapeHtml(tr('hud.music_mute_aria'))}" title="${escapeHtml(tr('hud.music_title'))}">
          <span data-role="music-mute-icon">${ICONS.musicOn}</span>
        </button>
        <button type="button" class="bop-btn bop-btn-icon bop-desktop-only" data-action="mute-sfx" aria-pressed="false" aria-label="${escapeHtml(tr('hud.sfx_mute_aria'))}" title="${escapeHtml(tr('hud.sfx_title'))}">
          <span data-role="sfx-mute-icon">${ICONS.speakerOn}</span>
        </button>
        <button type="button" class="bop-btn bop-btn-menu bop-mobile-only" data-action="toggle-mobile-menu" aria-expanded="false" aria-label="${escapeHtml(tr('hud.menu_aria'))}" title="${escapeHtml(tr('hud.menu_title'))}">
          ${ICONS.menu}
          <span>${escapeHtml(tr('hud.menu'))}</span>
        </button>
      </div>
    </header>

    <div class="bop-stage" data-role="stage">
      <canvas class="bop-canvas" data-role="canvas" aria-label="${escapeHtml(tr('canvas.aria_label'))}"></canvas>

      <div class="bop-toast" data-role="toast" role="status" aria-live="polite"></div>

      <div class="bop-touch-controls" aria-label="${escapeHtml(tr('touch.controls_aria'))}">
        <div class="bop-dpad" data-role="dpad" role="group" aria-label="${escapeHtml(tr('touch.joystick_aria'))}">
          <div class="bop-dpad-cross" aria-hidden="true"></div>
          <span class="bop-dpad-arrow is-up" aria-hidden="true">▲</span>
          <span class="bop-dpad-arrow is-down" aria-hidden="true">▼</span>
          <span class="bop-dpad-arrow is-left" aria-hidden="true">◀</span>
          <span class="bop-dpad-arrow is-right" aria-hidden="true">▶</span>
          <div class="bop-dpad-knob" data-role="dpad-knob" aria-hidden="true"></div>
        </div>

        <button type="button" class="bop-touch-peace is-ready" data-action="peace-wave-touch" aria-label="${escapeHtml(tr('touch.peace_wave_aria'))}">
          <svg class="bop-peace-ring-svg" viewBox="0 0 92 92" aria-hidden="true">
            <circle class="bop-peace-ring-bg" cx="46" cy="46" r="${TOUCH_RING_RADIUS}" />
            <circle class="bop-peace-ring-fg" data-role="touch-peace-ring" cx="46" cy="46" r="${TOUCH_RING_RADIUS}" stroke-dasharray="${TOUCH_RING_CIRCUMFERENCE.toFixed(2)}" stroke-dashoffset="0" />
          </svg>
          ${ICONS.peaceWaveLg}
          <span>${escapeHtml(tr('touch.peace_wave_line1'))}<br>${escapeHtml(tr('touch.peace_wave_line2'))}</span>
        </button>
      </div>

      <div class="bop-overlay" data-role="welcome-overlay">
        <div class="bop-card" role="dialog" aria-modal="true" aria-labelledby="bop-welcome-title">
          <div class="bop-card-eyebrow">
            ${ICONS.miniBoat}
            <span data-role="welcome-eyebrow">${escapeHtml(tr('welcome.eyebrow', { stage: currentStage.id, total: totalStages, name: currentStage.name }))}</span>
          </div>
          <h1 id="bop-welcome-title" class="bop-card-title">${escapeHtml(tr('title'))}</h1>
          <p class="bop-card-subtitle">${escapeHtml(tr('welcome.subtitle', { stages: totalStages, chapters: CHAPTERS.length }))}</p>

          <div class="bop-controls-grid">
            <div class="bop-control-badge">
              <span class="bop-control-key">${escapeHtml(tr(isTouchOrMobileViewport() ? 'welcome.touch_control_steer_key' : 'welcome.control_steer_key'))}</span>
              <span class="bop-control-desc">${escapeHtml(tr('welcome.control_steer_desc'))}</span>
            </div>
            <div class="bop-control-badge">
              <span class="bop-control-key">${escapeHtml(tr(isTouchOrMobileViewport() ? 'welcome.touch_control_wave_key' : 'welcome.control_wave_key'))}</span>
              <span class="bop-control-desc">${escapeHtml(tr('welcome.control_wave_desc'))}</span>
            </div>
          </div>

          <div class="bop-diff-group" role="group" aria-label="${escapeHtml(tr('welcome.difficulty_aria'))}">
            <span class="bop-diff-label">${escapeHtml(tr('welcome.sailing_mode'))}</span>
            <div class="bop-diff-pills" data-role="welcome-diff-pills">
              ${buildDifficultyPillsHtml(currentDifficulty.id, t)}
            </div>
          </div>

          <div class="bop-welcome-actions">
            <button type="button" class="bop-btn bop-speaker-btn" data-action="narrate" aria-label="${escapeHtml(tr('welcome.hear_story_aria'))}">
              ${ICONS.speakerOn}
              <span>${escapeHtml(tr('welcome.hear_story'))}</span>
            </button>
            <button type="button" class="bop-btn bop-btn-primary" data-action="start">
              ${escapeHtml(tr('welcome.start_sailing'))}
            </button>
            <button type="button" class="bop-btn bop-btn-secondary" data-action="open-map">
              ${escapeHtml(tr('welcome.stage_map'))}
            </button>
          </div>

          <div class="bop-welcome-back-row">
            <button type="button" class="bop-link-subtle" data-action="back">
              ${escapeHtml(tr('welcome.back_to_games_link'))}
            </button>
          </div>
        </div>
      </div>

      <div class="bop-overlay" data-role="complete-overlay" hidden>
        <div class="bop-stars-layer" aria-hidden="true">${buildFloatStarsHtml()}</div>
        <div class="bop-card" role="dialog" aria-modal="true" aria-labelledby="bop-complete-title">
          <div class="bop-card-eyebrow" data-role="complete-badge">${escapeHtml(tr('complete.badge_stage', { chapter: currentStage.chapterId, stage: currentStage.id }))}</div>
          <h2 id="bop-complete-title" class="bop-card-title">${escapeHtml(tr('complete.title_stage'))}</h2>

          <div class="bop-earned-stars" data-role="complete-stars" aria-label="${escapeHtml(tr('complete.stars_aria', { earned: 0, collected: 0, total: 0 }))}"></div>

          <div class="bop-verse-box">
            <p class="bop-verse-text" data-role="complete-verse"></p>
            <p class="bop-verse-ref" data-role="complete-verse-ref"></p>
          </div>

          <div class="bop-family-box">
            <span class="bop-family-label">${escapeHtml(tr('complete.family_talk_label'))}</span>
            <p class="bop-family-text" data-role="complete-question"></p>
          </div>

          <div class="bop-sticker-badge" data-role="complete-sticker" hidden></div>

          <div class="bop-modal-actions">
            <button type="button" class="bop-btn bop-btn-primary" data-action="next-stage">${escapeHtml(tr('complete.next_stage'))}</button>
            <button type="button" class="bop-btn bop-btn-secondary" data-action="replay">${escapeHtml(tr('complete.replay'))}</button>
            <button type="button" class="bop-btn bop-btn-secondary" data-action="open-map">${escapeHtml(tr('complete.stage_map'))}</button>
          </div>
        </div>
      </div>

      <div class="bop-overlay bop-overlay-pause" data-role="pause-overlay" hidden>
        <div class="bop-card bop-card-compact" role="dialog" aria-modal="true" aria-labelledby="bop-pause-title">
          <div class="bop-card-eyebrow">${escapeHtml(tr('pause.eyebrow'))}</div>
          <h2 id="bop-pause-title" class="bop-card-title">${escapeHtml(tr('pause.title'))}</h2>
          <p class="bop-card-subtitle">${escapeHtml(tr('pause.subtitle'))}</p>
          <div class="bop-modal-actions bop-modal-actions-stack">
            <button type="button" class="bop-btn bop-btn-primary" data-action="resume">${escapeHtml(tr('pause.resume'))}</button>
            <button type="button" class="bop-btn bop-btn-secondary" data-action="open-guide">${escapeHtml(tr('pause.guide'))}</button>
            <button type="button" class="bop-btn bop-btn-secondary" data-action="open-map">${escapeHtml(tr('pause.map'))}</button>
            <button type="button" class="bop-btn bop-btn-secondary" data-action="replay">${escapeHtml(tr('pause.restart'))}</button>
            <button type="button" class="bop-btn bop-btn-secondary" data-action="back">${escapeHtml(tr('pause.quit'))}</button>
          </div>
        </div>
      </div>

      <div class="bop-overlay bop-overlay-guide" data-role="guide-overlay" hidden>
        <div class="bop-card bop-card-guide" role="dialog" aria-modal="true" aria-labelledby="bop-guide-title">
          <div class="bop-card-eyebrow">${escapeHtml(tr('guide.eyebrow'))}</div>
          <h2 id="bop-guide-title" class="bop-card-title">${escapeHtml(tr('guide.title'))}</h2>

          <div class="bop-guide-section">
            <h3 class="bop-guide-heading">${escapeHtml(tr('guide.objective_heading'))}</h3>
            <p class="bop-guide-text">
              ${escapeHtml(tr('guide.objective_text'))}
            </p>
          </div>

          <div class="bop-guide-section">
            <h3 class="bop-guide-heading">${escapeHtml(tr('guide.controls_heading'))}</h3>
            <div class="bop-controls-grid bop-guide-grid">
              <div class="bop-control-badge">
                <span class="bop-control-key">${escapeHtml(tr('guide.control_1_key'))}</span>
                <span class="bop-control-desc">${escapeHtml(tr('guide.control_1_desc'))}</span>
              </div>
              <div class="bop-control-badge">
                <span class="bop-control-key">${escapeHtml(tr('guide.control_2_key'))}</span>
                <span class="bop-control-desc">${escapeHtml(tr('guide.control_2_desc'))}</span>
              </div>
              <div class="bop-control-badge">
                <span class="bop-control-key">${escapeHtml(tr('guide.control_3_key'))}</span>
                <span class="bop-control-desc">${escapeHtml(tr('guide.control_3_desc'))}</span>
              </div>
              <div class="bop-control-badge">
                <span class="bop-control-key">${escapeHtml(tr('guide.control_4_key'))}</span>
                <span class="bop-control-desc">${escapeHtml(tr('guide.control_4_desc'))}</span>
              </div>
              <div class="bop-control-badge">
                <span class="bop-control-key">${escapeHtml(tr('guide.control_5_key'))}</span>
                <span class="bop-control-desc">${escapeHtml(tr('guide.control_5_desc'))}</span>
              </div>
              <div class="bop-control-badge">
                <span class="bop-control-key">${escapeHtml(tr('guide.control_6_key'))}</span>
                <span class="bop-control-desc">${escapeHtml(tr('guide.control_6_desc'))}</span>
              </div>
            </div>
          </div>

          <div class="bop-modal-actions">
            <button type="button" class="bop-btn bop-btn-primary" data-action="close-guide">${escapeHtml(tr('guide.got_it'))}</button>
          </div>
        </div>
      </div>

      <div class="bop-mobile-menu-overlay" data-role="mobile-menu-overlay" hidden>
        <div class="bop-mobile-menu-drawer" role="dialog" aria-modal="true" aria-label="${escapeHtml(tr('hud.menu_aria'))}">
          <button type="button" class="bop-btn bop-btn-primary bop-menu-item bop-menu-resume" data-action="close-mobile-menu">
            ${ICONS.play}
            <span>${escapeHtml(tr('menu.resume'))}</span>
          </button>
          <button type="button" class="bop-btn bop-menu-item" data-action="open-map">
            ${ICONS.map}
            <span>${escapeHtml(tr('menu.stage_map'))}</span>
          </button>
          <button type="button" class="bop-btn bop-menu-item" data-action="open-guide">
            ${ICONS.guide}
            <span>${escapeHtml(tr('menu.guide'))}</span>
          </button>
          <button type="button" class="bop-btn bop-menu-item bop-menu-toggle" data-action="touch-toggle" aria-pressed="${touchUiVisible ? 'true' : 'false'}">
            <span>${ICONS.gamepad} ${escapeHtml(tr('menu.touch_controls'))}</span>
            <span class="bop-menu-state" data-role="menu-touch-state">${escapeHtml(touchUiVisible ? tr('menu.on') : tr('menu.off'))}</span>
          </button>
          <button type="button" class="bop-btn bop-menu-item bop-menu-toggle" data-action="mute-music" aria-pressed="false">
            <span>${ICONS.musicOn} ${escapeHtml(tr('menu.music'))}</span>
            <span class="bop-menu-state" data-role="menu-music-state">${escapeHtml(tr('menu.on'))}</span>
          </button>
          <button type="button" class="bop-btn bop-menu-item bop-menu-toggle" data-action="mute-sfx" aria-pressed="false">
            <span>${ICONS.speakerOn} ${escapeHtml(tr('menu.sfx'))}</span>
            <span class="bop-menu-state" data-role="menu-sfx-state">${escapeHtml(tr('menu.on'))}</span>
          </button>
          <button type="button" class="bop-btn bop-menu-item bop-menu-quit" data-action="back">
            ${ICONS.quit}
            <span>${escapeHtml(tr('menu.quit'))}</span>
          </button>
        </div>
      </div>
    </div>

    <section class="bop-map-screen" data-role="map-screen" aria-label="${escapeHtml(tr('map.aria_label'))}" hidden>
      <header class="bop-map-header">
        <div class="bop-map-header-left">
          <button type="button" class="bop-btn" data-action="back" aria-label="${escapeHtml(tr('back_to_games'))}">
            ${ICONS.back}
            <span>${escapeHtml(tr('back_to_games'))}</span>
          </button>
          <div class="bop-map-title-wrap">
            <h2 class="bop-map-title">${escapeHtml(tr('title'))}</h2>
            <p class="bop-map-summary" data-role="map-summary">${escapeHtml(tr('map.summary', { completed: 0, total: totalStages, stars: 0, maxStars: totalStages * 3 }))}</p>
          </div>
        </div>

        <div class="bop-map-header-right">
          <div class="bop-diff-pills" data-role="map-diff-pills" role="group" aria-label="${escapeHtml(tr('map.difficulty_aria'))}">
            ${buildDifficultyPillsHtml(currentDifficulty.id, t)}
          </div>

          <button type="button" class="bop-btn bop-btn-icon" data-action="mute-music" aria-pressed="false" aria-label="${escapeHtml(tr('hud.music_mute_aria'))}" title="${escapeHtml(tr('hud.music_title'))}">
            <span data-role="map-music-mute-icon">${ICONS.musicOn}</span>
          </button>
          <button type="button" class="bop-btn bop-btn-icon" data-action="mute-sfx" aria-pressed="false" aria-label="${escapeHtml(tr('hud.sfx_mute_aria'))}" title="${escapeHtml(tr('hud.sfx_title'))}">
            <span data-role="map-sfx-mute-icon">${ICONS.speakerOn}</span>
          </button>
        </div>
      </header>

      <div class="bop-map-scroll">
        <div class="bop-chapters-grid" data-role="chapters-grid"></div>
      </div>
    </section>
  `;

  container.innerHTML = '';
  container.appendChild(root);

  const hudEl = root.querySelector('[data-role="hud"]');
  const hudStageBadgeEl = root.querySelector('[data-role="hud-stage-badge"]');
  const voyageFillEl = root.querySelector('[data-role="voyage-fill"]');
  const voyageBoatEl = root.querySelector('[data-role="voyage-boat"]');
  const starCounterEl = root.querySelector('[data-role="star-counter"]');
  const starCountEl = root.querySelector('[data-role="star-count"]');
  const hudPeaceBtn = root.querySelector('[data-action="peace-wave"]');
  const hudPeaceRingEl = root.querySelector('[data-role="hud-peace-ring"]');
  const pauseBtn = root.querySelector('[data-action="toggle-pause"]');
  const pauseIconEl = root.querySelector('[data-role="pause-icon"]');
  const touchPeaceBtn = root.querySelector('[data-action="peace-wave-touch"]');
  const touchPeaceRingEl = root.querySelector('[data-role="touch-peace-ring"]');
  const touchToggleBtn = root.querySelector('[data-action="touch-toggle"]');
  const musicMuteIconEl = root.querySelector('[data-role="music-mute-icon"]');
  const mapMusicMuteIconEl = root.querySelector('[data-role="map-music-mute-icon"]');
  const sfxMuteIconEl = root.querySelector('[data-role="sfx-mute-icon"]');
  const mapSfxMuteIconEl = root.querySelector('[data-role="map-sfx-mute-icon"]');
  const stageEl = root.querySelector('[data-role="stage"]');
  const canvasEl = root.querySelector('[data-role="canvas"]');
  const toastEl = root.querySelector('[data-role="toast"]');
  const welcomeOverlay = root.querySelector('[data-role="welcome-overlay"]');
  const welcomeEyebrowEl = root.querySelector('[data-role="welcome-eyebrow"]');
  const welcomeDiffPillsEl = root.querySelector('[data-role="welcome-diff-pills"]');
  const completeOverlay = root.querySelector('[data-role="complete-overlay"]');
  const pauseOverlay = root.querySelector('[data-role="pause-overlay"]');
  const guideOverlay = root.querySelector('[data-role="guide-overlay"]');
  const mobileMenuOverlay = root.querySelector('[data-role="mobile-menu-overlay"]');
  const mobileMenuBtn = root.querySelector('[data-action="toggle-mobile-menu"]');
  const menuTouchStateEl = root.querySelector('[data-role="menu-touch-state"]');
  const menuMusicStateEl = root.querySelector('[data-role="menu-music-state"]');
  const menuSfxStateEl = root.querySelector('[data-role="menu-sfx-state"]');
  const completeBadgeEl = root.querySelector('[data-role="complete-badge"]');
  const completeTitleEl = root.querySelector('#bop-complete-title');
  const completeStarsEl = root.querySelector('[data-role="complete-stars"]');
  const completeVerseEl = root.querySelector('[data-role="complete-verse"]');
  const completeVerseRefEl = root.querySelector('[data-role="complete-verse-ref"]');
  const completeQuestionEl = root.querySelector('[data-role="complete-question"]');
  const completeStickerEl = root.querySelector('[data-role="complete-sticker"]');
  const nextStageBtn = root.querySelector('[data-action="next-stage"]');
  const mapScreenEl = root.querySelector('[data-role="map-screen"]');
  const mapSummaryEl = root.querySelector('[data-role="map-summary"]');
  const mapDiffPillsEl = root.querySelector('[data-role="map-diff-pills"]');
  const chaptersGridEl = root.querySelector('[data-role="chapters-grid"]');
  const dpadEl = root.querySelector('[data-role="dpad"]');
  const dpadKnobEl = root.querySelector('[data-role="dpad-knob"]');

  const audio = createBoatAudio({ locale, t });
  const renderer = createBoatRenderer(canvasEl, { t });

  function syncPauseUi() {
    const isPaused = pauseModalOpen || guideModalOpen || mobileMenuOpen;
    root.setAttribute('data-paused', isPaused ? 'true' : 'false');
    if (pauseIconEl) {
      pauseIconEl.innerHTML = isPaused ? ICONS.play : ICONS.pause;
    }
    if (pauseBtn) {
      pauseBtn.setAttribute('aria-pressed', isPaused ? 'true' : 'false');
      pauseBtn.setAttribute('aria-label', isPaused ? tr('hud.resume_aria') : tr('hud.pause_aria'));
    }
    if (mobileMenuBtn) {
      mobileMenuBtn.setAttribute('aria-expanded', mobileMenuOpen ? 'true' : 'false');
    }
  }

  function openMobileMenu() {
    if (mobileMenuOpen) {
      return;
    }
    audio.stopNarration?.();
    mobileMenuOpen = true;
    mobileMenuOverlay.hidden = false;
    resetDpad();
    if (engine) {
      engine.setPaused(true);
    }
    audio.stopOceanAmbience?.();
    audio.pauseBackgroundMusic?.();
    syncPauseUi();
  }

  function closeMobileMenu({ resume = true } = {}) {
    if (!mobileMenuOpen) {
      return;
    }
    mobileMenuOpen = false;
    mobileMenuOverlay.hidden = true;
    if (resume && engine && screen === 'playing' && !pauseModalOpen && !guideModalOpen) {
      engine.setPaused(false);
      audio.startOceanAmbience?.();
      audio.resumeBackgroundMusic?.();
    }
    syncPauseUi();
  }

  function openPauseModal() {
    if (screen !== 'playing' || guideModalOpen) {
      return;
    }
    audio.stopNarration?.();
    pauseModalOpen = true;
    pauseOverlay.hidden = false;
    resetDpad();
    if (engine) {
      engine.setPaused(true);
    }
    audio.stopOceanAmbience?.();
    audio.pauseBackgroundMusic?.();
    syncPauseUi();
  }

  function closePauseModal() {
    if (!pauseModalOpen) {
      return;
    }
    pauseModalOpen = false;
    pauseOverlay.hidden = true;
    if (engine && screen === 'playing' && !guideModalOpen) {
      engine.setPaused(false);
      audio.startOceanAmbience?.();
      audio.resumeBackgroundMusic?.();
    }
    syncPauseUi();
  }

  function openGuideModal() {
    if (guideModalOpen) {
      return;
    }
    closeMobileMenu({ resume: false });
    audio.stopNarration?.();
    pausedBeforeGuide = pauseModalOpen;
    if (pauseModalOpen) {
      pauseOverlay.hidden = true;
    }
    guideModalOpen = true;
    guideOverlay.hidden = false;
    resetDpad();
    if (engine) {
      engine.setPaused(true);
    }
    audio.stopOceanAmbience?.();
    audio.pauseBackgroundMusic?.();
    syncPauseUi();
  }

  function closeGuideModal() {
    if (!guideModalOpen) {
      return;
    }
    guideModalOpen = false;
    guideOverlay.hidden = true;
    if (pausedBeforeGuide && screen === 'playing') {
      pauseModalOpen = true;
      pauseOverlay.hidden = false;
    } else if (screen === 'playing') {
      pauseModalOpen = false;
      if (engine) {
        engine.setPaused(false);
      }
      audio.startOceanAmbience?.();
      audio.resumeBackgroundMusic?.();
    }
    syncPauseUi();
  }

  function setScreen(nextScreen) {
    screen = nextScreen;
    root.setAttribute('data-screen', screen);
    welcomeOverlay.hidden = screen !== 'welcome';
    completeOverlay.hidden = screen !== 'complete';
    mapScreenEl.hidden = screen !== 'map';
    hudEl.hidden = screen === 'map';
    if (screen !== 'playing') {
      pauseModalOpen = false;
      pauseOverlay.hidden = true;
      mobileMenuOpen = false;
      mobileMenuOverlay.hidden = true;
    }
    syncPauseUi();
  }

  function syncMuteUi() {
    const musicMuted = Boolean(audio.isMusicMuted());
    const sfxMuted = Boolean(audio.isSfxMuted());
    root.setAttribute('data-music-muted', musicMuted ? 'true' : 'false');
    root.setAttribute('data-sfx-muted', sfxMuted ? 'true' : 'false');
    root.setAttribute('data-muted', musicMuted && sfxMuted ? 'true' : 'false');
    musicMuteIconEl.innerHTML = musicMuted ? ICONS.musicOff : ICONS.musicOn;
    mapMusicMuteIconEl.innerHTML = musicMuted ? ICONS.musicOff : ICONS.musicOn;
    sfxMuteIconEl.innerHTML = sfxMuted ? ICONS.speakerOff : ICONS.speakerOn;
    mapSfxMuteIconEl.innerHTML = sfxMuted ? ICONS.speakerOff : ICONS.speakerOn;
    if (menuMusicStateEl) {
      menuMusicStateEl.textContent = musicMuted ? tr('menu.off') : tr('menu.on');
    }
    if (menuSfxStateEl) {
      menuSfxStateEl.textContent = sfxMuted ? tr('menu.off') : tr('menu.on');
    }
    root.querySelectorAll('[data-action="mute-music"]').forEach((btn) => {
      btn.setAttribute('aria-pressed', musicMuted ? 'true' : 'false');
      btn.setAttribute('aria-label', musicMuted ? tr('hud.music_unmute_aria') : tr('hud.music_mute_aria'));
    });
    root.querySelectorAll('[data-action="mute-sfx"]').forEach((btn) => {
      btn.setAttribute('aria-pressed', sfxMuted ? 'true' : 'false');
      btn.setAttribute('aria-label', sfxMuted ? tr('hud.sfx_unmute_aria') : tr('hud.sfx_mute_aria'));
    });
  }

  function syncDifficultyUi() {
    root.setAttribute('data-difficulty', currentDifficulty.id);
    const pillsHtml = buildDifficultyPillsHtml(currentDifficulty.id, t);
    welcomeDiffPillsEl.innerHTML = pillsHtml;
    mapDiffPillsEl.innerHTML = pillsHtml;
  }

  function syncStageHeader() {
    root.setAttribute('data-stage', String(currentStage.id));
    hudStageBadgeEl.textContent = tr('hud.stage_badge', { stage: currentStage.id });
    welcomeEyebrowEl.textContent = tr('welcome.eyebrow', {
      stage: currentStage.id,
      total: totalStages,
      name: currentStage.name,
    });
  }

  function isStageUnlocked(stageId) {
    if (stageId <= 1) {
      return true;
    }
    return stageId <= (progress.unlockedUpTo || 1);
  }

  function findRecommendedStageId() {
    for (const stage of STAGES) {
      const unlocked = isStageUnlocked(stage.id);
      const earned = Number(progress.stars[String(stage.id)] || 0);
      if (unlocked && earned === 0) {
        return stage.id;
      }
    }
    return clamp(progress.unlockedUpTo || 1, 1, totalStages);
  }

  function renderMap() {
    const totalStarsEarned = Object.values(progress.stars).reduce(
      (sum, val) => sum + (Number.isFinite(Number(val)) ? Number(val) : 0),
      0,
    );
    const completedCount = Object.values(progress.stars).filter((v) => Number(v) >= 1).length;
    mapSummaryEl.textContent = tr('map.summary', {
      completed: completedCount,
      total: totalStages,
      stars: totalStarsEarned,
      maxStars: totalStages * 3,
    });

    const recommendedId = findRecommendedStageId();

    const html = CHAPTERS.map((rawChapter) => {
      const chapter = localizeChapter(rawChapter, t);
      const chapterStages = STAGES.filter((s) => s.chapterId === chapter.id).map((s) => localizeStage(s, t));
      const isDark = chapter.id === 2 || chapter.id === 3;
      const stagesHtml = chapterStages
        .map((stage) => {
          const unlocked = isStageUnlocked(stage.id);
          const earned = Number(progress.stars[String(stage.id)] || 0);
          const isRecommended = unlocked && stage.id === recommendedId;
          const classes = ['bop-stage-tile'];
          if (!unlocked) {
            classes.push('is-locked');
          }
          if (earned > 0) {
            classes.push('is-done');
          }
          if (isRecommended) {
            classes.push('is-recommended');
          }

          const starsRowHtml = unlocked
            ? `<span class="bop-stage-stars" aria-label="${escapeHtml(tr('map.stage_stars_aria', { earned }))}">${starSvg(earned >= 1, 13)}${starSvg(earned >= 2, 13)}${starSvg(earned >= 3, 13)}</span>`
            : `<span class="bop-stage-lock" aria-hidden="true">${ICONS.lock}</span>`;

          const stickerDotHtml = stage.stickerReward
            ? `<span class="bop-stage-sticker-dot" title="${escapeHtml(tr('map.sticker_tooltip', { title: stage.stickerReward.title }))}">${ICONS.sticker}</span>`
            : '';

          const ariaLabel = unlocked
            ? tr('map.stage_unlocked_aria', { stage: stage.id, name: stage.name, earned })
            : tr('map.stage_locked_aria', { stage: stage.id, name: stage.name });

          return `
            <button
              type="button"
              class="${classes.join(' ')}"
              data-action="select-stage"
              data-stage-id="${stage.id}"
              ${unlocked ? '' : 'disabled'}
              aria-label="${escapeHtml(ariaLabel)}"
            >
              ${stickerDotHtml}
              <span class="bop-stage-num">${stage.id}</span>
              <span class="bop-stage-name">${escapeHtml(stage.name)}</span>
              ${starsRowHtml}
            </button>
          `;
        })
        .join('');

      return `
        <article class="bop-chapter-card">
          <div class="bop-chapter-header ${isDark ? 'is-dark' : ''}" style="background:${chapterHeaderGradient(chapter)}">
            <div>
              <span class="bop-chapter-eyebrow">${escapeHtml(tr('map.chapter_eyebrow', { chapter: chapter.id }))}</span>
              <h3 class="bop-chapter-name">${escapeHtml(chapter.name)}</h3>
            </div>
            <span class="bop-chapter-ref">${escapeHtml(chapter.verse?.reference || '')}</span>
          </div>
          <div class="bop-stages-row">${stagesHtml}</div>
        </article>
      `;
    }).join('');

    chaptersGridEl.innerHTML = html;
  }

  function showToast(message) {
    if (!message || destroyed) {
      return;
    }
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('is-visible');
      toastTimer = null;
    }, 3000);
  }

  function syncHudFromSnapshot(snapshot) {
    if (!snapshot) {
      return;
    }
    const pct = clamp(Number(snapshot.progress) || 0, 0, 1) * 100;
    const stars = Math.max(0, Math.floor(Number(snapshot.starsCollected) || 0));
    const ready = clamp(Number(snapshot.peaceReadyProgress) || 0, 0, 1);

    root.setAttribute('data-stars', String(stars));
    starCountEl.textContent = String(stars);
    if (starCounterEl) {
      starCounterEl.classList.toggle('is-losing', Number(snapshot.boat?.starLossTimer || 0) > 0);
    }
    voyageFillEl.style.width = `${pct.toFixed(1)}%`;
    voyageBoatEl.style.left = `${pct.toFixed(1)}%`;

    const hudOffset = HUD_RING_CIRCUMFERENCE * (1 - ready);
    hudPeaceRingEl.style.strokeDashoffset = hudOffset.toFixed(2);
    hudPeaceBtn.classList.toggle('is-ready', ready >= 0.999);

    const touchOffset = TOUCH_RING_CIRCUMFERENCE * (1 - ready);
    touchPeaceRingEl.style.strokeDashoffset = touchOffset.toFixed(2);
    touchPeaceBtn.classList.toggle('is-ready', ready >= 0.999);
  }

  function handleStageComplete(payload) {
    const completedStage = payload?.stage ? localizeStage(payload.stage, t) : currentStage;
    const earnedStars = clamp(Math.floor(Number(payload?.earnedStars) || 1), 1, 3);
    const starsCollected = Math.max(0, Math.floor(Number(payload?.starsCollected) || 0));
    const totalStars = Math.max(0, Math.floor(Number(payload?.totalStars) || 0));
    const chapter = localizeChapter(getChapterById(completedStage.chapterId), t);

    currentStage = completedStage;

    const prevStars = Number(progress.stars[String(completedStage.id)] || 0);
    if (earnedStars > prevStars) {
      progress.stars[String(completedStage.id)] = earnedStars;
    }
    progress.unlockedUpTo = Math.max(
      progress.unlockedUpTo || 1,
      Math.min(totalStages, completedStage.id + 1),
    );
    writeProgress(progress);

    if (completedStage.stickerReward) {
      const canonicalTitle = STICKER_TITLES[completedStage.stickerReward.id] || completedStage.stickerReward.title;
      recordStickerUnlocked({ id: completedStage.stickerReward.id, title: canonicalTitle }, completedStage.id);
    }

    completeBadgeEl.textContent = completedStage.isGrandFinale
      ? tr('complete.badge_finale', { total: totalStages })
      : tr('complete.badge_stage', { chapter: completedStage.chapterId, stage: completedStage.id });
    completeTitleEl.textContent = completedStage.isGrandFinale
      ? tr('complete.title_finale')
      : tr('complete.title_stage');

    completeStarsEl.innerHTML = [1, 2, 3]
      .map(
        (idx) =>
          `<span class="bop-earned-star ${idx <= earnedStars ? 'is-lit' : ''}" style="animation-delay:${(idx - 1) * 140}ms">${starSvg(idx <= earnedStars, 44)}</span>`,
      )
      .join('');
    completeStarsEl.setAttribute(
      'aria-label',
      tr('complete.stars_aria', { earned: earnedStars, collected: starsCollected, total: totalStars }),
    );

    const verse = completedStage.verse || chapter?.verse || {
      text: tr('chapters.1.verse_text'),
      reference: tr('chapters.1.verse_ref'),
    };
    completeVerseEl.innerHTML = `&ldquo;${escapeHtml(verse.text)}&rdquo;`;
    completeVerseRefEl.textContent = verse.reference || tr('chapters.1.verse_ref');

    completeQuestionEl.textContent =
      completedStage.familyTalkQuestion || tr('complete.default_question');

    if (completedStage.stickerReward) {
      const localizedStickerTitle = tr(`stickers.${completedStage.stickerReward.id}`) || completedStage.stickerReward.title;
      completeStickerEl.hidden = false;
      completeStickerEl.innerHTML = `${ICONS.sticker}<span>${escapeHtml(tr('complete.sticker_unlocked', { title: localizedStickerTitle }))}</span>`;
    } else {
      completeStickerEl.hidden = true;
      completeStickerEl.innerHTML = '';
    }

    const hasNext = completedStage.id < totalStages;
    nextStageBtn.hidden = !hasNext;

    audio.stopOceanAmbience?.();
    audio.pauseBackgroundMusic?.();
    setScreen('complete');
    if (engine) {
      engine.setPaused(true);
    }
    syncStageHeader();
  }

  let engine = null;
  engine = createBoatEngine({
    stage: currentStage,
    difficulty: currentDifficulty,
    audio,
    t,
    onStateChange: () => {
      if (!destroyed && engine) {
        syncHudFromSnapshot(engine.getSnapshot());
      }
    },
    onToast: (message) => {
      showToast(message);
    },
    onStageComplete: (payload) => {
      if (!destroyed) {
        handleStageComplete(payload);
      }
    },
  });

  function updateStageSize() {
    if (destroyed) {
      return;
    }
    const rect = stageEl.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    renderer.resize(width, height);
    if (engine) {
      renderer.render(engine.getSnapshot());
    }
  }

  function startStage(stageId) {
    currentStage = localizeStage(getStageById(stageId), t);
    audio.unlock();
    audio.stopNarration?.();
    audio.startOceanAmbience?.();
    audio.startBackgroundMusic?.(currentStage.chapterId);
    if (engine) {
      engine.loadStage(currentStage, currentDifficulty);
      engine.setTouchSteer(0, 0);
      engine.setPaused(false);
    }
    guideModalOpen = false;
    pauseModalOpen = false;
    mobileMenuOpen = false;
    guideOverlay.hidden = true;
    pauseOverlay.hidden = true;
    mobileMenuOverlay.hidden = true;
    syncStageHeader();
    setScreen('playing');
    updateStageSize();
    if (engine) {
      syncHudFromSnapshot(engine.getSnapshot());
    }
    showToast(tr('toasts.stage_start', { stage: currentStage.id, name: currentStage.name }));
  }

  function openMap() {
    if (screen !== 'map') {
      prevScreenBeforeMap = screen;
    }
    audio.stopNarration?.();
    audio.stopOceanAmbience?.();
    audio.pauseBackgroundMusic?.();
    if (engine) {
      engine.setTouchSteer(0, 0);
      engine.setPaused(true);
    }
    pauseModalOpen = false;
    guideModalOpen = false;
    mobileMenuOpen = false;
    pauseOverlay.hidden = true;
    guideOverlay.hidden = true;
    mobileMenuOverlay.hidden = true;
    renderMap();
    setScreen('map');
  }

  function setDifficulty(diffId) {
    if (!DIFFICULTIES[diffId]) {
      return;
    }
    currentDifficulty = localizeDifficulty(getDifficultyById(diffId), t);
    settings.difficulty = currentDifficulty.id;
    writeSettings(settings);
    syncDifficultyUi();
    if (engine) {
      engine.setDifficulty(currentDifficulty);
      if (screen === 'welcome') {
        engine.loadStage(currentStage, currentDifficulty);
        renderer.render(engine.getSnapshot());
      }
      syncHudFromSnapshot(engine.getSnapshot());
    }
  }

  function onRootClick(event) {
    if (event.target === mobileMenuOverlay) {
      closeMobileMenu({ resume: true });
      return;
    }

    const btn = event.target.closest('[data-action]');
    if (!btn || btn.disabled) {
      return;
    }

    const action = btn.dataset.action;

    if (action === 'back') {
      audio.unlock();
      audio.stopNarration?.();
      audio.stopOceanAmbience?.();
      audio.stopBackgroundMusic?.();
      onNavigateBack();
      return;
    }

    if (action === 'start') {
      startStage(currentStage.id);
      return;
    }

    if (action === 'replay') {
      startStage(currentStage.id);
      return;
    }

    if (action === 'next-stage') {
      if (currentStage.id < totalStages) {
        startStage(currentStage.id + 1);
      } else {
        openMap();
      }
      return;
    }

    if (action === 'open-map') {
      audio.unlock();
      openMap();
      return;
    }

    if (action === 'select-stage') {
      const targetId = Number(btn.dataset.stageId);
      if (!isStageUnlocked(targetId)) {
        return;
      }
      startStage(targetId);
      return;
    }

    if (action === 'difficulty') {
      const diffId = btn.dataset.difficultyId;
      setDifficulty(diffId);
      return;
    }

    if (action === 'narrate') {
      audio.unlock();
      audio.playWelcomeNarration(tr('audio.intro_narration'));
      return;
    }

    if (action === 'peace-wave') {
      audio.unlock();
      if (screen !== 'playing' || pauseModalOpen || guideModalOpen || mobileMenuOpen || !engine) {
        return;
      }
      engine.triggerPeaceWave();
      syncHudFromSnapshot(engine.getSnapshot());
      return;
    }

    if (action === 'peace-wave-touch') {
      // Handled immediately via independent pointerdown for reliable multi-touch.
      return;
    }

    if (action === 'toggle-pause') {
      audio.unlock();
      if (guideModalOpen) {
        closeGuideModal();
      } else if (pauseModalOpen) {
        closePauseModal();
      } else {
        openPauseModal();
      }
      return;
    }

    if (action === 'resume') {
      audio.unlock();
      closePauseModal();
      return;
    }

    if (action === 'open-guide') {
      audio.unlock();
      openGuideModal();
      return;
    }

    if (action === 'close-guide') {
      audio.unlock();
      closeGuideModal();
      return;
    }

    if (action === 'toggle-mobile-menu') {
      audio.unlock();
      if (mobileMenuOpen) {
        closeMobileMenu({ resume: true });
      } else {
        openMobileMenu();
      }
      return;
    }

    if (action === 'close-mobile-menu') {
      audio.unlock();
      closeMobileMenu({ resume: true });
      return;
    }

    if (action === 'touch-toggle') {
      touchUiVisible = !touchUiVisible;
      root.setAttribute('data-touch-ui', touchUiVisible ? 'true' : 'false');
      root.querySelectorAll('[data-action="touch-toggle"]').forEach((el) => {
        el.setAttribute('aria-pressed', touchUiVisible ? 'true' : 'false');
      });
      if (menuTouchStateEl) {
        menuTouchStateEl.textContent = touchUiVisible ? tr('menu.on') : tr('menu.off');
      }
      return;
    }

    if (action === 'mute-music') {
      audio.unlock();
      audio.toggleMusicMute();
      syncMuteUi();
      return;
    }

    if (action === 'mute-sfx') {
      audio.unlock();
      audio.toggleSfxMute();
      syncMuteUi();
    }
  }

  function onKeyDown(event) {
    const tag = event.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.target?.isContentEditable) {
      return;
    }

    if (event.code === 'KeyP' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      if (screen === 'playing' && !guideModalOpen) {
        event.preventDefault();
        if (pauseModalOpen) {
          closePauseModal();
        } else {
          openPauseModal();
        }
      }
      return;
    }

    if ((event.code === 'KeyG' || event.key === '?') && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      if (guideModalOpen) {
        closeGuideModal();
      } else {
        openGuideModal();
      }
      return;
    }

    if (event.code === 'KeyQ' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      audio.stopOceanAmbience?.();
      audio.stopBackgroundMusic?.();
      onNavigateBack();
      return;
    }

    if (event.key === 'Escape') {
      if (mobileMenuOpen) {
        closeMobileMenu({ resume: true });
      } else if (guideModalOpen) {
        closeGuideModal();
      } else if (pauseModalOpen) {
        closePauseModal();
      } else if (screen === 'map' && prevScreenBeforeMap === 'welcome') {
        setScreen('welcome');
      } else if (screen === 'playing') {
        openPauseModal();
      }
    }
  }

  // Smooth circular virtual joystick (pointer drag, multi-touch safe)
  let activeDpadPointerId = null;

  function updateDpadFromPointer(clientX, clientY) {
    if (!dpadEl || !dpadKnobEl) {
      return;
    }
    const rect = dpadEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxRadius = rect.width * 0.34;
    const rawX = clientX - cx;
    const rawY = clientY - cy;
    const dist = Math.hypot(rawX, rawY);
    const clampedDist = Math.min(dist, maxRadius);
    const angle = Math.atan2(rawY, rawX);
    const knobX = dist > 0.001 ? Math.cos(angle) * clampedDist : 0;
    const knobY = dist > 0.001 ? Math.sin(angle) * clampedDist : 0;

    dpadKnobEl.style.transform = `translate(${knobX}px, ${knobY}px)`;

    const norm = maxRadius > 0 ? clampedDist / maxRadius : 0;
    if (!engine) {
      return;
    }
    const deadZone = 0.18;
    if (norm <= deadZone) {
      engine.setTouchSteer(0, 0);
      return;
    }

    // Proportional analog scaling with gentle easing curve for smooth low-stress sailing.
    const scaled = clamp((norm - deadZone) / (1 - deadZone), 0, 1);
    const eased = scaled * (0.45 + 0.55 * scaled);
    const mobileSpeedScale = 0.78;
    const vx = Math.cos(angle) * eased * mobileSpeedScale;
    const vy = Math.sin(angle) * eased * mobileSpeedScale;
    engine.setTouchSteer(clamp(vy, -1, 1), clamp(vx, -1, 1));
  }

  function resetDpad() {
    activeDpadPointerId = null;
    if (dpadEl) {
      dpadEl.classList.remove('is-active');
    }
    if (dpadKnobEl) {
      dpadKnobEl.style.transform = 'translate(0px, 0px)';
    }
    if (engine) {
      engine.setTouchSteer(0, 0);
    }
  }

  function onDpadPointerDown(event) {
    if (activeDpadPointerId !== null) {
      return;
    }
    audio.unlock();
    activeDpadPointerId = event.pointerId;
    dpadEl.classList.add('is-active');
    try {
      dpadEl.setPointerCapture(event.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable.
    }
    updateDpadFromPointer(event.clientX, event.clientY);
    event.preventDefault();
    event.stopPropagation();
  }

  function onDpadPointerMove(event) {
    if (event.pointerId !== activeDpadPointerId) {
      return;
    }
    updateDpadFromPointer(event.clientX, event.clientY);
    event.preventDefault();
    event.stopPropagation();
  }

  function onDpadPointerUp(event) {
    if (event.pointerId !== activeDpadPointerId) {
      return;
    }
    try {
      dpadEl.releasePointerCapture(event.pointerId);
    } catch {
      // Ignore.
    }
    event.stopPropagation();
    resetDpad();
  }

  // Independent multi-touch pointerdown for Peace Wave (fires immediately even while steering).
  function onPeaceTouchPointerDown(event) {
    audio.unlock();
    event.preventDefault();
    event.stopPropagation();
    if (screen !== 'playing' || pauseModalOpen || guideModalOpen || mobileMenuOpen || !engine) {
      return;
    }
    engine.triggerPeaceWave();
    syncHudFromSnapshot(engine.getSnapshot());
  }

  function onWindowBlur() {
    resetDpad();
  }

  root.addEventListener('click', onRootClick);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('blur', onWindowBlur);

  if (dpadEl) {
    dpadEl.addEventListener('pointerdown', onDpadPointerDown);
    dpadEl.addEventListener('pointermove', onDpadPointerMove);
    dpadEl.addEventListener('pointerup', onDpadPointerUp);
    dpadEl.addEventListener('pointercancel', onDpadPointerUp);
  }
  if (touchPeaceBtn) {
    touchPeaceBtn.addEventListener('pointerdown', onPeaceTouchPointerDown);
  }

  let resizeObserver = null;
  if (typeof window.ResizeObserver === 'function') {
    resizeObserver = new window.ResizeObserver(() => {
      updateStageSize();
    });
    resizeObserver.observe(stageEl);
  }
  window.addEventListener('resize', updateStageSize);

  syncMuteUi();
  syncDifficultyUi();
  syncStageHeader();
  setScreen('welcome');
  updateStageSize();

  if (engine) {
    engine.setPaused(true);
    engine.start();
    syncHudFromSnapshot(engine.getSnapshot());
  }

  function renderLoop() {
    if (destroyed) {
      return;
    }
    if (engine) {
      const snap = engine.getSnapshot();
      renderer.render(snap);
      if (screen === 'playing') {
        syncHudFromSnapshot(snap);
      }
    }
    renderRafId = window.requestAnimationFrame(renderLoop);
  }
  renderRafId = window.requestAnimationFrame(renderLoop);

  return {
    destroy() {
      if (destroyed) {
        return;
      }
      destroyed = true;

      if (renderRafId !== null) {
        window.cancelAnimationFrame(renderRafId);
        renderRafId = null;
      }
      if (toastTimer) {
        window.clearTimeout(toastTimer);
        toastTimer = null;
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      }

      window.removeEventListener('resize', updateStageSize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('blur', onWindowBlur);
      root.removeEventListener('click', onRootClick);

      if (dpadEl) {
        dpadEl.removeEventListener('pointerdown', onDpadPointerDown);
        dpadEl.removeEventListener('pointermove', onDpadPointerMove);
        dpadEl.removeEventListener('pointerup', onDpadPointerUp);
        dpadEl.removeEventListener('pointercancel', onDpadPointerUp);
      }
      if (touchPeaceBtn) {
        touchPeaceBtn.removeEventListener('pointerdown', onPeaceTouchPointerDown);
      }

      if (engine) {
        engine.destroy();
      }
      audio.destroy();

      if (root.parentNode === container) {
        container.removeChild(root);
      }
    },
  };
}
