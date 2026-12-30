import { CHAPTERS, LEVELS, getLevelById } from './levels.js';
import { createAudioEngine } from './audio.js';
import { createGameEngine } from './engine.js';
import { createRenderer } from './renderer.js';
import { createMinimapRenderer } from './minimap.js';

const STICKER_BOOK_KEY = 'lotw_sticker_book';
const PROGRESS_KEY = 'lotw_good_shepherd_progress';
const WELCOME_NARRATION =
  'Help the Good Shepherd find all the lost sheep and bring them safely home!';

const ICONS = {
  back: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>`,
  chevronLeft: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>`,
  chevronRight: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>`,
  sheep: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="9.2" cy="11.2" r="4.6" fill="#FAF5EA" stroke="#2B1D14" stroke-width="1.8"/>
    <circle cx="14.2" cy="9.4" r="4.2" fill="#FAF5EA" stroke="#2B1D14" stroke-width="1.8"/>
    <circle cx="15.2" cy="13.8" r="4" fill="#FAF5EA" stroke="#2B1D14" stroke-width="1.8"/>
    <circle cx="9.6" cy="14" r="3.9" fill="#FAF5EA" stroke="#2B1D14" stroke-width="1.8"/>
    <circle cx="12.2" cy="12" r="4" fill="#FAF5EA"/>
    <ellipse cx="6.2" cy="12.4" rx="2.7" ry="3.1" fill="#4A3525" stroke="#2B1D14" stroke-width="1.6"/>
    <circle cx="5.4" cy="11.8" r="0.65" fill="#FAF5EA"/>
  </svg>`,
  flute: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M4 17L18 3l3 3L7 20z" fill="#E09F3E"/>
    <circle cx="11" cy="13" r="0.9" fill="#2B1D14"/>
    <circle cx="14" cy="10" r="0.9" fill="#2B1D14"/>
    <circle cx="17" cy="7" r="0.9" fill="#2B1D14"/>
  </svg>`,
  map: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" fill="#FFF3D1"/>
    <line x1="9" y1="3" x2="9" y2="18"/>
    <line x1="15" y1="6" x2="15" y2="21"/>
  </svg>`,
  speakerOn: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M11 5L6 9H3v6h3l5 4V5z" fill="#FFF3D1"/>
    <path d="M15.5 8.5a5 5 0 0 1 0 7"/>
    <path d="M19 5a9.5 9.5 0 0 1 0 14"/>
  </svg>`,
  speakerOff: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M11 5L6 9H3v6h3l5 4V5z" fill="#ECE3D2"/>
    <path d="M16 9l6 6"/>
    <path d="M22 9l-6 6"/>
  </svg>`,
  musicOn: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M9 18V6l11-2v12"/>
    <circle cx="6.5" cy="18" r="2.6" fill="#FFF3D1"/>
    <circle cx="17.5" cy="16" r="2.6" fill="#FFF3D1"/>
  </svg>`,
  musicOff: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M9 18V6l11-2v12" opacity="0.45"/>
    <circle cx="6.5" cy="18" r="2.6" fill="#ECE3D2" opacity="0.55"/>
    <circle cx="17.5" cy="16" r="2.6" fill="#ECE3D2" opacity="0.55"/>
    <line x1="3" y1="3" x2="21" y2="21" stroke="#A63A32" stroke-width="2.4"/>
  </svg>`,
  menu: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>`,
  gamepad: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="2.5" y="6.5" width="19" height="11" rx="5" fill="#FFF3D1"/>
    <path d="M8 10v4M6 12h4"/>
    <circle cx="15.5" cy="11" r="0.9" fill="#2B1D14"/>
    <circle cx="17.5" cy="13" r="0.9" fill="#2B1D14"/>
  </svg>`,
  note: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M9 18V6l11-2v12"/>
    <circle cx="6.5" cy="18" r="2.5" fill="#FFF3D1"/>
    <circle cx="17.5" cy="16" r="2.5" fill="#FFF3D1"/>
  </svg>`,
  star: `<svg width="20" height="20" viewBox="0 0 24 24" fill="#E09F3E" stroke="#2B1D14" stroke-width="2" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.5z"/>
  </svg>`,
  close: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>`,
  lock: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#5A4638" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" fill="#E5D3B3"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
  guide: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" fill="#FFF3D1"/><circle cx="12" cy="9" r="0.8" fill="#2B1D14"/><path d="M12 12v3"/></svg>`,
  pause: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1.2" fill="#FFF3D1"/><rect x="14" y="4" width="4" height="16" rx="1.2" fill="#FFF3D1"/></svg>`,
  play: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4" fill="#E09F3E"/></svg>`,
  quit: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2B1D14" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
};

function detectTouchDevice() {
  if (typeof window === 'undefined') {
    return false;
  }
  const coarse = Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  const touchEvents = 'ontouchstart' in window;
  return coarse || touchEvents;
}

function readProgress() {
  const fallback = {
    completedLevels: [],
    sequentialUnlock: false,
    minimapOpen: true,
    minimapPrefSet: false,
    minimapHintSeen: false,
  };
  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) {
      return fallback;
    }
    const parsed = JSON.parse(raw);
    const hasPref = typeof parsed.minimapPrefSet === 'boolean' ? parsed.minimapPrefSet : typeof parsed.minimapOpen === 'boolean';
    return {
      completedLevels: Array.isArray(parsed.completedLevels)
        ? Array.from(new Set(parsed.completedLevels.map((n) => Number(n)).filter((n) => n >= 1 && n <= LEVELS.length)))
        : [],
      sequentialUnlock: Boolean(parsed.sequentialUnlock),
      minimapOpen: hasPref ? parsed.minimapOpen !== false : true,
      minimapPrefSet: Boolean(parsed.minimapPrefSet),
      minimapHintSeen: Boolean(parsed.minimapHintSeen),
    };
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
    // Ignore storage quota errors safely.
  }
}

