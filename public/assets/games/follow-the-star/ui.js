import { createTranslator, normalizeLocale } from '../../shared/i18n.js';
import {
  SCENERIES,
  DIFFICULTIES,
  STAGES,
  getSceneryById,
  getDifficultyById,
  getStageById,
  localizeScenery,
  localizeDifficulty,
  localizeStage,
} from './levels.js';
import { createStarAudio } from './audio.js';
import { createStarEngine } from './engine.js';
import { createStarRenderer } from './renderer.js';

const SETTINGS_KEY = 'lotw_follow_star_settings';
const PROGRESS_KEY = 'lotw_follow_star_progress';
const STICKER_BOOK_KEY = 'lotw_sticker_book';

const FALLBACK_EN = {
  meta: {
    title: 'Follow the Star — Play & Learn',
    game_title: 'Follow the Star',
  },
  loading: {
    subtitle: 'Lighting the desert starlight…',
  },
  error: {
    title: 'The camels are still getting ready!',
    body: 'We couldn’t load the game right now. Please head back and try again in a moment.',
  },
  common: {
    back_to_games: 'Back to Games',
    back_to_play_hub: 'Back to Play Hub',
    back_to_stage_map: 'Back to Stage Map',
    stage_map: 'Stage Map',
    guide: 'Guide',
    menu: 'Menu',
    resume: 'Resume',
    replay: 'Replay',
    restart_stage: 'Restart Stage',
    next_stage: 'Next Stage',
    on: 'On',
    off: 'Off',
    quit: 'Quit',
    quit_stage: 'Quit Stage',
    keep_playing: 'Keep Playing',
    read_aloud: 'Read Aloud',
    hear_story: 'Hear Story',
    start_playing: 'Start Playing',
    jump: 'Jump',
  },
  audio: {
    intro_narration:
      'Follow the Star! Long ago, wise travelers saw a bright new star shining in the night sky. Ride your gentle camel across the oasis, canyon, and olive hills toward Bethlehem. Gather glowing star sparkles and find the three special gifts — Gold, Frankincense, and Myrrh. Let’s begin this joyful journey together!',
  },
  hud: {
    toolbar_aria: 'Game controls',
    stage_badge: 'Stage {stage} • {scenery}',
    gifts_aria: 'Royal Gifts collected',
    gifts: {
      gold: 'Gold',
      gold_title: 'Gold',
      frankincense: 'Incense',
      frankincense_title: 'Frankincense',
      frankincense_full: 'Frankincense',
      myrrh: 'Myrrh',
      myrrh_title: 'Myrrh',
    },
    journey_aria: 'Journey progress toward Bethlehem',
    star_counter_aria: 'Collected star sparkles',
    guide_aria: 'Game Guide (G)',
    guide_title: 'Game Guide (G or H)',
    pause_aria: 'Pause game (P)',
    resume_aria: 'Resume game (P)',
    pause_title: 'Pause / Resume (P or Escape)',
    quit_aria: 'Quit stage (Q)',
    quit_title: 'Quit stage (Q)',
    touch_toggle_aria: 'Toggle touch controls',
    touch_toggle_title: 'Touch Controls',
    mute_music_aria: 'Mute music',
    unmute_music_aria: 'Unmute music',
    music_title: 'Music On/Off',
    mute_sfx_aria: 'Mute sound effects',
    unmute_sfx_aria: 'Unmute sound effects',
    sfx_title: 'Sound Effects On/Off',
    menu_aria: 'Game menu',
    menu_title: 'Menu',
    canvas_aria: 'Follow the Star interactive desert journey',
  },
  touch: {
    controls_aria: 'Touch movement controls',
    joystick_aria: 'Walk joystick',
    jump_aria: 'Jump',
    jump_label: 'Jump',
  },
  welcome: {
    eyebrow: 'Stage {stage} of {total} • {name}',
    subtitle: 'Matthew 2:10 (NIrV) • {stages} Stages • {sceneries} Sceneries',
    controls: {
      walk_key: 'Left / Right',
      touch_walk_key: 'Touch Joystick',
      walk_desc: 'Walk',
      jump_key: 'Space / Up',
      touch_jump_key: 'Jump Button',
      jump_desc: 'Jump',
      guide_key: 'G',
      guide_desc: 'Guide',
      pause_key: 'P',
      pause_desc: 'Pause',
    },
    difficulty_group_aria: 'Choose difficulty mode',
    travel_mode: 'Travel Mode',
    hear_story_aria: 'Hear Story narration',
    start_journey: 'Start Journey',
    how_to_play_guide: 'How to Play / Guide',
  },
  mobile_menu: {
    dialog_aria: 'Game menu',
    game_guide: 'Game Guide',
    touch_controls: 'Touch Controls',
    music: 'Music',
    sound_effects: 'Sound Effects',
  },
  map: {
    section_aria: 'Stage Map',
    summary: '{completed} / {total} Stages • {stars} / {maxStars} Stars',
    difficulty_group_aria: 'Difficulty mode',
    guide_aria: 'How to Play / Guide',
    scenery_eyebrow: 'Scenery {id}',
    stars_aria: '{earned} of 3 stars',
    sticker_title: 'Sticker: {title}',
    stage_aria: 'Stage {stage}: {name}, {earned} of 3 stars',
    stage_aria_locked: 'Stage {stage}: {name} (locked)',
    stage_toast: 'Stage {stage}: {name}',
  },
  complete: {
    badge: 'Scenery {scenery} • Stage {stage} Complete',
    badge_initial: 'Stage {stage} Complete',
    badge_finale: 'Grand Finale Complete • All {total} Stages!',
    title: 'Joy Under the Star!',
    title_finale: 'Welcome to Bethlehem!',
    gifts_aria: 'Royal gifts collected',
    stars_aria: 'Earned stars',
    stars_summary_aria: 'Earned {earned} of 3 stars ({gifts} of 3 royal gifts gathered)',
    family_talk_label: 'Family Talk Question',
    fallback_question: 'What bright blessing or kindness makes your heart feel filled with joy today?',
    sticker_unlocked: 'Sticker Unlocked: “{title}”',
    fallback_verse_text: 'When they saw the star, they were filled with joy.',
    fallback_verse_ref: 'Matthew 2:10 (NIrV)',
  },
  pause: {
    eyebrow: 'Rest by the Star',
    title: 'Game Paused',
    subtitle: 'Take a gentle breath — your camel is safe and waiting.',
    open_guide: 'Open Guide',
  },
  guide: {
    eyebrow: 'Traveler’s Handbook',
    title: 'How to Play: Follow the Star',
    objective_heading: 'Game Objective',
    objective_body:
      'Ride gently across the desert following the bright Star to Bethlehem! Jump over rocks and hills, gather glowing Star Sparkles, and collect the 3 special gifts: Gold, Frankincense, and Myrrh.',
    controls_heading: 'Controls & Commands',
    table_aria: 'Game controls',
    row_walk_key_a: 'Left / Right Arrows',
    row_walk_or: 'or',
    row_walk_key_b: 'A / D',
    row_walk_desc: 'Walk forward or step back',
    row_jump_key_a: 'Spacebar',
    row_jump_key_b: 'Up Arrow',
    row_jump_key_c: 'W',
    row_jump_desc: 'Gentle Camel Jump (hold slightly for a higher hop)',
    row_pause_key_a: 'P',
    row_pause_key_b: 'Escape',
    row_pause_desc: 'Pause / Resume the game',
    row_guide_key_a: 'G',
    row_guide_key_b: 'H',
    row_guide_desc: 'Open / Close this Game Guide',
    row_quit_key: 'Q',
    row_quit_desc: 'Quit current stage',
    touch_note_label: 'Tablet & Phone:',
    touch_note_body: 'Use Left / Right and Jump touch buttons shown at the bottom of the screen.',
    got_it: 'Got It! Resume Game',
    narration:
      'How to Play Follow the Star. Ride gently across the desert following the bright Star to Bethlehem! Jump over rocks and hills, gather glowing Star Sparkles, and collect the 3 special gifts: Gold, Frankincense, and Myrrh. Use Left and Right arrows or A and D to walk. Press Spacebar, Up arrow, or W for a gentle camel jump. Press P or Escape to pause, G or H for this guide, and Q to take a break. On a tablet or phone, use the Left, Right, and Jump buttons at the bottom of the screen.',
  },
  quit: {
    eyebrow: 'Gentle Pause',
    title: 'Take a break from this stage?',
    subtitle: 'Your stars and unlocked stickers are saved safely on this device.',
  },
  toasts: {
    gift_gold: 'You found the Gift of Gold!',
    gift_frankincense: 'You found the Gift of Frankincense!',
    gift_myrrh: 'You found the Gift of Myrrh!',
    gift_generic: 'You found the Gift of {name}!',
    gift_default_name: 'Joy',
    cactus_drop: 'Ouch! Prickly cactus — you dropped a star!',
    cactus_careful: 'Careful of the prickly cactus! Hop right over it!',
    obstacle_stone: 'Tap Space or Up to hop over!',
    obstacle_boulder: 'Tap Space or Up to hop over!',
    obstacle_cactus: 'Hop gently over the cactus!',
    obstacle_wall: 'Hop up onto the low wall!',
    obstacle_planter: 'Hop gently over the flower planter!',
    obstacle_bush: 'Hop gently over the bush!',
    roller_tumbleweed: 'Hop gently over the tumbleweed!',
    roller_wind_leaf: 'Hop gently over the swirling leaf!',
    roller_basket: 'Hop gently over the rolling basket!',
  },
  gifts: {
    gold: 'Gift of Gold',
    frankincense: 'Gift of Frankincense',
    myrrh: 'Gift of Myrrh',
    royal_gift: 'Royal Gift',
  },
  stickers: {
    'star-oasis-traveler': 'Oasis Traveler',
    'star-canyon-seeker': 'Canyon Seeker',
    'star-hillside-guide': 'Hillside Guide',
    'star-bethlehem-joy': 'Star of Bethlehem',
  },
  difficulties: {
    easy: {
      name: 'Little Traveler',
      age_label: 'Ages 3–4',
      description: 'Gentle trot, extra generous jump, calm rolling leaves.',
    },
    normal: {
      name: 'Brave Seeker',
      age_label: 'Ages 5–6',
      description: 'Balanced storybook platforming rhythm.',
    },
    challenge: {
      name: 'Master Astronomer',
      age_label: 'Ages 7–8',
      description: 'Livelier camel trot and brisker rolling hops.',
    },
  },
  sceneries: {
    s1: {
      name: 'Eastern Oasis & Golden Dunes',
      short_name: 'Eastern Oasis',
      verse_text: 'When they saw the star, they were filled with joy.',
      verse_ref: 'Matthew 2:10 (NIrV)',
    },
    s2: {
      name: 'Starlit Desert Canyon',
      short_name: 'Starlit Canyon',
      verse_text: 'We saw his star when it rose. Now we have come to worship him.',
      verse_ref: 'Matthew 2:2 (NIrV)',
    },
    s3: {
      name: 'Judean Olive Hills',
      short_name: 'Olive Hills',
      verse_text: 'Your word is like a lamp that shows me the way.',
      verse_ref: 'Psalm 119:105 (NIrV)',
    },
    s4: {
      name: 'The Road to Bethlehem',
      short_name: 'Bethlehem Road',
      verse_text: 'Today in the town of David a Savior has been born to you.',
      verse_ref: 'Luke 2:11 (NIrV)',
    },
  },
  stages: {
    s1: {
      name: 'First Steps Under the Star',
      family_talk: 'What makes you feel excited when you start a brand new adventure?',
    },
    s2: {
      name: 'Palm Tree Path',
      family_talk: 'How does it feel to look up at the stars together with your family?',
    },
    s3: {
      name: 'Oasis Crossing',
      family_talk: 'Who helps guide you when you are trying something new?',
    },
    s4: {
      name: 'Golden Dune Hops',
      family_talk: 'What is one joyful thing God has given our family to enjoy?',
    },
    s5: {
      name: 'Leaving the Oasis',
      family_talk: 'When we see something bright and good like the star, how can we share joy?',
    },
    s6: {
      name: 'Red Rock Trail',
      family_talk: 'What helps you stay curious and keep going on a longer trail?',
    },
    s7: {
      name: 'Canyon Arches',
      family_talk: 'Who is someone brave in our family who loves helping others?',
    },
    s8: {
      name: 'Twin Boulders',
      family_talk: 'When you see two tricky rocks in your way, what calm plan can you make?',
    },
    s9: {
      name: 'Whispering Valley',
      family_talk: 'What sounds do you love listening to when the evening gets quiet?',
    },
    s10: {
      name: 'High Mesa Overlook',
      family_talk: 'What does it mean to worship Jesus with a thankful heart?',
    },
    s11: {
      name: 'Olive Grove Breeze',
      family_talk: 'How is God’s Word like a glowing lantern when it gets dark outside?',
    },
    s12: {
      name: "Shepherd's Bridges",
      family_talk: 'Who are the kind helpers in your life who look after you like a shepherd?',
    },
    s13: {
      name: 'Limestone Terraces',
      family_talk: 'What is something small you can climb or finish one steady step at a time?',
    },
    s14: {
      name: 'Firefly Meadows',
      family_talk: 'Where do you notice tiny happy surprises like fireflies around you?',
    },
    s15: {
      name: 'Ridge Before Bethlehem',
      family_talk: 'How does it feel knowing God always lights the path right in front of us?',
    },
    s16: {
      name: 'Lantern Road',
      family_talk: 'What makes a glowing lantern feel warm and welcoming at night?',
    },
    s17: {
      name: 'Hillside Steps',
      family_talk: 'Why do you think the wise men traveled so far just to say thank you to Jesus?',
    },
    s18: {
      name: 'Courtyard Hop',
      family_talk: 'What is one kind gift you can share with someone without needing money?',
    },
    s19: {
      name: 'Almost at the Stable',
      family_talk: 'What would you say to Baby Jesus if you visited Him in Bethlehem?',
    },
    s20: {
      name: 'The Star Stops Over Bethlehem',
      family_talk: 'What was your favorite part of following the star all the way to Jesus?',
    },
  },
};

function makeTranslator(options) {
  const rawT = typeof options?.t === 'function' ? options.t : null;
  const fallbackT = createTranslator(options?.messages || {}, {
    adventures: { follow_the_star: FALLBACK_EN },
  });
  return function t(key, params) {
    if (rawT) {
      const value = rawT(key, params);
      if (typeof value === 'string' && value !== '' && value !== key) {
        return value;
      }
    }
    return fallbackT(key, params);
  };
}

const STICKER_TITLES = {
  'star-oasis-traveler': 'Oasis Traveler',
  'star-canyon-seeker': 'Canyon Seeker',
  'star-hillside-guide': 'Hillside Guide',
  'star-bethlehem-joy': 'Star of Bethlehem',
};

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
  guide: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" fill="#FFF3D1"/><circle cx="12" cy="9" r="0.8" fill="#2B1D14"/><path d="M12 12v3"/></svg>`,
  pause: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1.2" fill="#FFF3D1"/><rect x="14" y="4" width="4" height="16" rx="1.2" fill="#FFF3D1"/></svg>`,
  play: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4" fill="#E09F3E"/></svg>`,
  quit: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  menu: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>`,
  lock: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#5A4638" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" fill="#E5D3B3"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
  sticker: `<svg width="13" height="13" viewBox="0 0 24 24" fill="#FFF3D1" stroke="#2B1D14" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5l2.8 5.7 6.3.9-4.5 4.4 1 6.3L12 16.8l-5.6 3 1-6.3-4.5-4.4 6.3-.9L12 2.5z"/></svg>`,
  arrowLeft: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>`,
  arrowRight: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>`,
  arrowUp: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 15l-6-6-6 6"/></svg>`,
  miniCamel: `<svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M5 17C5 13 8 11 10 13C11.5 10 15 10 16.5 13.5L19.5 12.5C21 10 22.5 9.5 23.5 11C24.5 12 24 14 22.5 14.5L20 15.5V22H18V18H11V22H9V17.5L6.5 19V22H5V17Z" fill="#C9975F" stroke="#2B1D14" stroke-width="1.6" stroke-linejoin="round"/><path d="M9.5 13H16V15.5H9.5Z" fill="#8C5368" stroke="#2B1D14" stroke-width="1.2"/></svg>`,
  starOfBethlehem: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 1.5L13.9 8.6L21 6.5L15.8 11.4L22.5 12L15.8 12.8L20 18.2L13.8 15.3L12 22.5L10.2 15.3L4 18.2L8.2 12.8L1.5 12L8.2 11.4L3 6.5L10.1 8.6Z" fill="#FFD166" stroke="#2B1D14" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
};