function recordStickerUnlocked(level) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }

  const stickerId = level?.stickerId || 'good-shepherd';
  const stickerTitle = level?.stickerTitle || 'The Good Shepherd';
  const levelId = Number(level?.id || 1);

  let book = { unlocked: [], stickers: {} };

  try {
    const raw = window.localStorage.getItem(STICKER_BOOK_KEY);
    if (raw && raw.trim() !== '') {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (typeof item === 'string' && item.trim() !== '') {
            book.unlocked.push(item);
            book.stickers[item] = {
              id: item,
              title: item === 'good-shepherd' ? 'The Good Shepherd' : item,
              unlockedAt: null,
              levelsCompleted: [],
            };
          } else if (item && typeof item === 'object' && item.id) {
            book.unlocked.push(item.id);
            book.stickers[item.id] = {
              id: item.id,
              title: item.title || item.id,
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
  const mergedLevels = Array.from(new Set([...existingLevels, levelId])).sort((a, b) => a - b);

  book.stickers[stickerId] = {
    id: stickerId,
    title: existing.title || stickerTitle,
    unlockedAt: existing.unlockedAt || new Date().toISOString(),
    levelsCompleted: mergedLevels,
  };

  try {
    window.localStorage.setItem(STICKER_BOOK_KEY, JSON.stringify(book));
  } catch {
    // Ignore storage quota or private mode failures.
  }
}

function buildStarsHtml() {
  const positions = [
    { left: '8%', top: '12%', delay: '0s', size: '24px' },
    { left: '88%', top: '16%', delay: '0.8s', size: '28px' },
    { left: '14%', top: '76%', delay: '1.4s', size: '22px' },
    { left: '85%', top: '72%', delay: '0.5s', size: '24px' },
    { left: '24%', top: '10%', delay: '2.1s', size: '20px' },
    { left: '76%', top: '10%', delay: '1.1s', size: '20px' },
  ];

  return positions
    .map(
      (star) =>
        `<span class="gs-star" style="left:${star.left};top:${star.top};font-size:${star.size};animation-delay:${star.delay}" aria-hidden="true">★</span>`,
    )
    .join('');
}

export function mountGoodShepherdGame(container, options = {}) {
  const initialLevel = getLevelById(options.initialLevel ?? 1);
  const backUrl = options.backUrl || '/play';
  const onNavigateBack =
    typeof options.onNavigateBack === 'function'
      ? options.onNavigateBack
      : () => {
          window.location.href = backUrl;
        };

  let progress = readProgress();
  let currentLevel = initialLevel;
  let gameState = 'welcome';
  let touchUiVisible = detectTouchDevice();
  let minimapOpen = progress.minimapOpen;
  let levelModalOpen = false;
  let pauseModalOpen = false;
  let guideModalOpen = false;
  let mobileMenuOpen = false;
  let overlayBeforeLevels = null;
  let pausedBeforeGuide = false;
  let toastTimer = null;
  let renderRafId = null;
  let destroyed = false;

  const totalLevels = LEVELS.length;

  const root = document.createElement('div');
  root.className = 'gs-root';
  root.setAttribute('data-level', String(currentLevel.id));
  root.setAttribute('data-safe-count', '0');
  root.setAttribute('data-following-count', '0');
  root.setAttribute('data-total-sheep', String(currentLevel.sheepSpawns.length));
  root.setAttribute('data-game-state', gameState);
  root.setAttribute('data-paused', 'false');
  root.setAttribute('data-muted', 'false');
  root.setAttribute('data-touch-ui', touchUiVisible ? 'true' : 'false');
  root.setAttribute('data-minimap-open', minimapOpen ? 'true' : 'false');

  root.innerHTML = `
    <header class="gs-hud" role="toolbar" aria-label="Game controls">
      <div class="gs-hud-left gs-desktop-only">
        <button type="button" class="gs-btn gs-btn-back gs-btn-quit" data-action="back" aria-label="Quit to Games (Q)" title="Quit to Games (Q)">
          ${ICONS.quit}
          <span class="gs-back-label-long">Quit</span>
          <span class="gs-back-label-short">Quit</span>
        </button>
      </div>

      <div class="gs-hud-center">
        <div class="gs-progress" aria-live="polite">
          <div class="gs-sheep-icons" data-role="sheep-icons"></div>
          <div class="gs-progress-bar-wrap" data-role="progress-bar-wrap" hidden>
            <span class="gs-progress-sheep-mini">${ICONS.sheep}</span>
            <div class="gs-progress-track">
              <div class="gs-progress-fill" data-role="progress-fill" style="width:0%"></div>
            </div>
          </div>
          <span class="gs-progress-text" data-role="progress-text">0 / ${currentLevel.sheepSpawns.length} Safe</span>
          <span class="gs-following-badge" data-role="following-badge" hidden>+0</span>
        </div>
      </div>

      <div class="gs-hud-right">
        <div class="gs-level-switcher" role="group" aria-label="Select level">
          <button type="button" class="gs-btn-step gs-desktop-only" data-action="prev-level" aria-label="Previous level" title="Previous Level">
            ${ICONS.chevronLeft}
          </button>
          <button type="button" class="gs-level-picker-btn" data-action="open-levels" aria-haspopup="dialog" aria-label="Choose level">
            <span data-role="level-pill-text">Level ${currentLevel.id} / ${totalLevels}</span>
          </button>
          <button type="button" class="gs-btn-step gs-desktop-only" data-action="next-step-level" aria-label="Next level" title="Next Level">
            ${ICONS.chevronRight}
          </button>
        </div>
        <button type="button" class="gs-btn gs-btn-flute gs-desktop-only" data-action="flute" aria-label="Play Shepherd's Flute" title="Play Flute (Spacebar)">
          ${ICONS.flute}
          <span class="gs-flute-label">Flute</span>
        </button>
        <button type="button" class="gs-btn gs-btn-guide gs-desktop-only" data-action="open-guide" aria-haspopup="dialog" aria-label="Open Game Guide (G)" title="Game Guide (G)">
          ${ICONS.guide}
          <span class="gs-guide-label">Guide</span>
        </button>
        <button type="button" class="gs-btn gs-btn-icon gs-btn-pause gs-desktop-only" data-action="toggle-pause" aria-pressed="false" aria-label="Pause game (P)" title="Pause / Resume (P)">
          <span data-role="pause-icon">${ICONS.pause}</span>
        </button>
        <button type="button" class="gs-btn gs-btn-icon gs-btn-toggle gs-btn-minimap-toggle" data-action="minimap-toggle" aria-pressed="${minimapOpen ? 'true' : 'false'}" aria-label="Toggle map" title="Show/Hide Map">
          ${ICONS.map}
        </button>
        <button type="button" class="gs-btn gs-btn-icon gs-btn-toggle gs-btn-touch-toggle gs-desktop-only" data-action="touch-toggle" aria-pressed="${touchUiVisible ? 'true' : 'false'}" aria-label="Toggle touch controls" title="Toggle Touch Controls">
          ${ICONS.gamepad}
        </button>
        <button type="button" class="gs-btn gs-btn-icon gs-desktop-only" data-action="mute-music" aria-pressed="false" aria-label="Mute music" title="Music On/Off">
          <span data-role="music-mute-icon">${ICONS.musicOn}</span>
        </button>
        <button type="button" class="gs-btn gs-btn-icon gs-desktop-only" data-action="mute-sfx" aria-pressed="false" aria-label="Mute sound effects" title="Sound Effects On/Off">
          <span data-role="sfx-mute-icon">${ICONS.speakerOn}</span>
        </button>
        <button type="button" class="gs-btn gs-btn-menu gs-mobile-only" data-action="toggle-mobile-menu" aria-expanded="false" aria-label="Game menu" title="Menu">
          ${ICONS.menu}
          <span>Menu</span>
        </button>
      </div>
    </header>

    <div class="gs-stage" data-role="stage">
      <canvas class="gs-canvas" data-role="canvas" aria-label="The Good Shepherd's Path interactive storybook meadow"></canvas>

      <div class="gs-toast" data-role="toast" role="status" aria-live="polite"></div>

      <div class="gs-minimap" data-role="minimap-panel" aria-label="Meadow minimap">
        <div class="gs-minimap-header">
          <span data-role="minimap-title">Ch. ${currentLevel.chapterId} • ${currentLevel.name}</span>
          <span class="gs-minimap-size" data-role="minimap-count">0/${currentLevel.sheepSpawns.length}</span>
        </div>
        <canvas class="gs-minimap-canvas" data-role="minimap-canvas"></canvas>
      </div>

      <div class="gs-touch-controls" aria-label="Touch controls">
        <div class="gs-dpad" data-role="dpad" role="group" aria-label="Walk direction pad">
          <div class="gs-dpad-cross" aria-hidden="true"></div>
          <span class="gs-dpad-arrow is-up" aria-hidden="true">▲</span>
          <span class="gs-dpad-arrow is-down" aria-hidden="true">▼</span>
          <span class="gs-dpad-arrow is-left" aria-hidden="true">◀</span>
          <span class="gs-dpad-arrow is-right" aria-hidden="true">▶</span>
          <div class="gs-dpad-knob" data-role="dpad-knob" aria-hidden="true"></div>
        </div>

        <button type="button" class="gs-touch-flute" data-action="flute-touch" aria-label="Play Shepherd's Flute">
          ${ICONS.note}
          <span>Flute</span>
        </button>
      </div>

      <div class="gs-overlay" data-role="welcome-overlay">
        <div class="gs-card" role="dialog" aria-modal="true" aria-labelledby="gs-welcome-title">
          <div class="gs-card-eyebrow">
            ${ICONS.sheep}
            <span data-role="welcome-level-badge">Level ${currentLevel.id} of ${totalLevels} • ${currentLevel.name}</span>
          </div>
          <h1 id="gs-welcome-title" class="gs-card-title">The Good Shepherd&rsquo;s Path</h1>
          <p class="gs-card-subtitle">Luke 15:4&ndash;6 (NIrV) &bull; 4 Chapters &bull; ${totalLevels} Levels</p>

          <div class="gs-controls-grid">
            <div class="gs-control-badge">
              <span class="gs-control-key">Arrow Keys / WASD</span>
              <span class="gs-control-desc">Walk gently</span>
            </div>
            <div class="gs-control-badge">
              <span class="gs-control-key">Spacebar</span>
              <span class="gs-control-desc">Flute &amp; Calm Lambs</span>
            </div>
          </div>

          <div class="gs-welcome-actions">
            <button type="button" class="gs-btn gs-speaker-btn" data-action="narrate" aria-label="Listen to story instructions">
              ${ICONS.speakerOn}
              <span>Hear Story</span>
            </button>
            <button type="button" class="gs-btn gs-btn-primary" data-action="start">
              Start Playing
            </button>
            <button type="button" class="gs-btn gs-btn-secondary" data-action="open-levels">
              Choose Level
            </button>
          </div>
        </div>
      </div>

      <div class="gs-overlay gs-overlay-levels" data-role="levels-overlay" hidden>
        <div class="gs-levels-modal" role="dialog" aria-modal="true" aria-labelledby="gs-levels-title">
          <div class="gs-levels-header">
            <div>
              <h2 id="gs-levels-title" class="gs-levels-title">Choose Your Meadow</h2>
              <p class="gs-levels-subtitle" data-role="levels-summary">0 / ${totalLevels} Levels Complete</p>
            </div>
            <div class="gs-levels-header-actions">
              <button type="button" class="gs-btn gs-btn-icon" data-action="close-levels" aria-label="Close level selector">
                ${ICONS.close}
              </button>
            </div>
          </div>
          <div class="gs-levels-body" data-role="levels-body"></div>
        </div>
      </div>

      <div class="gs-overlay" data-role="complete-overlay" hidden>
        <div class="gs-stars-layer" aria-hidden="true">${buildStarsHtml()}</div>
        <div class="gs-card" role="dialog" aria-modal="true" aria-labelledby="gs-complete-title">
          <div class="gs-card-eyebrow" data-role="complete-level-badge">Level ${currentLevel.id} Complete</div>
          <h2 id="gs-complete-title" class="gs-card-title">Every Little Sheep Is Safe!</h2>

          <div class="gs-verse-box">
            <p class="gs-verse-text" data-role="complete-verse">&ldquo;He goes after the lost sheep until he finds it.&rdquo;</p>
            <p class="gs-verse-ref" data-role="complete-verse-ref">Luke 15:4 (NIrV)</p>
          </div>

          <div class="gs-family-box">
            <span class="gs-family-label">Family Talk Question</span>
            <p class="gs-family-text" data-role="complete-question"></p>
          </div>

          <div class="gs-sticker-pill" data-role="complete-sticker">
            ${ICONS.star}
            <span>Sticker Unlocked: &ldquo;The Good Shepherd&rdquo; added to Sticker Book!</span>
          </div>

          <div class="gs-modal-actions">
            <button type="button" class="gs-btn gs-btn-primary" data-action="next-level">Next Level</button>
            <button type="button" class="gs-btn gs-btn-secondary" data-action="play-again">Play Again</button>
            <button type="button" class="gs-btn gs-btn-secondary" data-action="open-levels">All Levels</button>
            <button type="button" class="gs-btn gs-btn-secondary" data-action="back">More Games</button>
          </div>
        </div>
      </div>

      <div class="gs-overlay gs-overlay-pause" data-role="pause-overlay" hidden>
        <div class="gs-card gs-card-compact" role="dialog" aria-modal="true" aria-labelledby="gs-pause-title">
          <div class="gs-card-eyebrow" data-role="pause-level-badge">Level ${currentLevel.id} &bull; ${currentLevel.name}</div>
          <h2 id="gs-pause-title" class="gs-card-title">Game Paused</h2>
          <p class="gs-card-subtitle">Take a gentle breath &mdash; your sheep are waiting safely.</p>
          <div class="gs-modal-actions gs-modal-actions-stack">
            <button type="button" class="gs-btn gs-btn-primary" data-action="resume">Resume (P)</button>
            <button type="button" class="gs-btn gs-btn-secondary" data-action="open-guide">How to Play Guide (G)</button>
            <button type="button" class="gs-btn gs-btn-secondary" data-action="open-levels">Choose Level</button>
            <button type="button" class="gs-btn gs-btn-secondary" data-action="play-again">Restart Level</button>
            <button type="button" class="gs-btn gs-btn-secondary" data-action="back">Quit to Games (Q)</button>
          </div>
        </div>
      </div>

      <div class="gs-overlay gs-overlay-guide" data-role="guide-overlay" hidden>
        <div class="gs-card gs-card-guide" role="dialog" aria-modal="true" aria-labelledby="gs-guide-title">
          <div class="gs-card-eyebrow">${ICONS.guide}<span>Game Guide &amp; Controls</span></div>
          <h2 id="gs-guide-title" class="gs-card-title">The Good Shepherd&rsquo;s Path</h2>

          <div class="gs-guide-section">
            <h3 class="gs-guide-heading">Objective</h3>
            <p class="gs-guide-text">
              Explore the peaceful hills to find every lost little sheep and guide them safely home to the glowing wooden sheepfold pen. Use your Flute to hear where lambs are hiding and to calm shy sheep. Step on glowing floor pads or ring bells to open wooden gates, and check the minimap at the bottom on larger meadows!
            </p>
          </div>

          <div class="gs-guide-section">
            <h3 class="gs-guide-heading">Controls &amp; Actions</h3>
            <div class="gs-controls-grid gs-guide-grid">
              <div class="gs-control-badge">
                <span class="gs-control-key">Arrows / WASD</span>
                <span class="gs-control-desc">Walk smoothly</span>
              </div>
              <div class="gs-control-badge">
                <span class="gs-control-key">Space / Enter</span>
                <span class="gs-control-desc">Play Flute &amp; calm lambs</span>
              </div>
              <div class="gs-control-badge">
                <span class="gs-control-key">P</span>
                <span class="gs-control-desc">Pause / Resume</span>
              </div>
              <div class="gs-control-badge">
                <span class="gs-control-key">G / ?</span>
                <span class="gs-control-desc">Open this Guide</span>
              </div>
              <div class="gs-control-badge">
                <span class="gs-control-key">Q</span>
                <span class="gs-control-desc">Quit to Games</span>
              </div>
              <div class="gs-control-badge">
                <span class="gs-control-key">Touch Pad</span>
                <span class="gs-control-desc">D-pad &amp; Flute on mobile</span>
              </div>
            </div>
          </div>

          <div class="gs-modal-actions">
            <button type="button" class="gs-btn gs-btn-primary" data-action="close-guide">Back to Game</button>
          </div>
        </div>
      </div>

      <div class="gs-mobile-menu-overlay" data-role="mobile-menu-overlay" hidden>
        <div class="gs-mobile-menu-drawer" role="dialog" aria-modal="true" aria-label="Game menu">
          <button type="button" class="gs-btn gs-btn-primary gs-menu-item gs-menu-resume" data-action="close-mobile-menu">
            ${ICONS.play}
            <span>Resume</span>
          </button>
          <button type="button" class="gs-btn gs-menu-item" data-action="open-levels">
            ${ICONS.sheep}
            <span>All Levels (${totalLevels})</span>
          </button>
          <button type="button" class="gs-btn gs-menu-item" data-action="open-guide">
            ${ICONS.guide}
            <span>Game Guide</span>
          </button>
          <button type="button" class="gs-btn gs-menu-item gs-menu-toggle" data-action="minimap-toggle" aria-pressed="${minimapOpen ? 'true' : 'false'}">
            <span>${ICONS.map} Minimap</span>
            <span class="gs-menu-state" data-role="menu-minimap-state">${minimapOpen ? 'On' : 'Off'}</span>
          </button>
          <button type="button" class="gs-btn gs-menu-item gs-menu-toggle" data-action="touch-toggle" aria-pressed="${touchUiVisible ? 'true' : 'false'}">
            <span>${ICONS.gamepad} Touch Controls</span>
            <span class="gs-menu-state" data-role="menu-touch-state">${touchUiVisible ? 'On' : 'Off'}</span>
          </button>
          <button type="button" class="gs-btn gs-menu-item gs-menu-toggle" data-action="mute-music" aria-pressed="false">
            <span>${ICONS.musicOn} Music</span>
            <span class="gs-menu-state" data-role="menu-music-state">On</span>
          </button>
          <button type="button" class="gs-btn gs-menu-item gs-menu-toggle" data-action="mute-sfx" aria-pressed="false">
            <span>${ICONS.speakerOn} Sound Effects</span>
            <span class="gs-menu-state" data-role="menu-sfx-state">On</span>
          </button>
          <button type="button" class="gs-btn gs-menu-item gs-menu-quit" data-action="back">
            ${ICONS.quit}
            <span>Quit to Games</span>
          </button>
        </div>
      </div>
    </div>
  `;

  container.innerHTML = '';
  container.appendChild(root);

  const stageEl = root.querySelector('[data-role="stage"]');
  const canvasEl = root.querySelector('[data-role="canvas"]');
  const minimapPanelEl = root.querySelector('[data-role="minimap-panel"]');
  const minimapCanvasEl = root.querySelector('[data-role="minimap-canvas"]');
  const minimapTitleEl = root.querySelector('[data-role="minimap-title"]');
  const minimapCountEl = root.querySelector('[data-role="minimap-count"]');
  const sheepIconsEl = root.querySelector('[data-role="sheep-icons"]');
  const progressBarWrapEl = root.querySelector('[data-role="progress-bar-wrap"]');
  const progressFillEl = root.querySelector('[data-role="progress-fill"]');
  const progressTextEl = root.querySelector('[data-role="progress-text"]');
  const followingBadgeEl = root.querySelector('[data-role="following-badge"]');
  const levelPillTextEl = root.querySelector('[data-role="level-pill-text"]');
  const prevLevelBtn = root.querySelector('[data-action="prev-level"]');
  const nextStepLevelBtn = root.querySelector('[data-action="next-step-level"]');
  const minimapToggleBtn = root.querySelector('[data-action="minimap-toggle"]');
  const toastEl = root.querySelector('[data-role="toast"]');
  const welcomeOverlay = root.querySelector('[data-role="welcome-overlay"]');
  const welcomeLevelBadge = root.querySelector('[data-role="welcome-level-badge"]');
  const levelsOverlay = root.querySelector('[data-role="levels-overlay"]');
  const levelsBodyEl = root.querySelector('[data-role="levels-body"]');
  const levelsSummaryEl = root.querySelector('[data-role="levels-summary"]');
  const unlockToggleBtn = root.querySelector('[data-action="toggle-sequential"]');
  const unlockModeLabelEl = root.querySelector('[data-role="unlock-mode-label"]');
  const completeOverlay = root.querySelector('[data-role="complete-overlay"]');
  const pauseOverlay = root.querySelector('[data-role="pause-overlay"]');
  const pauseLevelBadge = root.querySelector('[data-role="pause-level-badge"]');
  const guideOverlay = root.querySelector('[data-role="guide-overlay"]');
  const mobileMenuOverlay = root.querySelector('[data-role="mobile-menu-overlay"]');
  const mobileMenuBtn = root.querySelector('[data-action="toggle-mobile-menu"]');
  const menuMinimapStateEl = root.querySelector('[data-role="menu-minimap-state"]');
  const menuTouchStateEl = root.querySelector('[data-role="menu-touch-state"]');
  const menuMusicStateEl = root.querySelector('[data-role="menu-music-state"]');
  const menuSfxStateEl = root.querySelector('[data-role="menu-sfx-state"]');
  const pauseBtn = root.querySelector('[data-action="toggle-pause"]');
  const pauseIcon = root.querySelector('[data-role="pause-icon"]');
  const completeLevelBadge = root.querySelector('[data-role="complete-level-badge"]');
  const completeTitle = root.querySelector('#gs-complete-title');
  const completeVerse = root.querySelector('[data-role="complete-verse"]');
  const completeVerseRef = root.querySelector('[data-role="complete-verse-ref"]');
  const completeQuestion = root.querySelector('[data-role="complete-question"]');
  const completeSticker = root.querySelector('[data-role="complete-sticker"]');
  const nextLevelBtn = root.querySelector('[data-action="next-level"]');
  const musicMuteBtn = root.querySelector('[data-action="mute-music"]');
  const musicMuteIcon = root.querySelector('[data-role="music-mute-icon"]');
  const sfxMuteBtn = root.querySelector('[data-action="mute-sfx"]');
  const sfxMuteIcon = root.querySelector('[data-role="sfx-mute-icon"]');
  const touchToggleBtn = root.querySelector('[data-action="touch-toggle"]');
  const dpadEl = root.querySelector('[data-role="dpad"]');
  const dpadKnobEl = root.querySelector('[data-role="dpad-knob"]');

  const audio = createAudioEngine();
  const renderer = createRenderer(canvasEl);
  const minimap = createMinimapRenderer(minimapCanvasEl);

  let sheepSignature = '';
  let lastLevelIdRendered = null;

  function isLevelUnlocked(levelId) {
    if (levelId <= 1) {
      return true;
    }
    return progress.completedLevels.includes(levelId - 1) || progress.completedLevels.includes(levelId);
  }

  function syncMuteUi() {
    const musicMuted = Boolean(audio.isMusicMuted());
    const sfxMuted = Boolean(audio.isSfxMuted());
    root.setAttribute('data-music-muted', musicMuted ? 'true' : 'false');
    root.setAttribute('data-sfx-muted', sfxMuted ? 'true' : 'false');
    root.setAttribute('data-muted', musicMuted && sfxMuted ? 'true' : 'false');
    musicMuteBtn.setAttribute('aria-pressed', musicMuted ? 'true' : 'false');
    musicMuteBtn.setAttribute('aria-label', musicMuted ? 'Unmute music' : 'Mute music');
    musicMuteIcon.innerHTML = musicMuted ? ICONS.musicOff : ICONS.musicOn;
    sfxMuteBtn.setAttribute('aria-pressed', sfxMuted ? 'true' : 'false');
    sfxMuteBtn.setAttribute('aria-label', sfxMuted ? 'Unmute sound effects' : 'Mute sound effects');
    sfxMuteIcon.innerHTML = sfxMuted ? ICONS.speakerOff : ICONS.speakerOn;
    root.querySelectorAll('[data-action="mute-music"]').forEach((el) => {
      el.setAttribute('aria-pressed', musicMuted ? 'true' : 'false');
    });
    root.querySelectorAll('[data-action="mute-sfx"]').forEach((el) => {
      el.setAttribute('aria-pressed', sfxMuted ? 'true' : 'false');
    });
    if (menuMusicStateEl) {
      menuMusicStateEl.textContent = musicMuted ? 'Off' : 'On';
    }
    if (menuSfxStateEl) {
      menuSfxStateEl.textContent = sfxMuted ? 'Off' : 'On';
    }
  }

  function syncMinimapSize() {
    const rect = minimapCanvasEl.getBoundingClientRect();
    const w = rect.width > 40 ? Math.round(rect.width) : 204;
    const h = rect.height > 30 ? Math.round(rect.height) : 128;
    minimap.resize(w, h);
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
    }, 3100);
  }

  function syncLevelHeader() {
    levelPillTextEl.textContent = `Level ${currentLevel.id} / ${totalLevels}`;
    welcomeLevelBadge.textContent = `Level ${currentLevel.id} of ${totalLevels} • ${currentLevel.name}`;
    minimapTitleEl.textContent = `Ch. ${currentLevel.chapterId} • ${currentLevel.name}`;
    prevLevelBtn.disabled = currentLevel.id <= 1;
    nextStepLevelBtn.disabled = currentLevel.id >= totalLevels || !isLevelUnlocked(currentLevel.id + 1);
  }

  function renderLevelsModal() {
    levelsSummaryEl.textContent = `${progress.completedLevels.length} / ${totalLevels} Levels Complete`;

    const html = CHAPTERS.map((chapter) => {
      const cardsHtml = chapter.levels
        .map((lvlId) => {
          const lvl = getLevelById(lvlId);
          const done = progress.completedLevels.includes(lvl.id);
          const unlocked = isLevelUnlocked(lvl.id);
          const isCurrent = lvl.id === currentLevel.id;
          return `
            <button
              type="button"
              class="gs-level-card ${isCurrent ? 'is-current' : ''} ${done ? 'is-done' : ''} ${!unlocked ? 'is-locked' : ''}"
              data-action="level"
              data-level-id="${lvl.id}"
              ${unlocked ? '' : 'disabled'}
              aria-label="Level ${lvl.id}: ${lvl.name}${done ? ' (completed)' : ''}${!unlocked ? ' (locked)' : ''}"
            >
              <div class="gs-level-card-top">
                <span class="gs-level-num">${lvl.id}</span>
                <span class="gs-level-badge">${done ? ICONS.star : unlocked ? '' : ICONS.lock}</span>
              </div>
              <span class="gs-level-name">${lvl.name}</span>
              <span class="gs-level-meta">${lvl.sheepSpawns.length} sheep${lvl.mechanicsLabel ? ` • ${lvl.mechanicsLabel}` : ''}</span>
            </button>
          `;
        })
        .join('');

      return `
        <section class="gs-chapter-block">
          <div class="gs-chapter-head">
            <span class="gs-chapter-dot" style="background:${chapter.accent}"></span>
            <h3 class="gs-chapter-title">Chapter ${chapter.id}: ${chapter.name}</h3>
            <span class="gs-chapter-sub">${chapter.subtitle}</span>
          </div>
          <div class="gs-chapter-grid">${cardsHtml}</div>
        </section>
      `;
    }).join('');

    levelsBodyEl.innerHTML = html;
  }

  function syncPauseUi() {
    const isPausedVisual = pauseModalOpen || guideModalOpen || levelModalOpen || mobileMenuOpen;
    root.setAttribute('data-paused', isPausedVisual ? 'true' : 'false');
    pauseBtn.setAttribute('aria-pressed', pauseModalOpen ? 'true' : 'false');
    pauseBtn.setAttribute('aria-label', pauseModalOpen ? 'Resume game (P)' : 'Pause game (P)');
    pauseIcon.innerHTML = pauseModalOpen ? ICONS.play : ICONS.pause;
    if (mobileMenuBtn) {
      mobileMenuBtn.setAttribute('aria-expanded', mobileMenuOpen ? 'true' : 'false');
    }
    if (pauseLevelBadge) {
      pauseLevelBadge.textContent = `Chapter ${currentLevel.chapterId} • Level ${currentLevel.id} • ${currentLevel.name}`;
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
    engine.setVirtualDirection(0, 0);
    if (gameState === 'playing') {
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
    if (resume && gameState === 'playing' && !pauseModalOpen && !guideModalOpen && !levelModalOpen) {
      engine.setPaused(false);
      audio.resumeBackgroundMusic?.();
    }
    syncPauseUi();
  }

  function openPauseModal() {
    if (gameState !== 'playing' || guideModalOpen || levelModalOpen) {
      return;
    }
    audio.stopNarration?.();
    audio.pauseBackgroundMusic?.();
    pauseModalOpen = true;
    pauseOverlay.hidden = false;
    engine.setPaused(true);
    syncPauseUi();
  }

  function closePauseModal() {
    pauseModalOpen = false;
    pauseOverlay.hidden = true;
    if (gameState === 'playing' && !guideModalOpen && !levelModalOpen) {
      engine.setPaused(false);
      audio.resumeBackgroundMusic?.();
    }
    syncPauseUi();
  }

  function openGuideModal() {
    closeMobileMenu({ resume: false });
    audio.stopNarration?.();
    audio.pauseBackgroundMusic?.();
    if (guideModalOpen) {
      return;
    }
    pausedBeforeGuide = pauseModalOpen;
    guideModalOpen = true;
    guideOverlay.hidden = false;
    engine.setPaused(true);
    syncPauseUi();
  }

  function closeGuideModal() {
    if (!guideModalOpen) {
      return;
    }
    guideModalOpen = false;
    guideOverlay.hidden = true;
    if (gameState === 'playing' && !pausedBeforeGuide && !levelModalOpen) {
      engine.setPaused(false);
      audio.resumeBackgroundMusic?.();
    }
    syncPauseUi();
  }

  function openLevelsModal() {
    closeMobileMenu({ resume: false });
    audio.stopNarration?.();
    audio.pauseBackgroundMusic?.();
    if (!levelModalOpen) {
      if (!completeOverlay.hidden) {
        overlayBeforeLevels = 'complete';
        completeOverlay.hidden = true;
      } else if (!pauseOverlay.hidden) {
        overlayBeforeLevels = 'pause';
        pauseOverlay.hidden = true;
      } else if (!welcomeOverlay.hidden) {
        overlayBeforeLevels = 'welcome';
        welcomeOverlay.hidden = true;
      } else {
        overlayBeforeLevels = null;
      }
    }
    levelModalOpen = true;
    renderLevelsModal();
    levelsOverlay.hidden = false;
    if (gameState === 'playing') {
      engine.setPaused(true);
    }
    syncPauseUi();
  }

  function closeLevelsModal() {
    levelModalOpen = false;
    levelsOverlay.hidden = true;

    const restore = overlayBeforeLevels;
    overlayBeforeLevels = null;

    if (restore === 'complete' && gameState === 'complete') {
      completeOverlay.hidden = false;
    } else if (restore === 'pause' && pauseModalOpen) {
      pauseOverlay.hidden = false;
    } else if (restore === 'welcome' && gameState === 'welcome') {
      welcomeOverlay.hidden = false;
    } else if (gameState === 'playing' && !pauseModalOpen && !guideModalOpen) {
      engine.setPaused(false);
      audio.resumeBackgroundMusic?.();
    }
    syncPauseUi();
  }

  function syncSheepProgress(snapshot) {
    const sheepList = Array.isArray(snapshot?.sheep) ? snapshot.sheep : [];
    const total = snapshot?.counts?.total ?? sheepList.length;
    const safe = snapshot?.counts?.safe ?? 0;
    const following = snapshot?.counts?.following ?? 0;
    const lvlId = snapshot?.level?.id ?? currentLevel.id;

    root.setAttribute('data-level', String(lvlId));
    root.setAttribute('data-safe-count', String(safe));
    root.setAttribute('data-following-count', String(following));
    root.setAttribute('data-total-sheep', String(total));
    root.setAttribute('data-game-state', gameState);

    progressTextEl.textContent = `${safe} / ${total} Safe`;
    minimapCountEl.textContent = `${safe}/${total}`;

    if (following > 0) {
      followingBadgeEl.hidden = false;
      followingBadgeEl.textContent = `+${following}`;
    } else {
      followingBadgeEl.hidden = true;
    }

    if (total <= 6) {
      sheepIconsEl.hidden = false;
      progressBarWrapEl.hidden = true;

      const orderedStates = [
        ...Array(safe).fill('safe'),
        ...Array(following).fill('following'),
        ...Array(Math.max(0, total - safe - following)).fill('lost'),
      ];
      const nextSignature = `${lvlId}:${orderedStates.join(',')}`;
      if (nextSignature !== sheepSignature || lastLevelIdRendered !== lvlId) {
        sheepSignature = nextSignature;
        lastLevelIdRendered = lvlId;
        sheepIconsEl.innerHTML = orderedStates
          .map(
            (state) =>
              `<span class="gs-sheep-chip" data-state="${state}" title="${state === 'safe' ? 'Safe in sheepfold' : state === 'following' ? 'Following you' : 'Waiting to be found'}">${ICONS.sheep}</span>`,
          )
          .join('');
      }
    } else {
      sheepIconsEl.hidden = true;
      progressBarWrapEl.hidden = false;
      const pct = total > 0 ? Math.round((safe / total) * 100) : 0;
      progressFillEl.style.width = `${pct}%`;
    }
  }

  function setGameState(nextState) {
    gameState = nextState;
    root.setAttribute('data-game-state', gameState);
  }

  function handleLevelComplete(completedLevel) {
    const lvl = completedLevel || currentLevel;
    currentLevel = lvl;
    recordStickerUnlocked(lvl);

    if (!progress.completedLevels.includes(lvl.id)) {
      progress.completedLevels.push(lvl.id);
      progress.completedLevels.sort((a, b) => a - b);
      writeProgress(progress);
    }

    setGameState('complete');
    engine.setPaused(true);
    audio.pauseBackgroundMusic?.();

    completeLevelBadge.textContent = lvl.isGrandFinale
      ? 'Grand Finale Complete • All 20 Levels!'
      : `Chapter ${lvl.chapterId} • Level ${lvl.id} Complete`;
    completeTitle.textContent = lvl.isGrandFinale
      ? 'Starlight Celebration! Every Lamb Is Home!'
      : 'Every Little Sheep Is Safe!';
    completeVerse.innerHTML = `&ldquo;${lvl.verse?.text || 'He goes after the lost sheep until he finds it.'}&rdquo;`;
    completeVerseRef.textContent = lvl.verse?.reference || 'Luke 15:4 (NIrV)';
    completeQuestion.textContent =
      lvl.familyTalkQuestion ||
      'Why do you think the Good Shepherd never gives up looking for even one little sheep?';
    const stickerTitle = lvl.stickerTitle || 'The Good Shepherd';
    completeSticker.innerHTML = `${ICONS.star}<span>Sticker Progress: &ldquo;${stickerTitle}&rdquo; (${progress.completedLevels.length} / ${totalLevels} Meadows!)</span>`;

    const hasNextLevel = LEVELS.some((entry) => entry.id === lvl.id + 1);
    nextLevelBtn.hidden = !hasNextLevel;
    nextLevelBtn.style.display = hasNextLevel ? '' : 'none';

    completeOverlay.hidden = false;
    syncLevelHeader();
    syncSheepProgress(engine.getSnapshot());
  }

  let engine = null;
  engine = createGameEngine({
    level: currentLevel,
    audio,
    onStateChange: () => {
      if (!destroyed && engine) {
        syncSheepProgress(engine.getSnapshot());
      }
    },
    onToast: (message) => {
      showToast(message);
    },
    onLevelComplete: (completedLevel) => {
      if (!destroyed) {
        handleLevelComplete(completedLevel);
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
    engine.setViewportSize(width, height);
    renderer.resize(width, height);
    syncMinimapSize();
    const snap = engine.getSnapshot();
    renderer.render(snap);
    if (minimapOpen) {
      minimap.render(snap);
    }
  }

  function loadAndOptionallyStart(levelId, autoPlay) {
    const nextLevel = getLevelById(levelId);
    currentLevel = nextLevel;
    engine.loadLevel(nextLevel);
    engine.setVirtualDirection(0, 0);
    updateStageSize();
    syncLevelHeader();
    completeOverlay.hidden = true;
    pauseOverlay.hidden = true;
    guideOverlay.hidden = true;
    mobileMenuOverlay.hidden = true;
    pauseModalOpen = false;
    guideModalOpen = false;
    mobileMenuOpen = false;
    levelModalOpen = false;
    overlayBeforeLevels = null;
    levelsOverlay.hidden = true;
    syncPauseUi();

    if (autoPlay) {
      audio.unlock();
      audio.startBackgroundMusic?.(nextLevel.id);
      welcomeOverlay.hidden = true;
      setGameState('playing');
      engine.setPaused(false);
      if (nextLevel.minimapHint && !progress.minimapHintSeen) {
        progress.minimapHintSeen = true;
        writeProgress(progress);
        showToast(nextLevel.minimapHint);
      }
    } else {
      setGameState('welcome');
      engine.setPaused(true);
    }

    syncSheepProgress(engine.getSnapshot());
  }

  // Click delegation inside game root
  function onRootClick(event) {
    if (event.target === mobileMenuOverlay) {
      closeMobileMenu({ resume: true });
      return;
    }
    if (event.target === guideOverlay) {
      closeGuideModal();
      return;
    }
    if (event.target === pauseOverlay) {
      closePauseModal();
      return;
    }
    if (event.target === levelsOverlay) {
      closeLevelsModal();
      return;
    }

    const btn = event.target.closest('[data-action]');
    if (!btn || btn.disabled) {
      return;
    }

    const action = btn.dataset.action;

    if (action === 'back') {
      audio.stopNarration?.();
      audio.stopBackgroundMusic?.();
      audio.unlock();
      onNavigateBack();
      return;
    }

    if (action === 'start') {
      audio.stopNarration?.();
      audio.unlock();
      audio.startBackgroundMusic?.(currentLevel.id);
      welcomeOverlay.hidden = true;
      completeOverlay.hidden = true;
      pauseOverlay.hidden = true;
      guideOverlay.hidden = true;
      pauseModalOpen = false;
      guideModalOpen = false;
      setGameState('playing');
      engine.setPaused(false);
      syncPauseUi();
      syncSheepProgress(engine.getSnapshot());
      if (currentLevel.minimapHint && !progress.minimapHintSeen) {
        progress.minimapHintSeen = true;
        writeProgress(progress);
        showToast(currentLevel.minimapHint);
      } else {
        showToast('Use Arrow Keys or WASD to walk. Press Space to play the flute!');
      }
      return;
    }

    if (action === 'open-guide') {
      audio.unlock();
      openGuideModal();
      return;
    }

    if (action === 'close-guide') {
      closeGuideModal();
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
      closePauseModal();
      return;
    }

    if (action === 'narrate') {
      audio.unlock();
      audio.playWelcomeNarration(WELCOME_NARRATION);
      return;
    }

    if (action === 'flute' || action === 'flute-touch') {
      audio.unlock();
      if (gameState !== 'playing' || levelModalOpen) {
        return;
      }
      engine.triggerFlute();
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

    if (action === 'minimap-toggle') {
      minimapOpen = !minimapOpen;
      progress.minimapOpen = minimapOpen;
      progress.minimapPrefSet = true;
      writeProgress(progress);
      root.setAttribute('data-minimap-open', minimapOpen ? 'true' : 'false');
      root.querySelectorAll('[data-action="minimap-toggle"]').forEach((el) => {
        el.setAttribute('aria-pressed', minimapOpen ? 'true' : 'false');
      });
      if (menuMinimapStateEl) {
        menuMinimapStateEl.textContent = minimapOpen ? 'On' : 'Off';
      }
      if (minimapOpen) {
        syncMinimapSize();
        minimap.render(engine.getSnapshot());
      }
      return;
    }

    if (action === 'touch-toggle') {
      touchUiVisible = !touchUiVisible;
      root.setAttribute('data-touch-ui', touchUiVisible ? 'true' : 'false');
      root.querySelectorAll('[data-action="touch-toggle"]').forEach((el) => {
        el.setAttribute('aria-pressed', touchUiVisible ? 'true' : 'false');
      });
      if (menuTouchStateEl) {
        menuTouchStateEl.textContent = touchUiVisible ? 'On' : 'Off';
      }
      return;
    }

    if (action === 'open-levels') {
      audio.stopNarration?.();
      audio.unlock();
      openLevelsModal();
      return;
    }

    if (action === 'close-levels') {
      closeLevelsModal();
      return;
    }

    if (action === 'prev-level') {
      if (currentLevel.id > 1) {
        const shouldStart = gameState !== 'welcome';
        loadAndOptionallyStart(currentLevel.id - 1, shouldStart);
        if (shouldStart) {
          showToast(`Level ${currentLevel.id}: ${currentLevel.name}`);
        }
      }
      return;
    }

    if (action === 'next-step-level') {
      if (currentLevel.id < totalLevels && isLevelUnlocked(currentLevel.id + 1)) {
        const shouldStart = gameState !== 'welcome';
        loadAndOptionallyStart(currentLevel.id + 1, shouldStart);
        if (shouldStart) {
          showToast(`Level ${currentLevel.id}: ${currentLevel.name}`);
        }
      }
      return;
    }

    if (action === 'level') {
      audio.stopNarration?.();
      const targetId = Number(btn.dataset.levelId);
      if (!isLevelUnlocked(targetId)) {
        return;
      }
      loadAndOptionallyStart(targetId, true);
      showToast(`Level ${currentLevel.id}: ${currentLevel.name} — ${currentLevel.subtitle}`);
      return;
    }

    if (action === 'next-level') {
      loadAndOptionallyStart(currentLevel.id + 1, true);
      showToast(`Level ${currentLevel.id}: ${currentLevel.name} — ${currentLevel.subtitle}`);
      return;
    }

    if (action === 'play-again') {
      loadAndOptionallyStart(currentLevel.id, true);
      showToast(`${currentLevel.name} — let’s find every lamb again!`);
    }
  }

  function onKeyDown(event) {
    const tag = event.target?.tagName?.toUpperCase?.() || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.target?.isContentEditable) {
      return;
    }

    if (event.key === 'Escape') {
      if (mobileMenuOpen) {
        closeMobileMenu({ resume: true });
      } else if (guideModalOpen) {
        closeGuideModal();
      } else if (levelModalOpen) {
        closeLevelsModal();
      } else if (pauseModalOpen) {
        closePauseModal();
      }
      return;
    }

    if (event.repeat) {
      return;
    }

    const code = event.code || '';
    if (code === 'KeyP') {
      if (guideModalOpen || levelModalOpen) {
        return;
      }
      if (pauseModalOpen) {
        closePauseModal();
      } else if (gameState === 'playing') {
        openPauseModal();
      }
      return;
    }

    if (code === 'KeyG' || event.key === '?') {
      if (guideModalOpen) {
        closeGuideModal();
      } else {
        openGuideModal();
      }
      return;
    }

    if (code === 'KeyQ') {
      audio.stopNarration?.();
      audio.stopBackgroundMusic?.();
      onNavigateBack();
    }
  }

  root.addEventListener('click', onRootClick);
  window.addEventListener('keydown', onKeyDown);

  // Smooth 8-direction Virtual D-Pad
  let activePointerId = null;

  function updateDpadFromPointer(clientX, clientY) {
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
    if (norm < 0.18) {
      engine.setVirtualDirection(0, 0);
      return;
    }

    engine.setVirtualDirection(knobX / maxRadius, knobY / maxRadius);
  }

  function resetDpad() {
    activePointerId = null;
    dpadEl.classList.remove('is-active');
    dpadKnobEl.style.transform = 'translate(0px, 0px)';
    engine.setVirtualDirection(0, 0);
  }

  function onDpadPointerDown(event) {
    if (activePointerId !== null) {
      return;
    }
    audio.unlock();
    activePointerId = event.pointerId;
    dpadEl.classList.add('is-active');
    try {
      dpadEl.setPointerCapture(event.pointerId);
    } catch {
      // Ignore if pointer capture isn't supported.
    }
    updateDpadFromPointer(event.clientX, event.clientY);
    event.preventDefault();
  }

  function onDpadPointerMove(event) {
    if (event.pointerId !== activePointerId) {
      return;
    }
    updateDpadFromPointer(event.clientX, event.clientY);
    event.preventDefault();
  }

  function onDpadPointerUp(event) {
    if (event.pointerId !== activePointerId) {
      return;
    }
    try {
      dpadEl.releasePointerCapture(event.pointerId);
    } catch {
      // Ignore.
    }
    resetDpad();
  }

  dpadEl.addEventListener('pointerdown', onDpadPointerDown);
  dpadEl.addEventListener('pointermove', onDpadPointerMove);
  dpadEl.addEventListener('pointerup', onDpadPointerUp);
  dpadEl.addEventListener('pointercancel', onDpadPointerUp);

  let resizeObserver = null;
  if (typeof window.ResizeObserver === 'function') {
    resizeObserver = new window.ResizeObserver(() => {
      updateStageSize();
    });
    resizeObserver.observe(stageEl);
  }
  window.addEventListener('resize', updateStageSize);

  // Start paused on welcome screen until player taps "Start Playing"
  syncMuteUi();
  syncLevelHeader();
  updateStageSize();
  engine.setPaused(true);
  engine.start();
  syncSheepProgress(engine.getSnapshot());

  // Render loop driven cleanly at display refresh rate
  function renderLoop() {
    if (destroyed) {
      return;
    }
    const snap = engine.getSnapshot();
    renderer.render(snap);
    if (minimapOpen) {
      minimap.render(snap);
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

      root.removeEventListener('click', onRootClick);
      dpadEl.removeEventListener('pointerdown', onDpadPointerDown);
      dpadEl.removeEventListener('pointermove', onDpadPointerMove);
      dpadEl.removeEventListener('pointerup', onDpadPointerUp);
      dpadEl.removeEventListener('pointercancel', onDpadPointerUp);

      engine.destroy();
      audio.destroy();

      if (root.parentNode === container) {
        container.removeChild(root);
      }
    },
  };
}