function giftSvg(type, collected = false, size = 22) {
  const stroke = collected ? '#2B1D14' : '#7D6A5A';
  if (type === 'gold') {
    const body = collected ? '#E09F3E' : '#DDD3C2';
    const lid = collected ? '#FFD166' : '#E9E0D1';
    const latch = collected ? '#FFF3D1' : '#C8BEB0';
    return `<svg width="${size}" height="${size}" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect x="4" y="11" width="20" height="12" rx="2.5" fill="${body}" stroke="${stroke}" stroke-width="2"/>
      <path d="M4 11Q14 4 24 11Z" fill="${lid}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
      <rect x="11.5" y="11" width="5" height="5" rx="1" fill="${latch}" stroke="${stroke}" stroke-width="1.6"/>
      ${collected ? '<circle cx="14" cy="4" r="1.8" fill="#FFF3D1"/>' : ''}
    </svg>`;
  }
  if (type === 'frankincense') {
    const jar = collected ? '#FFF3D1' : '#E3DACB';
    const band = collected ? '#E09F3E' : '#C4B8A8';
    const wisp = collected ? '#FFD166' : '#BFB3A2';
    return `<svg width="${size}" height="${size}" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path d="M12 7Q10 4 13 2.5M16 7.5Q18 4.5 16 3" stroke="${wisp}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M9.5 10H18.5L20 20Q14 24.5 8 20Z" fill="${jar}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
      <rect x="9" y="8" width="10" height="3.2" rx="1.4" fill="${band}" stroke="${stroke}" stroke-width="1.8"/>
      <path d="M9.2 15.5H18.8" stroke="${band}" stroke-width="2.2"/>
    </svg>`;
  }
  const bottle = collected ? '#9B5A6E' : '#D9CFC0';
  const ribbon = collected ? '#FFD166' : '#BDB1A0';
  return `<svg width="${size}" height="${size}" viewBox="0 0 28 28" fill="none" aria-hidden="true">
    <path d="M11.5 6H16.5L16 11L20 17.5Q20 23 14 23Q8 23 8 17.5L12 11Z" fill="${bottle}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
    <rect x="10.5" y="4.5" width="7" height="2.8" rx="1.2" fill="${ribbon}" stroke="${stroke}" stroke-width="1.6"/>
    <path d="M10.5 11.5H17.5" stroke="${ribbon}" stroke-width="2.2" stroke-linecap="round"/>
  </svg>`;
}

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
        class="fts-diff-pill"
        data-action="difficulty"
        data-difficulty-id="${escapeHtml(diff.id)}"
        aria-pressed="${pressed ? 'true' : 'false'}"
        title="${escapeHtml(diff.description)}"
      >
        <span>${escapeHtml(diff.name)}</span>
        <span class="fts-diff-age">${escapeHtml(diff.ageLabel || '')}</span>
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
        `<span class="fts-float-star" style="left:${star.left};top:${star.top};font-size:${star.size};animation-delay:${star.delay}" aria-hidden="true">★</span>`,
    )
    .join('');
}

function sceneryHeaderGradient(scenery) {
  const sky = Array.isArray(scenery?.sky) ? scenery.sky : ['#8C6B7A', '#E09F3E', '#F4D06F'];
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

export function mountFollowTheStarGame(container, options = {}) {
  const locale = normalizeLocale(options?.locale);
  const t = makeTranslator(options);
  const tk = (key, params) => t(`adventures.follow_the_star.${key}`, params);
  const backUrl = options.backUrl || '/play';
  const onNavigateBack =
    typeof options.onNavigateBack === 'function'
      ? options.onNavigateBack
      : () => {
          window.location.href = backUrl;
        };

  let settings = readSettings();
  let progress = readProgress();
  let currentDifficulty = getDifficultyById(settings.difficulty);
  let currentStage = getStageById(
    options.initialStage !== undefined ? options.initialStage : clamp(progress.unlockedUpTo || 1, 1, STAGES.length),
  );
  let screen = 'welcome';
  let prevScreenBeforeMap = 'welcome';
  let settingsPopoverOpen = false;
  let pauseModalOpen = false;
  let guideModalOpen = false;
  let quitModalOpen = false;
  let mobileMenuOpen = false;
  let pausedBeforeGuide = false;
  let pausedBeforeQuit = false;
  let touchUiVisible = detectTouchDevice();
  let toastTimer = null;
  let renderRafId = null;
  let destroyed = false;

  const totalStages = STAGES.length;
  const initialScenery = localizeScenery(getSceneryById(currentStage.sceneryId), t);
  const initialLocalizedStage = localizeStage(currentStage, t);

  const root = document.createElement('div');
  root.className = 'fts-root';
  root.setAttribute('data-screen', screen);
  root.setAttribute('data-stage', String(currentStage.id));
  root.setAttribute('data-difficulty', currentDifficulty.id);
  root.setAttribute('data-gifts', '0');
  root.setAttribute('data-sparkles', '0');
  root.setAttribute('data-muted', 'false');
  root.setAttribute('data-paused', 'false');
  root.setAttribute('data-touch-ui', touchUiVisible ? 'true' : 'false');

  root.innerHTML = `
    <header class="fts-hud" data-role="hud" role="toolbar" aria-label="${escapeHtml(tk('hud.toolbar_aria'))}">
      <div class="fts-hud-left">
        <span class="fts-stage-badge" data-role="hud-stage-badge">${escapeHtml(tk('hud.stage_badge', { stage: currentStage.id, scenery: initialScenery.shortName || initialScenery.name }))}</span>
        <div class="fts-gifts-row fts-desktop-only" data-role="hud-gifts" aria-label="${escapeHtml(tk('hud.gifts_aria'))}">
          <span class="fts-gift-pill" data-gift-slot="gold" title="${escapeHtml(tk('hud.gifts.gold_title'))}">
            <span data-gift-icon="gold">${giftSvg('gold', false, 20)}</span>
            <span class="fts-gift-label">${escapeHtml(tk('hud.gifts.gold'))}</span>
          </span>
          <span class="fts-gift-pill" data-gift-slot="frankincense" title="${escapeHtml(tk('hud.gifts.frankincense_title'))}">
            <span data-gift-icon="frankincense">${giftSvg('frankincense', false, 20)}</span>
            <span class="fts-gift-label">${escapeHtml(tk('hud.gifts.frankincense'))}</span>
          </span>
          <span class="fts-gift-pill" data-gift-slot="myrrh" title="${escapeHtml(tk('hud.gifts.myrrh_title'))}">
            <span data-gift-icon="myrrh">${giftSvg('myrrh', false, 20)}</span>
            <span class="fts-gift-label">${escapeHtml(tk('hud.gifts.myrrh'))}</span>
          </span>
        </div>
      </div>

      <div class="fts-hud-center">
        <div class="fts-journey" aria-label="${escapeHtml(tk('hud.journey_aria'))}">
          <div class="fts-journey-track">
            <div class="fts-journey-fill" data-role="journey-fill"></div>
            <span class="fts-journey-camel" data-role="journey-camel">${ICONS.miniCamel}</span>
          </div>
          <span class="fts-journey-star" aria-hidden="true">${ICONS.starOfBethlehem}</span>
        </div>
      </div>

      <div class="fts-hud-right">
        <div class="fts-star-counter" data-role="star-counter" aria-live="polite" aria-label="${escapeHtml(tk('hud.star_counter_aria'))}">
          ${starSvg(true, 16)}
          <span data-role="star-count">0</span>
        </div>
        <button type="button" class="fts-btn fts-btn-guide fts-desktop-only" data-action="open-guide" aria-label="${escapeHtml(tk('hud.guide_aria'))}" title="${escapeHtml(tk('hud.guide_title'))}">
          ${ICONS.guide}
          <span class="fts-guide-label">${escapeHtml(tk('common.guide'))}</span>
        </button>
        <button type="button" class="fts-btn fts-btn-icon fts-btn-pause fts-desktop-only" data-action="toggle-pause" aria-pressed="false" aria-label="${escapeHtml(tk('hud.pause_aria'))}" title="${escapeHtml(tk('hud.pause_title'))}">
          <span data-role="pause-icon">${ICONS.pause}</span>
        </button>
        <button type="button" class="fts-btn fts-btn-quit fts-desktop-only" data-action="open-quit" aria-label="${escapeHtml(tk('hud.quit_aria'))}" title="${escapeHtml(tk('hud.quit_title'))}">
          ${ICONS.quit}
          <span class="fts-quit-label">${escapeHtml(tk('common.quit'))}</span>
        </button>
        <button type="button" class="fts-btn fts-btn-icon fts-btn-toggle fts-btn-touch-toggle fts-desktop-only" data-action="touch-toggle" aria-pressed="${touchUiVisible ? 'true' : 'false'}" aria-label="${escapeHtml(tk('hud.touch_toggle_aria'))}" title="${escapeHtml(tk('hud.touch_toggle_title'))}">
          ${ICONS.gamepad}
        </button>
        <button type="button" class="fts-btn fts-btn-icon fts-desktop-only" data-action="mute-music" aria-pressed="false" aria-label="${escapeHtml(tk('hud.mute_music_aria'))}" title="${escapeHtml(tk('hud.music_title'))}">
          <span data-role="music-mute-icon">${ICONS.musicOn}</span>
        </button>
        <button type="button" class="fts-btn fts-btn-icon fts-desktop-only" data-action="mute-sfx" aria-pressed="false" aria-label="${escapeHtml(tk('hud.mute_sfx_aria'))}" title="${escapeHtml(tk('hud.sfx_title'))}">
          <span data-role="sfx-mute-icon">${ICONS.speakerOn}</span>
        </button>
        <button type="button" class="fts-btn fts-btn-menu fts-mobile-only" data-action="toggle-mobile-menu" aria-expanded="false" aria-label="${escapeHtml(tk('hud.menu_aria'))}" title="${escapeHtml(tk('hud.menu_title'))}">
          ${ICONS.menu}
          <span>${escapeHtml(tk('common.menu'))}</span>
        </button>
      </div>
    </header>

    <div class="fts-stage" data-role="stage">
      <canvas class="fts-canvas" data-role="canvas" aria-label="${escapeHtml(tk('hud.canvas_aria'))}"></canvas>

      <div class="fts-toast" data-role="toast" role="status" aria-live="polite"></div>

      <div class="fts-touch-controls" aria-label="${escapeHtml(tk('touch.controls_aria'))}">
        <div class="fts-dpad" data-role="dpad" role="group" aria-label="${escapeHtml(tk('touch.joystick_aria'))}">
          <div class="fts-dpad-cross" aria-hidden="true"></div>
          <span class="fts-dpad-arrow is-left" aria-hidden="true">◀</span>
          <span class="fts-dpad-arrow is-right" aria-hidden="true">▶</span>
          <div class="fts-dpad-knob" data-role="dpad-knob" aria-hidden="true"></div>
        </div>

        <button type="button" class="fts-touch-jump" data-touch-control="jump" aria-label="${escapeHtml(tk('touch.jump_aria'))}">
          ${ICONS.arrowUp}
          <span>${escapeHtml(tk('touch.jump_label'))}</span>
        </button>
      </div>

      <div class="fts-overlay fts-overlay-welcome" data-role="welcome-overlay">
        <div class="fts-card" role="dialog" aria-modal="true" aria-labelledby="fts-welcome-title">
          <div class="fts-card-eyebrow">
            ${ICONS.starOfBethlehem}
            <span data-role="welcome-eyebrow">${escapeHtml(tk('welcome.eyebrow', { stage: currentStage.id, total: totalStages, name: initialLocalizedStage.name }))}</span>
          </div>
          <h1 id="fts-welcome-title" class="fts-card-title">${escapeHtml(tk('meta.game_title'))}</h1>
          <p class="fts-card-subtitle">${escapeHtml(tk('welcome.subtitle', { stages: totalStages, sceneries: SCENERIES.length }))}</p>

          <div class="fts-controls-grid fts-welcome-controls">
            <div class="fts-control-badge">
              <span class="fts-control-key">${escapeHtml(tk(isTouchOrMobileViewport() ? 'welcome.controls.touch_walk_key' : 'welcome.controls.walk_key'))}</span>
              <span class="fts-control-desc">${escapeHtml(tk('welcome.controls.walk_desc'))}</span>
            </div>
            <div class="fts-control-badge">
              <span class="fts-control-key">${escapeHtml(tk(isTouchOrMobileViewport() ? 'welcome.controls.touch_jump_key' : 'welcome.controls.jump_key'))}</span>
              <span class="fts-control-desc">${escapeHtml(tk('welcome.controls.jump_desc'))}</span>
            </div>
            <div class="fts-control-badge">
              <span class="fts-control-key">${escapeHtml(tk('welcome.controls.guide_key'))}</span>
              <span class="fts-control-desc">${escapeHtml(tk('welcome.controls.guide_desc'))}</span>
            </div>
            <div class="fts-control-badge">
              <span class="fts-control-key">${escapeHtml(tk('welcome.controls.pause_key'))}</span>
              <span class="fts-control-desc">${escapeHtml(tk('welcome.controls.pause_desc'))}</span>
            </div>
          </div>

          <div class="fts-diff-group" role="group" aria-label="${escapeHtml(tk('welcome.difficulty_group_aria'))}">
            <span class="fts-diff-label">${escapeHtml(tk('welcome.travel_mode'))}</span>
            <div class="fts-diff-pills" data-role="welcome-diff-pills">
              ${buildDifficultyPillsHtml(currentDifficulty.id, t)}
            </div>
          </div>

          <div class="fts-welcome-actions">
            <button type="button" class="fts-btn fts-speaker-btn" data-action="hear-story" aria-label="${escapeHtml(tk('welcome.hear_story_aria'))}">
              ${ICONS.speakerOn}
              <span>${escapeHtml(tk('common.hear_story'))}</span>
            </button>
            <button type="button" class="fts-btn fts-btn-primary" data-action="start">
              ${escapeHtml(tk('welcome.start_journey'))}
            </button>
            <button type="button" class="fts-btn fts-btn-secondary" data-action="open-map">
              ${escapeHtml(tk('common.stage_map'))}
            </button>
            <button type="button" class="fts-btn fts-btn-guide-soft" data-action="open-guide">
              ${ICONS.guide}
              <span>${escapeHtml(tk('welcome.how_to_play_guide'))}</span>
            </button>
          </div>

          <div class="fts-welcome-back-row">
            <button type="button" class="fts-link-subtle" data-action="navigate-back">
              &larr; ${escapeHtml(tk('common.back_to_games'))}
            </button>
          </div>
        </div>
      </div>

      <div class="fts-mobile-menu-overlay" data-role="mobile-menu-overlay" hidden>
        <div class="fts-mobile-menu-drawer" role="dialog" aria-modal="true" aria-label="${escapeHtml(tk('mobile_menu.dialog_aria'))}">
          <button type="button" class="fts-btn fts-btn-primary fts-menu-item fts-menu-resume" data-action="close-mobile-menu">
            ${ICONS.play}
            <span>${escapeHtml(tk('common.resume'))}</span>
          </button>
          <button type="button" class="fts-btn fts-menu-item" data-action="open-map">
            ${ICONS.map}
            <span>${escapeHtml(tk('common.stage_map'))}</span>
          </button>
          <button type="button" class="fts-btn fts-menu-item" data-action="open-guide">
            ${ICONS.guide}
            <span>${escapeHtml(tk('mobile_menu.game_guide'))}</span>
          </button>
          <button type="button" class="fts-btn fts-menu-item fts-menu-toggle" data-action="touch-toggle" aria-pressed="${touchUiVisible ? 'true' : 'false'}">
            <span>${ICONS.gamepad} ${escapeHtml(tk('mobile_menu.touch_controls'))}</span>
            <span class="fts-menu-state" data-role="menu-touch-state">${escapeHtml(touchUiVisible ? tk('common.on') : tk('common.off'))}</span>
          </button>
          <button type="button" class="fts-btn fts-menu-item fts-menu-toggle" data-action="mute-music" aria-pressed="false">
            <span>${ICONS.musicOn} ${escapeHtml(tk('mobile_menu.music'))}</span>
            <span class="fts-menu-state" data-role="menu-music-state">${escapeHtml(tk('common.on'))}</span>
          </button>
          <button type="button" class="fts-btn fts-menu-item fts-menu-toggle" data-action="mute-sfx" aria-pressed="false">
            <span>${ICONS.speakerOn} ${escapeHtml(tk('mobile_menu.sound_effects'))}</span>
            <span class="fts-menu-state" data-role="menu-sfx-state">${escapeHtml(tk('common.on'))}</span>
          </button>
          <button type="button" class="fts-btn fts-menu-item fts-menu-quit" data-action="open-quit">
            ${ICONS.quit}
            <span>${escapeHtml(tk('common.quit_stage'))}</span>
          </button>
        </div>
      </div>
    </div>

    <section class="fts-map-screen" data-role="map-screen" aria-label="${escapeHtml(tk('map.section_aria'))}" hidden>
      <header class="fts-map-header">
        <div class="fts-map-header-left">
          <button type="button" class="fts-btn" data-action="navigate-back" aria-label="${escapeHtml(tk('common.back_to_games'))}">
            ${ICONS.back}
            <span>${escapeHtml(tk('common.back_to_games'))}</span>
          </button>
          <div class="fts-map-title-wrap">
            <h2 class="fts-map-title">${escapeHtml(tk('meta.game_title'))}</h2>
            <p class="fts-map-summary" data-role="map-summary">${escapeHtml(tk('map.summary', { completed: 0, total: totalStages, stars: 0, maxStars: totalStages * 3 }))}</p>
          </div>
        </div>

        <div class="fts-map-header-right">
          <div class="fts-diff-pills" data-role="map-diff-pills" role="group" aria-label="${escapeHtml(tk('map.difficulty_group_aria'))}">
            ${buildDifficultyPillsHtml(currentDifficulty.id, t)}
          </div>

          <button type="button" class="fts-btn fts-btn-guide" data-action="open-guide" aria-label="${escapeHtml(tk('map.guide_aria'))}">
            ${ICONS.guide}
            <span>${escapeHtml(tk('common.guide'))}</span>
          </button>

          <button type="button" class="fts-btn fts-btn-icon" data-action="mute-music" aria-pressed="false" aria-label="${escapeHtml(tk('hud.mute_music_aria'))}" title="${escapeHtml(tk('hud.music_title'))}">
            <span data-role="map-music-mute-icon">${ICONS.musicOn}</span>
          </button>
          <button type="button" class="fts-btn fts-btn-icon" data-action="mute-sfx" aria-pressed="false" aria-label="${escapeHtml(tk('hud.mute_sfx_aria'))}" title="${escapeHtml(tk('hud.sfx_title'))}">
            <span data-role="map-sfx-mute-icon">${ICONS.speakerOn}</span>
          </button>
        </div>
      </header>

      <div class="fts-map-scroll">
        <div class="fts-sceneries-grid" data-role="sceneries-grid"></div>
      </div>
    </section>

    <div class="fts-overlay fts-overlay-complete" data-role="complete-overlay" hidden>
      <div class="fts-stars-layer" aria-hidden="true">${buildFloatStarsHtml()}</div>
      <div class="fts-card" role="dialog" aria-modal="true" aria-labelledby="fts-complete-title">
        <div class="fts-card-eyebrow" data-role="complete-badge">${escapeHtml(tk('complete.badge_initial', { stage: currentStage.id }))}</div>
        <h2 id="fts-complete-title" class="fts-card-title">${escapeHtml(tk('complete.title'))}</h2>

        <div class="fts-complete-gifts" data-role="complete-gifts" aria-label="${escapeHtml(tk('complete.gifts_aria'))}"></div>
        <div class="fts-earned-stars" data-role="complete-stars" aria-label="${escapeHtml(tk('complete.stars_aria'))}"></div>

        <div class="fts-verse-box">
          <p class="fts-verse-text" data-role="complete-verse"></p>
          <p class="fts-verse-ref" data-role="complete-verse-ref"></p>
        </div>

        <div class="fts-family-box">
          <span class="fts-family-label">${escapeHtml(tk('complete.family_talk_label'))}</span>
          <p class="fts-family-text" data-role="complete-question"></p>
        </div>

        <div class="fts-sticker-badge" data-role="complete-sticker" hidden></div>

        <div class="fts-modal-actions">
          <button type="button" class="fts-btn fts-btn-primary" data-action="next-stage">${escapeHtml(tk('common.next_stage'))}</button>
          <button type="button" class="fts-btn fts-btn-secondary" data-action="replay">${escapeHtml(tk('common.replay'))}</button>
          <button type="button" class="fts-btn fts-btn-secondary" data-action="open-map">${escapeHtml(tk('common.stage_map'))}</button>
        </div>
      </div>
    </div>

    <div class="fts-overlay fts-overlay-pause" data-role="pause-overlay" hidden>
      <div class="fts-card fts-card-compact" role="dialog" aria-modal="true" aria-labelledby="fts-pause-title">
        <div class="fts-card-eyebrow">${escapeHtml(tk('pause.eyebrow'))}</div>
        <h2 id="fts-pause-title" class="fts-card-title">${escapeHtml(tk('pause.title'))}</h2>
        <p class="fts-card-subtitle">${escapeHtml(tk('pause.subtitle'))}</p>
        <div class="fts-modal-actions fts-modal-actions-stack">
          <button type="button" class="fts-btn fts-btn-primary" data-action="resume">${escapeHtml(tk('common.resume'))}</button>
          <button type="button" class="fts-btn fts-btn-secondary" data-action="open-guide">${escapeHtml(tk('pause.open_guide'))}</button>
          <button type="button" class="fts-btn fts-btn-secondary" data-action="replay">${escapeHtml(tk('common.restart_stage'))}</button>
          <button type="button" class="fts-btn fts-btn-secondary" data-action="open-map">${escapeHtml(tk('common.stage_map'))}</button>
        </div>
      </div>
    </div>

    <div class="fts-overlay fts-overlay-guide" data-role="guide-overlay" hidden>
      <div class="fts-card fts-card-guide" role="dialog" aria-modal="true" aria-labelledby="fts-guide-title">
        <div class="fts-card-eyebrow">${escapeHtml(tk('guide.eyebrow'))}</div>
        <h2 id="fts-guide-title" class="fts-card-title">${escapeHtml(tk('guide.title'))}</h2>

        <div class="fts-guide-section">
          <h3 class="fts-guide-heading">${escapeHtml(tk('guide.objective_heading'))}</h3>
          <p class="fts-guide-text">
            ${escapeHtml(tk('guide.objective_body'))}
          </p>
        </div>

        <div class="fts-guide-section">
          <h3 class="fts-guide-heading">${escapeHtml(tk('guide.controls_heading'))}</h3>
          <div class="fts-guide-table" role="table" aria-label="${escapeHtml(tk('guide.table_aria'))}">
            <div class="fts-guide-row" role="row">
              <span class="fts-guide-key-cell" role="cell"><span class="fts-control-key">${escapeHtml(tk('guide.row_walk_key_a'))}</span> ${escapeHtml(tk('guide.row_walk_or'))} <span class="fts-control-key">${escapeHtml(tk('guide.row_walk_key_b'))}</span></span>
              <span class="fts-guide-desc-cell" role="cell">${escapeHtml(tk('guide.row_walk_desc'))}</span>
            </div>
            <div class="fts-guide-row" role="row">
              <span class="fts-guide-key-cell" role="cell"><span class="fts-control-key">${escapeHtml(tk('guide.row_jump_key_a'))}</span> / <span class="fts-control-key">${escapeHtml(tk('guide.row_jump_key_b'))}</span> / <span class="fts-control-key">${escapeHtml(tk('guide.row_jump_key_c'))}</span></span>
              <span class="fts-guide-desc-cell" role="cell">${escapeHtml(tk('guide.row_jump_desc'))}</span>
            </div>
            <div class="fts-guide-row" role="row">
              <span class="fts-guide-key-cell" role="cell"><span class="fts-control-key">${escapeHtml(tk('guide.row_pause_key_a'))}</span> ${escapeHtml(tk('guide.row_walk_or'))} <span class="fts-control-key">${escapeHtml(tk('guide.row_pause_key_b'))}</span></span>
              <span class="fts-guide-desc-cell" role="cell">${escapeHtml(tk('guide.row_pause_desc'))}</span>
            </div>
            <div class="fts-guide-row" role="row">
              <span class="fts-guide-key-cell" role="cell"><span class="fts-control-key">${escapeHtml(tk('guide.row_guide_key_a'))}</span> ${escapeHtml(tk('guide.row_walk_or'))} <span class="fts-control-key">${escapeHtml(tk('guide.row_guide_key_b'))}</span></span>
              <span class="fts-guide-desc-cell" role="cell">${escapeHtml(tk('guide.row_guide_desc'))}</span>
            </div>
            <div class="fts-guide-row" role="row">
              <span class="fts-guide-key-cell" role="cell"><span class="fts-control-key">${escapeHtml(tk('guide.row_quit_key'))}</span></span>
              <span class="fts-guide-desc-cell" role="cell">${escapeHtml(tk('guide.row_quit_desc'))}</span>
            </div>
          </div>
          <p class="fts-guide-touch-note">
            <strong>${escapeHtml(tk('guide.touch_note_label'))}</strong> ${escapeHtml(tk('guide.touch_note_body'))}
          </p>
        </div>

        <div class="fts-modal-actions">
          <button type="button" class="fts-btn fts-speaker-btn" data-action="read-guide">
            ${ICONS.speakerOn}
            <span>${escapeHtml(tk('common.read_aloud'))}</span>
          </button>
          <button type="button" class="fts-btn fts-btn-primary" data-action="close-guide">
            ${escapeHtml(tk('guide.got_it'))}
          </button>
        </div>
      </div>
    </div>

    <div class="fts-overlay fts-overlay-quit" data-role="quit-overlay" hidden>
      <div class="fts-card fts-card-compact" role="dialog" aria-modal="true" aria-labelledby="fts-quit-title">
        <div class="fts-card-eyebrow">${escapeHtml(tk('quit.eyebrow'))}</div>
        <h2 id="fts-quit-title" class="fts-card-title">${escapeHtml(tk('quit.title'))}</h2>
        <p class="fts-card-subtitle">${escapeHtml(tk('quit.subtitle'))}</p>
        <div class="fts-modal-actions fts-modal-actions-stack">
          <button type="button" class="fts-btn fts-btn-primary" data-action="quit-keep-playing">${escapeHtml(tk('common.keep_playing'))}</button>
          <button type="button" class="fts-btn fts-btn-secondary" data-action="quit-to-map">${escapeHtml(tk('common.back_to_stage_map'))}</button>
          <button type="button" class="fts-btn fts-btn-secondary" data-action="navigate-back">${escapeHtml(tk('common.back_to_play_hub'))}</button>
        </div>
      </div>
    </div>
  `;

  container.innerHTML = '';
  container.appendChild(root);

  const hudEl = root.querySelector('[data-role="hud"]');
  const hudStageBadgeEl = root.querySelector('[data-role="hud-stage-badge"]');
  const starCounterEl = root.querySelector('[data-role="star-counter"]');
  const starCountEl = root.querySelector('[data-role="star-count"]');
  const journeyFillEl = root.querySelector('[data-role="journey-fill"]');
  const journeyCamelEl = root.querySelector('[data-role="journey-camel"]');
  const pauseBtn = root.querySelector('[data-action="toggle-pause"]');
  const pauseIconEl = root.querySelector('[data-role="pause-icon"]');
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
  const completeBadgeEl = root.querySelector('[data-role="complete-badge"]');
  const completeTitleEl = root.querySelector('#fts-complete-title');
  const completeGiftsEl = root.querySelector('[data-role="complete-gifts"]');
  const completeStarsEl = root.querySelector('[data-role="complete-stars"]');
  const completeVerseEl = root.querySelector('[data-role="complete-verse"]');
  const completeVerseRefEl = root.querySelector('[data-role="complete-verse-ref"]');
  const completeQuestionEl = root.querySelector('[data-role="complete-question"]');
  const completeStickerEl = root.querySelector('[data-role="complete-sticker"]');
  const nextStageBtn = root.querySelector('[data-action="next-stage"]');
  const pauseOverlay = root.querySelector('[data-role="pause-overlay"]');
  const guideOverlay = root.querySelector('[data-role="guide-overlay"]');
  const quitOverlay = root.querySelector('[data-role="quit-overlay"]');
  const mobileMenuOverlay = root.querySelector('[data-role="mobile-menu-overlay"]');
  const mobileMenuBtn = root.querySelector('[data-action="toggle-mobile-menu"]');
  const menuTouchStateEl = root.querySelector('[data-role="menu-touch-state"]');
  const menuMusicStateEl = root.querySelector('[data-role="menu-music-state"]');
  const menuSfxStateEl = root.querySelector('[data-role="menu-sfx-state"]');
  const mapScreenEl = root.querySelector('[data-role="map-screen"]');
  const mapSummaryEl = root.querySelector('[data-role="map-summary"]');
  const mapDiffPillsEl = root.querySelector('[data-role="map-diff-pills"]');
  const sceneriesGridEl = root.querySelector('[data-role="sceneries-grid"]');
  const dpadEl = root.querySelector('[data-role="dpad"]');
  const dpadKnobEl = root.querySelector('[data-role="dpad-knob"]');
  const touchControlButtons = Array.from(root.querySelectorAll('[data-touch-control]'));

  const giftSlots = {
    gold: root.querySelector('[data-gift-slot="gold"]'),
    frankincense: root.querySelector('[data-gift-slot="frankincense"]'),
    myrrh: root.querySelector('[data-gift-slot="myrrh"]'),
  };
  const giftIcons = {
    gold: root.querySelector('[data-gift-icon="gold"]'),
    frankincense: root.querySelector('[data-gift-icon="frankincense"]'),
    myrrh: root.querySelector('[data-gift-icon="myrrh"]'),
  };
  let lastGiftState = { gold: false, frankincense: false, myrrh: false };

  const audio = createStarAudio({ locale, t });
  const renderer = createStarRenderer(canvasEl, { t });
  let engine = null;

  // Multi-touch safe circular slide joystick (continuous analog horizontal drag) + Jump button
  let activeDpadPointerId = null;
  let joystickMoveX = 0;
  const activeTouchPointers = new Map();

  function syncTouchInput() {
    if (!engine) {
      return;
    }
    let jump = false;
    for (const control of activeTouchPointers.values()) {
      if (control === 'jump') {
        jump = true;
      }
    }
    engine.setTouchInput({ moveX: joystickMoveX, left: false, right: false, jump });
    for (const btn of touchControlButtons) {
      const control = btn.dataset.touchControl;
      btn.classList.toggle('is-pressed', control === 'jump' && jump);
    }
  }

  function updateDpadFromPointer(clientX, clientY) {
    if (!dpadEl || !dpadKnobEl) {
      return;
    }
    const rect = dpadEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxRadius = rect.width * 0.34;
    const rawX = clientX - cx;
    const rawY = (clientY - cy) * 0.35; // gently dampen vertical drift
    const dist = Math.hypot(rawX, rawY);
    const clampedDist = Math.min(dist, maxRadius);
    const angle = Math.atan2(rawY, rawX);
    const knobX = dist > 0.001 ? Math.cos(angle) * clampedDist : 0;
    const knobY = dist > 0.001 ? Math.sin(angle) * clampedDist : 0;

    dpadKnobEl.style.transform = `translate(${knobX}px, ${knobY}px)`;

    const normX = maxRadius > 0 ? clamp(knobX / maxRadius, -1, 1) : 0;
    const absX = Math.abs(normX);
    const deadZone = 0.18;
    if (absX <= deadZone) {
      joystickMoveX = 0;
    } else {
      // Smooth proportional speed scaling with gentle quadratic easing.
      const scaled = clamp((absX - deadZone) / (1 - deadZone), 0, 1);
      const eased = scaled * (0.45 + 0.55 * scaled);
      joystickMoveX = Math.sign(normX) * eased;
    }
    syncTouchInput();
  }

  function resetDpad() {
    activeDpadPointerId = null;
    joystickMoveX = 0;
    if (dpadEl) {
      dpadEl.classList.remove('is-active');
    }
    if (dpadKnobEl) {
      dpadKnobEl.style.transform = 'translate(0px, 0px)';
    }
    syncTouchInput();
  }

  function clearTouchInputs() {
    activeTouchPointers.clear();
    resetDpad();
  }

  function syncPauseUi() {
    const isPaused = pauseModalOpen || guideModalOpen || quitModalOpen || mobileMenuOpen;
    root.setAttribute('data-paused', isPaused ? 'true' : 'false');
    if (pauseIconEl) {
      pauseIconEl.innerHTML = isPaused ? ICONS.play : ICONS.pause;
    }
    if (pauseBtn) {
      pauseBtn.setAttribute('aria-pressed', isPaused ? 'true' : 'false');
      pauseBtn.setAttribute('aria-label', isPaused ? tk('hud.resume_aria') : tk('hud.pause_aria'));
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
    audio.pauseBackgroundMusic?.();
    mobileMenuOpen = true;
    mobileMenuOverlay.hidden = false;
    clearTouchInputs();
    if (engine) {
      engine.setPaused(true);
    }
    syncPauseUi();
  }

  function closeMobileMenu({ resume = true } = {}) {
    if (!mobileMenuOpen) {
      return;
    }
    mobileMenuOpen = false;
    mobileMenuOverlay.hidden = true;
    if (resume && engine && screen === 'playing' && !pauseModalOpen && !guideModalOpen && !quitModalOpen) {
      engine.setPaused(false);
      audio.resumeBackgroundMusic?.();
    }
    syncPauseUi();
  }

  function openPauseModal() {
    if (screen !== 'playing' || guideModalOpen || quitModalOpen) {
      return;
    }
    audio.stopNarration?.();
    audio.pauseBackgroundMusic?.();
    pauseModalOpen = true;
    pauseOverlay.hidden = false;
    clearTouchInputs();
    if (engine) {
      engine.setPaused(true);
    }
    syncPauseUi();
  }

  function closePauseModal() {
    if (!pauseModalOpen) {
      return;
    }
    pauseModalOpen = false;
    pauseOverlay.hidden = true;
    if (engine && screen === 'playing' && !guideModalOpen && !quitModalOpen) {
      engine.setPaused(false);
      audio.resumeBackgroundMusic?.();
    }
    syncPauseUi();
  }

  function openGuideModal() {
    if (guideModalOpen || quitModalOpen) {
      return;
    }
    closeMobileMenu({ resume: false });
    audio.stopNarration?.();
    audio.pauseBackgroundMusic?.();
    pausedBeforeGuide = pauseModalOpen;
    if (pauseModalOpen) {
      pauseOverlay.hidden = true;
    }
    guideModalOpen = true;
    guideOverlay.hidden = false;
    clearTouchInputs();
    if (engine) {
      engine.setPaused(true);
    }
    syncPauseUi();
  }

  function closeGuideModal() {
    if (!guideModalOpen) {
      return;
    }
    audio.stopNarration?.();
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
      audio.resumeBackgroundMusic?.();
    }
    syncPauseUi();
  }

  function openQuitModal() {
    if (quitModalOpen) {
      return;
    }
    closeMobileMenu({ resume: false });
    if (screen !== 'playing' && screen !== 'complete') {
      audio.stopBackgroundMusic?.();
      onNavigateBack();
      return;
    }
    audio.stopNarration?.();
    audio.pauseBackgroundMusic?.();
    pausedBeforeQuit = pauseModalOpen;
    if (pauseModalOpen) {
      pauseOverlay.hidden = true;
    }
    if (guideModalOpen) {
      guideModalOpen = false;
      guideOverlay.hidden = true;
    }
    quitModalOpen = true;
    quitOverlay.hidden = false;
    clearTouchInputs();
    if (engine) {
      engine.setPaused(true);
    }
    syncPauseUi();
  }

  function closeQuitModal() {
    if (!quitModalOpen) {
      return;
    }
    quitModalOpen = false;
    quitOverlay.hidden = true;
    if (pausedBeforeQuit && screen === 'playing') {
      pauseModalOpen = true;
      pauseOverlay.hidden = false;
    } else if (screen === 'playing') {
      pauseModalOpen = false;
      if (engine) {
        engine.setPaused(false);
      }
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
      menuMusicStateEl.textContent = musicMuted ? tk('common.off') : tk('common.on');
    }
    if (menuSfxStateEl) {
      menuSfxStateEl.textContent = sfxMuted ? tk('common.off') : tk('common.on');
    }
    root.querySelectorAll('[data-action="mute-music"]').forEach((btn) => {
      btn.setAttribute('aria-pressed', musicMuted ? 'true' : 'false');
      btn.setAttribute('aria-label', musicMuted ? tk('hud.unmute_music_aria') : tk('hud.mute_music_aria'));
    });
    root.querySelectorAll('[data-action="mute-sfx"]').forEach((btn) => {
      btn.setAttribute('aria-pressed', sfxMuted ? 'true' : 'false');
      btn.setAttribute('aria-label', sfxMuted ? tk('hud.unmute_sfx_aria') : tk('hud.mute_sfx_aria'));
    });
  }

  function syncDifficultyUi() {
    root.setAttribute('data-difficulty', currentDifficulty.id);
    const pillsHtml = buildDifficultyPillsHtml(currentDifficulty.id, t);
    welcomeDiffPillsEl.innerHTML = pillsHtml;
    mapDiffPillsEl.innerHTML = pillsHtml;
  }

  function syncStageHeader() {
    const scenery = localizeScenery(getSceneryById(currentStage.sceneryId), t);
    const localizedStage = localizeStage(currentStage, t);
    root.setAttribute('data-stage', String(currentStage.id));
    hudStageBadgeEl.textContent = tk('hud.stage_badge', {
      stage: currentStage.id,
      scenery: scenery.shortName || scenery.name,
    });
    welcomeEyebrowEl.textContent = tk('welcome.eyebrow', {
      stage: currentStage.id,
      total: totalStages,
      name: localizedStage.name,
    });
  }

  function syncGiftIcons(giftsFound, force = false) {
    const state = {
      gold: Boolean(giftsFound?.gold),
      frankincense: Boolean(giftsFound?.frankincense),
      myrrh: Boolean(giftsFound?.myrrh),
    };
    const collectedCount = Number(state.gold) + Number(state.frankincense) + Number(state.myrrh);
    root.setAttribute('data-gifts', String(collectedCount));
    for (const key of ['gold', 'frankincense', 'myrrh']) {
      if (force || lastGiftState[key] !== state[key]) {
        lastGiftState[key] = state[key];
        giftSlots[key]?.classList.toggle('is-collected', state[key]);
        if (giftIcons[key]) {
          giftIcons[key].innerHTML = giftSvg(key, state[key], 20);
        }
      }
    }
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
    mapSummaryEl.textContent = tk('map.summary', {
      completed: completedCount,
      total: totalStages,
      stars: totalStarsEarned,
      maxStars: totalStages * 3,
    });

    const recommendedId = findRecommendedStageId();

    const html = SCENERIES.map((rawScenery) => {
      const scenery = localizeScenery(rawScenery, t);
      const sceneryStages = STAGES.filter((s) => s.sceneryId === scenery.id);
      const isDark = Boolean(scenery.isDark || scenery.id >= 2);
      const stagesHtml = sceneryStages
        .map((rawStage) => {
          const stage = localizeStage(rawStage, t);
          const unlocked = isStageUnlocked(stage.id);
          const earned = Number(progress.stars[String(stage.id)] || 0);
          const isRecommended = unlocked && stage.id === recommendedId;
          const classes = ['fts-stage-tile'];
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
            ? `<span class="fts-stage-stars" aria-label="${escapeHtml(tk('map.stars_aria', { earned }))}">${starSvg(earned >= 1, 13)}${starSvg(earned >= 2, 13)}${starSvg(earned >= 3, 13)}</span>`
            : `<span class="fts-stage-lock" aria-hidden="true">${ICONS.lock}</span>`;

          const localizedSticker = stage.localizedStickerTitle || stage.stickerReward?.title || '';
          const stickerDotHtml = stage.stickerReward
            ? `<span class="fts-stage-sticker-dot" title="${escapeHtml(tk('map.sticker_title', { title: localizedSticker }))}">${ICONS.sticker}</span>`
            : '';

          const ariaLabel = unlocked
            ? tk('map.stage_aria', { stage: stage.id, name: stage.name, earned })
            : tk('map.stage_aria_locked', { stage: stage.id, name: stage.name });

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
              <span class="fts-stage-num">${stage.id}</span>
              <span class="fts-stage-name">${escapeHtml(stage.name)}</span>
              ${starsRowHtml}
            </button>
          `;
        })
        .join('');

      return `
        <article class="fts-scenery-card">
          <div class="fts-scenery-header ${isDark ? 'is-dark' : ''}" style="background:${sceneryHeaderGradient(scenery)}">
            <div>
              <span class="fts-scenery-eyebrow">${escapeHtml(tk('map.scenery_eyebrow', { id: scenery.id }))}</span>
              <h3 class="fts-scenery-name">${escapeHtml(scenery.name)}</h3>
            </div>
            <span class="fts-scenery-ref">${escapeHtml(scenery.verse?.reference || '')}</span>
          </div>
          <div class="fts-stages-row">${stagesHtml}</div>
        </article>
      `;
    }).join('');

    sceneriesGridEl.innerHTML = html;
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
    const sparkles = Math.max(0, Math.floor(Number(snapshot.sparklesCollected) || 0));
    root.setAttribute('data-sparkles', String(sparkles));
    if (starCountEl) {
      starCountEl.textContent = String(sparkles);
    }
    if (starCounterEl) {
      starCounterEl.classList.toggle('is-losing', Number(snapshot.player?.starLossTimer || 0) > 0);
    }
    journeyFillEl.style.width = `${pct.toFixed(1)}%`;
    journeyCamelEl.style.left = `${pct.toFixed(1)}%`;
    syncGiftIcons(snapshot.giftsFound);
  }

  function handleStageComplete(payload) {
    const completedStage = payload?.stage || currentStage;
    const giftsFound = payload?.giftsFound || { gold: false, frankincense: false, myrrh: false };
    const giftsCollected = Math.max(0, Math.floor(Number(payload?.giftsCollected) || 0));
    const earnedStars = clamp(Math.floor(Number(payload?.earnedStars) || Math.max(1, giftsCollected)), 1, 3);
    const scenery = localizeScenery(getSceneryById(completedStage.sceneryId), t);
    const localizedStage = localizeStage(completedStage, t);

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
      recordStickerUnlocked(completedStage.stickerReward, completedStage.id);
    }

    completeBadgeEl.textContent = completedStage.isGrandFinale
      ? tk('complete.badge_finale', { total: totalStages })
      : tk('complete.badge', { scenery: completedStage.sceneryId, stage: completedStage.id });
    completeTitleEl.textContent = completedStage.isGrandFinale
      ? tk('complete.title_finale')
      : tk('complete.title');

    completeGiftsEl.innerHTML = [
      { key: 'gold', label: tk('hud.gifts.gold') },
      { key: 'frankincense', label: tk('hud.gifts.frankincense_full') },
      { key: 'myrrh', label: tk('hud.gifts.myrrh') },
    ]
      .map(({ key, label }) => {
        const found = Boolean(giftsFound[key]);
        return `<span class="fts-complete-gift ${found ? 'is-collected' : ''}">${giftSvg(key, found, 26)}<span>${escapeHtml(label)}</span></span>`;
      })
      .join('');

    completeStarsEl.innerHTML = [1, 2, 3]
      .map(
        (idx) =>
          `<span class="fts-earned-star ${idx <= earnedStars ? 'is-lit' : ''}" style="animation-delay:${(idx - 1) * 140}ms">${starSvg(idx <= earnedStars, 44)}</span>`,
      )
      .join('');
    completeStarsEl.setAttribute(
      'aria-label',
      tk('complete.stars_summary_aria', { earned: earnedStars, gifts: giftsCollected }),
    );

    const verse = scenery?.verse || localizedStage?.verse || {
      text: tk('complete.fallback_verse_text'),
      reference: tk('complete.fallback_verse_ref'),
    };
    completeVerseEl.innerHTML = `&ldquo;${escapeHtml(verse.text)}&rdquo;`;
    completeVerseRefEl.textContent = verse.reference || tk('complete.fallback_verse_ref');

    completeQuestionEl.textContent =
      localizedStage?.familyTalkQuestion || tk('complete.fallback_question');

    if (completedStage.stickerReward) {
      const displayStickerTitle =
        localizedStage?.localizedStickerTitle ||
        tk(`stickers.${completedStage.stickerReward.id}`) ||
        completedStage.stickerReward.title;
      completeStickerEl.hidden = false;
      completeStickerEl.innerHTML = `${ICONS.sticker}<span>${escapeHtml(tk('complete.sticker_unlocked', { title: displayStickerTitle }))}</span>`;
    } else {
      completeStickerEl.hidden = true;
      completeStickerEl.innerHTML = '';
    }

    const hasNext = completedStage.id < totalStages;
    nextStageBtn.hidden = !hasNext;

    clearTouchInputs();
    syncGiftIcons(giftsFound, true);
    setScreen('complete');
    if (engine) {
      engine.setPaused(true);
    }
    syncStageHeader();
  }

  engine = createStarEngine({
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
    currentStage = getStageById(stageId);
    audio.unlock();
    audio.stopNarration?.();
    audio.startBackgroundMusic?.(currentStage.sceneryId);
    if (engine) {
      engine.loadStage(currentStage, currentDifficulty);
      engine.setTouchInput({ left: false, right: false, jump: false });
      engine.setPaused(false);
    }
    guideModalOpen = false;
    pauseModalOpen = false;
    quitModalOpen = false;
    mobileMenuOpen = false;
    guideOverlay.hidden = true;
    pauseOverlay.hidden = true;
    quitOverlay.hidden = true;
    mobileMenuOverlay.hidden = true;
    syncGiftIcons({ gold: false, frankincense: false, myrrh: false }, true);
    syncStageHeader();
    setScreen('playing');
    updateStageSize();
    if (engine) {
      syncHudFromSnapshot(engine.getSnapshot());
    }
    const localizedStage = localizeStage(currentStage, t);
    showToast(tk('map.stage_toast', { stage: currentStage.id, name: localizedStage.name }));
  }

  function openMap() {
    if (screen !== 'map') {
      prevScreenBeforeMap = screen;
    }
    audio.stopNarration?.();
    audio.pauseBackgroundMusic?.();
    clearTouchInputs();
    if (engine) {
      engine.setPaused(true);
    }
    pauseModalOpen = false;
    guideModalOpen = false;
    quitModalOpen = false;
    mobileMenuOpen = false;
    pauseOverlay.hidden = true;
    guideOverlay.hidden = true;
    quitOverlay.hidden = true;
    mobileMenuOverlay.hidden = true;
    renderMap();
    setScreen('map');
  }

  function setDifficulty(diffId) {
    if (!DIFFICULTIES[diffId]) {
      return;
    }
    currentDifficulty = getDifficultyById(diffId);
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

    if (action === 'navigate-back') {
      audio.unlock();
      audio.stopNarration?.();
      audio.stopBackgroundMusic?.();
      onNavigateBack();
      return;
    }

    if (action === 'open-quit') {
      audio.unlock();
      openQuitModal();
      return;
    }

    if (action === 'quit-keep-playing') {
      audio.unlock();
      closeQuitModal();
      return;
    }

    if (action === 'quit-to-map') {
      audio.unlock();
      openMap();
      return;
    }

    if (action === 'start' || action === 'replay') {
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
      setDifficulty(btn.dataset.difficultyId);
      return;
    }

    if (action === 'hear-story') {
      audio.unlock();
      audio.playStoryNarration?.(tk('audio.intro_narration'));
      return;
    }

    if (action === 'read-guide') {
      audio.unlock();
      audio.playGuideNarration?.(tk('guide.narration'));
      return;
    }

    if (action === 'toggle-pause') {
      audio.unlock();
      if (quitModalOpen) {
        closeQuitModal();
      } else if (guideModalOpen) {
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
        menuTouchStateEl.textContent = touchUiVisible ? tk('common.on') : tk('common.off');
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

    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }

    if (event.code === 'KeyG' || event.code === 'KeyH' || event.key === '?') {
      event.preventDefault();
      if (guideModalOpen) {
        closeGuideModal();
      } else if (!quitModalOpen) {
        openGuideModal();
      }
      return;
    }

    if (event.code === 'KeyP') {
      if (screen === 'playing' && !guideModalOpen && !quitModalOpen) {
        event.preventDefault();
        if (pauseModalOpen) {
          closePauseModal();
        } else {
          openPauseModal();
        }
      }
      return;
    }

    if (event.code === 'KeyQ') {
      if (quitModalOpen) {
        event.preventDefault();
        closeQuitModal();
      } else if (screen === 'playing') {
        event.preventDefault();
        openQuitModal();
      }
      return;
    }

    if (event.key === 'Escape') {
      if (mobileMenuOpen) {
        event.preventDefault();
        closeMobileMenu({ resume: true });
      } else if (quitModalOpen) {
        event.preventDefault();
        closeQuitModal();
      } else if (guideModalOpen) {
        event.preventDefault();
        closeGuideModal();
      } else if (pauseModalOpen) {
        event.preventDefault();
        closePauseModal();
      } else if (screen === 'map' && prevScreenBeforeMap === 'welcome') {
        event.preventDefault();
        setScreen('welcome');
      } else if (screen === 'playing') {
        event.preventDefault();
        openPauseModal();
      }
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

  function onTouchPointerDown(event) {
    const btn = event.currentTarget;
    const control = btn.dataset.touchControl;
    if (!control) {
      return;
    }
    audio.unlock();
    activeTouchPointers.set(event.pointerId, control);
    try {
      btn.setPointerCapture(event.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable.
    }
    syncTouchInput();
    event.preventDefault();
    event.stopPropagation();
  }

  function onTouchPointerUp(event) {
    if (!activeTouchPointers.has(event.pointerId)) {
      return;
    }
    activeTouchPointers.delete(event.pointerId);
    event.stopPropagation();
    syncTouchInput();
  }

  function onWindowBlur() {
    clearTouchInputs();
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

  for (const btn of touchControlButtons) {
    btn.addEventListener('pointerdown', onTouchPointerDown);
    btn.addEventListener('pointerup', onTouchPointerUp);
    btn.addEventListener('pointercancel', onTouchPointerUp);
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
  syncGiftIcons({ gold: false, frankincense: false, myrrh: false }, true);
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

      for (const btn of touchControlButtons) {
        btn.removeEventListener('pointerdown', onTouchPointerDown);
        btn.removeEventListener('pointerup', onTouchPointerUp);
        btn.removeEventListener('pointercancel', onTouchPointerUp);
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
