import { isNativeApp, pushBackHandler, resolveAssetUrl } from '@shared/platform-bridge.js';
import {
  COLORING_SHEETS,
  evaluatePlayLearnStickerUnlocks,
  PLAY_LEARN_PROGRESS_KEYS,
  readColoringProgress,
  STORYBOOK_PALETTE,
  writeJsonStorage,
} from '@shared/play-learn-catalog.js';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Eraser,
  Hand,
  Minus,
  PaintBucket,
  Paintbrush,
  Plus,
  Redo2,
  Smartphone,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { resolvePlayLearnI18n } from './playLearnI18n.js';

const WORK_SIZE = 1600;
const MAX_HISTORY = 16;
const MAX_HISTORY_BYTES = 48 * 1024 * 1024;
const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const ZOOM_STEPS = [1, 1.5, 2, 2.5, 3, 4];
const PHONE_TIP_STORAGE_KEY = 'lotw_coloring_phone_tip_dismissed';
const COLORING_SHEET_VERSION = '20270101-png2';
const AUTOSAVE_DEBOUNCE_MS = 400;
const COLORING_DB_NAME = 'lotw_coloring_studio';
const COLORING_DB_VERSION = 2;
const COLORING_STORE_NAME = 'paint_layers';
const COLORING_PREVIEW_VERSION = 3;
const FALLBACK_SAVE_SIZE = 512;

function isValidPaintOnlyPreview(dataUrl) {
  return typeof dataUrl === 'string' && dataUrl.startsWith('data:image/png;base64,');
}

function stripLegacyJpegPreviews() {
  const current = readColoringProgress();
  const rawStored = (() => {
    try {
      const raw = window.localStorage?.getItem(PLAY_LEARN_PROGRESS_KEYS.COLORING_STUDIO);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();
  const storedVersion = Number(rawStored?.previewVersion || 0);
  const needsArtReset = storedVersion < COLORING_PREVIEW_VERSION;
  const nextPreviews = {};
  let removedLegacy = needsArtReset && Object.keys(current.previews || {}).length > 0;
  if (!needsArtReset) {
    for (const [sheetId, value] of Object.entries(current.previews || {})) {
      if (isValidPaintOnlyPreview(value)) {
        nextPreviews[sheetId] = value;
      } else {
        removedLegacy = true;
      }
    }
  }
  if (removedLegacy || needsArtReset) {
    writeJsonStorage(PLAY_LEARN_PROGRESS_KEYS.COLORING_STUDIO, {
      completedIds: current.completedIds,
      previews: nextPreviews,
      previewVersion: COLORING_PREVIEW_VERSION,
    });
  }
  return { completedIds: current.completedIds, previews: nextPreviews };
}

function openColoringDb() {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      resolve(null);
      return;
    }
    try {
      const request = window.indexedDB.open(COLORING_DB_NAME, COLORING_DB_VERSION);
      request.onupgradeneeded = (event) => {
        const db = request.result;
        if (!db.objectStoreNames.contains(COLORING_STORE_NAME)) {
          db.createObjectStore(COLORING_STORE_NAME, { keyPath: 'sheetId' });
          return;
        }
        // Clear stale paint layers aligned to legacy SVG sheets when upgrading to v2 PNG outlines.
        if (event.oldVersion > 0 && event.oldVersion < 2 && request.transaction) {
          try {
            request.transaction.objectStore(COLORING_STORE_NAME).clear();
          } catch {
            // Ignore upgrade cleanup failures.
          }
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbPutPaintLayer(record) {
  const db = await openColoringDb();
  if (!db) {
    return false;
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(COLORING_STORE_NAME, 'readwrite');
      tx.objectStore(COLORING_STORE_NAME).put(record);
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        resolve(false);
      };
      tx.onabort = () => {
        db.close();
        resolve(false);
      };
    } catch {
      db.close();
      resolve(false);
    }
  });
}

async function idbGetPaintLayer(sheetId) {
  const db = await openColoringDb();
  if (!db) {
    return null;
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(COLORING_STORE_NAME, 'readonly');
      const req = tx.objectStore(COLORING_STORE_NAME).get(sheetId);
      req.onsuccess = () => {
        const result = req.result || null;
        db.close();
        resolve(result);
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

async function idbDeletePaintLayer(sheetId) {
  const db = await openColoringDb();
  if (!db) {
    return false;
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(COLORING_STORE_NAME, 'readwrite');
      tx.objectStore(COLORING_STORE_NAME).delete(sheetId);
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        resolve(false);
      };
    } catch {
      db.close();
      resolve(false);
    }
  });
}

async function idbGetAllPaintLayers() {
  const db = await openColoringDb();
  if (!db) {
    return [];
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(COLORING_STORE_NAME, 'readonly');
      const req = tx.objectStore(COLORING_STORE_NAME).getAll();
      req.onsuccess = () => {
        const result = Array.isArray(req.result) ? req.result : [];
        db.close();
        resolve(result);
      };
      req.onerror = () => {
        db.close();
        resolve([]);
      };
    } catch {
      db.close();
      resolve([]);
    }
  });
}

/**
 * Extracts a pure paint-only canvas with NO baked black lines and turns unpainted
 * pure-white pixels transparent (alpha = 0). Returns { canvas, hasPaint }.
 */
function extractTransparentPaintCanvas(paintCanvas, targetSize) {
  const out = document.createElement('canvas');
  out.width = targetSize;
  out.height = targetSize;
  const ctx = out.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(paintCanvas, 0, 0, targetSize, targetSize);

  const imgData = ctx.getImageData(0, 0, targetSize, targetSize);
  const data = imgData.data;
  let hasPaint = false;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    if (a === 0 || (r >= 253 && g >= 253 && b >= 253)) {
      data[i + 3] = 0;
    } else {
      hasPaint = true;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return { canvas: out, hasPaint };
}

function loadImageFromSrc(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = src;
    if (typeof img.decode === 'function') {
      img
        .decode()
        .then(() => resolve(img))
        .catch(() => {
          if (img.complete && img.naturalWidth > 0) {
            resolve(img);
          } else {
            img.onload = () => resolve(img);
            img.onerror = (err) => reject(err);
          }
        });
    } else {
      img.onload = () => resolve(img);
      img.onerror = (err) => reject(err);
    }
  });
}

function getVersionedSheetUrl(sheetPath) {
  const base = resolveAssetUrl(sheetPath);
  const sep = base.includes('?') ? '&' : '?';
  return `${base}${sep}v=${COLORING_SHEET_VERSION}`;
}

function getDownloadFilename(sheetId) {
  const slug = String(sheetId || 'coloring-page')
    .replace(/^cs_\d+_/, '')
    .replace(/_/g, '-');
  return `${slug}.png`;
}

const BRUSH_SIZES = [
  { key: 'S', label: 'Small', px: 14, dotPx: 8 },
  { key: 'M', label: 'Medium', px: 32, dotPx: 14 },
  { key: 'L', label: 'Big', px: 60, dotPx: 20 },
];

const STUDIO_STYLES = `
.lotw-cs-phone-only {
  display: none;
}
@media (max-width: 767px), ((max-height: 560px) and (pointer: coarse)) {
  .lotw-cs-phone-only {
    display: flex;
  }
}

.lotw-cs-overlay {
  position: fixed;
  inset: 0;
  height: 100dvh;
  max-height: 100dvh;
  width: 100%;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  overscroll-behavior: none;
  background-color: #EAE0CC;
  color: #2B1D14;
  -webkit-user-select: none;
  user-select: none;
}

.lotw-cs-topbar {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 52px;
  background-color: #FAF5EA;
  border-bottom: 1px solid #E3D7C3;
  box-shadow: 0 2px 10px rgba(43, 29, 20, 0.04);
  padding: max(6px, env(safe-area-inset-top)) max(8px, env(safe-area-inset-right)) 6px max(8px, env(safe-area-inset-left));
  z-index: 30;
}

.lotw-cs-title {
  display: none;
}
@media (min-width: 420px) {
  .lotw-cs-title {
    display: block;
  }
}

.lotw-cs-workspace {
  flex: 1 1 0%;
  min-height: 0;
  min-width: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr) auto auto;
  position: relative;
  overflow: hidden;
}

.lotw-cs-stage {
  grid-column: 1;
  grid-row: 1;
  position: relative;
  min-width: 0;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background-color: #EAE0CC;
  touch-action: none;
}

.lotw-cs-swatches-panel {
  grid-column: 1;
  grid-row: 2;
  position: relative;
  box-sizing: border-box;
  min-height: 68px;
  background-color: #FAF5EA;
  border-top: 1px solid #E3D7C3;
  padding: 6px max(10px, env(safe-area-inset-right)) 6px max(10px, env(safe-area-inset-left));
  display: flex;
  align-items: center;
  gap: 8px;
  z-index: 35;
}

.lotw-cs-swatches-scroll-wrap {
  position: relative;
  flex: 1 1 0%;
  min-width: 0;
  display: flex;
  align-items: center;
}

.lotw-cs-swatches-scroll {
  display: flex;
  flex-direction: row;
  align-items: center;
  box-sizing: border-box;
  gap: 10px;
  overflow-x: auto;
  overflow-y: hidden;
  padding: 8px 8px;
  scrollbar-width: none;
  -ms-overflow-style: none;
  -webkit-overflow-scrolling: touch;
}
.lotw-cs-swatches-scroll::-webkit-scrollbar {
  display: none;
}

.lotw-cs-swatch-btn {
  flex: 0 0 auto;
  box-sizing: border-box;
  width: 42px;
  height: 42px;
  border-radius: 9999px;
  border: 1.5px solid rgba(43, 29, 20, 0.18);
  transition: transform 120ms ease, box-shadow 120ms ease, border-color 120ms ease;
}

.lotw-cs-swatch-btn--selected {
  transform: scale(1.06);
  border: 2.5px solid #2B1D14;
  box-shadow: 0 0 0 2px #FAF5EA, 0 0 0 4.5px #E09F3E;
}

.lotw-cs-zoom-bar {
  position: absolute;
  right: 12px;
  bottom: 12px;
  z-index: 30;
  display: flex;
  align-items: center;
  gap: 8px;
}

.lotw-cs-zoom-pill {
  display: inline-flex;
  align-items: center;
  overflow: hidden;
  border-radius: 9999px;
  border: 1.5px solid #D8CBB4;
  background-color: rgba(255, 253, 249, 0.96);
  box-shadow: 0 2px 0 rgba(43, 29, 20, 0.08), 0 6px 14px rgba(43, 29, 20, 0.08);
}

.lotw-cs-zoom-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  color: #2B1D14;
  background: transparent;
  border: 0;
  cursor: pointer;
}
.lotw-cs-zoom-btn:hover:not(:disabled) {
  background-color: #F2E6D0;
}
.lotw-cs-zoom-btn:disabled {
  opacity: 0.35;
  cursor: default;
}

.lotw-cs-zoom-pct {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 54px;
  height: 40px;
  padding: 0 8px;
  font-size: 12px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: #2B1D14;
  background: transparent;
  border: 0;
  border-left: 1px solid rgba(43, 29, 20, 0.2);
  border-right: 1px solid rgba(43, 29, 20, 0.2);
  cursor: pointer;
}
.lotw-cs-zoom-pct:hover {
  background-color: #F2E6D0;
}

.lotw-cs-move-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 40px;
  padding: 0 12px;
  border-radius: 9999px;
  border: 1.5px solid #D8CBB4;
  background-color: rgba(255, 253, 249, 0.96);
  color: #2B1D14;
  font-size: 12px;
  font-weight: 800;
  box-shadow: 0 2px 0 rgba(43, 29, 20, 0.08), 0 6px 14px rgba(43, 29, 20, 0.08);
  cursor: pointer;
}
.lotw-cs-move-btn--active {
  border-color: #2A455C;
  background-color: #355570;
  color: #FAF5EA;
  box-shadow: 0 3px 0 #21374A;
}

.lotw-cs-active-color-btn {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  min-width: 44px;
  padding: 6px 10px;
  border-radius: 16px;
  border: 1.5px solid #DDD0BA;
  background-color: #FFFDF9;
  color: #2B1D14;
  font-size: 11px;
  font-weight: 800;
  box-shadow: 0 2px 0 rgba(43, 29, 20, 0.06);
  cursor: pointer;
}

.lotw-cs-active-color-dot {
  flex: 0 0 auto;
  display: block;
  width: 24px;
  height: 24px;
  border-radius: 9999px;
  border: 1.5px solid rgba(43, 29, 20, 0.25);
}

.lotw-cs-all-divider {
  flex: 0 0 auto;
  width: 1.5px;
  height: 36px;
  background-color: rgba(43, 29, 20, 0.16);
  border-radius: 9999px;
}

.lotw-cs-all-colors-btn {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.lotw-cs-tools-panel {
  grid-column: 1;
  grid-row: 3;
  background-color: #FAF5EA;
  border-top: 2px solid rgba(43, 29, 20, 0.14);
  min-height: 64px;
  padding: 6px max(10px, env(safe-area-inset-right)) max(8px, env(safe-area-inset-bottom)) max(10px, env(safe-area-inset-left));
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  z-index: 25;
}

.lotw-cs-tools-group {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 6px;
}

.lotw-cs-tool-btn {
  min-width: 52px;
  min-height: 48px;
  padding: 4px 8px;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
}

.lotw-cs-size-slot {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
  min-width: 138px;
}

.lotw-cs-size-caption {
  display: none;
}

.lotw-cs-size-dots {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 6px;
}

.lotw-cs-active-color-name {
  display: none;
  max-width: 88px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
@media (min-width: 390px) {
  .lotw-cs-active-color-name {
    display: inline;
  }
}

/* Landscape mobile (short height) */
@media (orientation: landscape) and (max-height: 560px) {
  .lotw-cs-topbar {
    min-height: 48px;
    padding: max(4px, env(safe-area-inset-top)) max(8px, env(safe-area-inset-right)) 4px max(8px, env(safe-area-inset-left));
  }

  .lotw-cs-workspace {
    grid-template-columns: calc(78px + env(safe-area-inset-left)) minmax(0, 1fr) calc(80px + env(safe-area-inset-right));
    grid-template-rows: minmax(0, 1fr);
  }

  .lotw-cs-tools-panel {
    grid-column: 1;
    grid-row: 1;
    flex-direction: column;
    justify-content: flex-start;
    gap: 10px;
    border-top: 0;
    border-right: 1px solid #E3D7C3;
    padding: 8px 6px max(8px, env(safe-area-inset-bottom)) max(6px, env(safe-area-inset-left));
    overflow-y: auto;
    overflow-x: hidden;
    scrollbar-width: none;
  }
  .lotw-cs-tools-panel::-webkit-scrollbar {
    display: none;
  }

  .lotw-cs-tools-group {
    flex-direction: column;
    width: 100%;
    gap: 6px;
  }

  .lotw-cs-tool-btn {
    width: 100%;
    min-width: 0;
    min-height: 46px;
    padding: 4px;
  }

  .lotw-cs-size-slot {
    flex-direction: column;
    justify-content: flex-start;
    min-width: 0;
    width: 100%;
    border-top: 1.5px solid rgba(43, 29, 20, 0.16);
    padding-top: 8px;
    gap: 6px;
  }

  .lotw-cs-size-caption {
    display: block;
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: #5C4738;
    text-align: center;
    line-height: 1.1;
  }

  .lotw-cs-size-dots {
    flex-direction: column;
    gap: 6px;
  }

  .lotw-cs-active-color-name {
    display: none;
  }

  .lotw-cs-stage {
    grid-column: 2;
    grid-row: 1;
  }

  .lotw-cs-swatches-panel {
    grid-column: 3;
    grid-row: 1;
    flex-direction: column;
    border-top: 0;
    border-left: 1px solid #E3D7C3;
    padding: 8px max(6px, env(safe-area-inset-right)) max(8px, env(safe-area-inset-bottom)) 6px;
    overflow: hidden;
  }

  .lotw-cs-swatches-scroll-wrap {
    width: 100%;
    height: 100%;
    align-items: flex-start;
    justify-content: center;
  }

  .lotw-cs-swatches-scroll {
    flex-direction: column;
    align-items: center;
    height: 100%;
    width: 100%;
    gap: 10px;
    overflow-x: hidden;
    overflow-y: auto;
    padding: 8px 6px 12px 6px;
  }

  .lotw-cs-all-colors-btn,
  .lotw-cs-all-divider {
    display: none;
  }
}

/* Tablet Landscape & Desktop */
@media (min-width: 1024px) {
  .lotw-cs-workspace {
    grid-template-columns: calc(88px + env(safe-area-inset-left)) minmax(0, 1fr) calc(132px + env(safe-area-inset-right));
    grid-template-rows: minmax(0, 1fr);
  }

  .lotw-cs-tools-panel {
    grid-column: 1;
    grid-row: 1;
    flex-direction: column;
    justify-content: flex-start;
    gap: 14px;
    border-top: 0;
    border-right: 1px solid #E3D7C3;
    padding: 14px 8px max(12px, env(safe-area-inset-bottom)) max(8px, env(safe-area-inset-left));
    overflow-y: auto;
    overflow-x: hidden;
  }

  .lotw-cs-tools-group {
    flex-direction: column;
    width: 100%;
    gap: 8px;
  }

  .lotw-cs-tool-btn {
    width: 100%;
    min-width: 0;
    min-height: 54px;
    padding: 6px;
  }

  .lotw-cs-size-slot {
    flex-direction: column;
    justify-content: flex-start;
    min-width: 0;
    width: 100%;
    border-top: 2px solid rgba(43, 29, 20, 0.14);
    padding-top: 12px;
    gap: 8px;
  }

  .lotw-cs-size-caption {
    display: block;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: #5C4738;
    text-align: center;
    line-height: 1.15;
  }

  .lotw-cs-size-dots {
    flex-direction: column;
    gap: 8px;
  }

  .lotw-cs-active-color-name {
    display: none;
  }

  .lotw-cs-stage {
    grid-column: 2;
    grid-row: 1;
  }

  .lotw-cs-swatches-panel {
    grid-column: 3;
    grid-row: 1;
    flex-direction: column;
    border-top: 0;
    border-left: 1px solid #E3D7C3;
    padding: 12px max(6px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) 6px;
    overflow: hidden;
  }

  .lotw-cs-swatches-scroll-wrap {
    width: 100%;
    height: 100%;
    align-items: flex-start;
    justify-content: center;
  }

  .lotw-cs-swatches-scroll {
    display: grid;
    grid-template-columns: repeat(2, 42px);
    align-content: flex-start;
    justify-content: center;
    justify-items: center;
    gap: 12px 12px;
    height: 100%;
    width: 100%;
    overflow-x: hidden;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: rgba(43, 29, 20, 0.28) transparent;
    padding: 10px 8px 16px 8px;
  }
  .lotw-cs-swatches-scroll::-webkit-scrollbar {
    width: 6px;
  }
  .lotw-cs-swatches-scroll::-webkit-scrollbar-track {
    background: transparent;
    margin: 10px 0;
  }
  .lotw-cs-swatches-scroll::-webkit-scrollbar-thumb {
    background-color: rgba(43, 29, 20, 0.25);
    border-radius: 9999px;
  }
  .lotw-cs-swatches-scroll::-webkit-scrollbar-thumb:hover {
    background-color: rgba(43, 29, 20, 0.42);
  }

  .lotw-cs-all-colors-btn,
  .lotw-cs-all-divider {
    display: none;
  }
}

.lotw-cs-popover-grid {
  max-height: min(360px, 55dvh);
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: rgba(43, 29, 20, 0.28) transparent;
  padding: 6px;
}
.lotw-cs-popover-grid::-webkit-scrollbar {
  width: 6px;
}
.lotw-cs-popover-grid::-webkit-scrollbar-track {
  background: transparent;
  margin: 6px 0;
}
.lotw-cs-popover-grid::-webkit-scrollbar-thumb {
    background-color: rgba(43, 29, 20, 0.25);
    border-radius: 9999px;
}

.lotw-cs-paper {
  position: relative;
  border-radius: 16px;
  border: 2px solid #DDD0BA;
  background-color: #FFFFFF;
  box-shadow: 0 10px 28px rgba(43, 29, 20, 0.10);
  overflow: hidden;
  touch-action: none;
}

.lotw-cs-artwork-layer {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  transform-origin: center center;
  will-change: transform;
  touch-action: none;
}

.lotw-cs-tip-pill {
  transition: opacity 260ms ease, transform 260ms ease;
}
.lotw-cs-tip-pill--fading {
  opacity: 0;
  transform: translate(-50%, -6px);
  pointer-events: none;
}
@media (prefers-reduced-motion: reduce) {
  .lotw-cs-tip-pill {
    transition: none;
  }
}
`;

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function readPhoneTipDismissed() {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(PHONE_TIP_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function persistPhoneTipDismissed() {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(PHONE_TIP_STORAGE_KEY, '1');
    }
  } catch {
    // Ignore storage quota/privacy mode errors.
  }
}

function hexToRgba(hex) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
}

function hexToAlphaCss(hex, alpha) {
  const [r, g, b] = hexToRgba(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Reads the transparent 1600×1600 PNG ink layer into three precise masks:
 * - inkAlpha (0..255): raw PNG alpha channel
 * - hardInk (0/1): inkAlpha >= 64
 * - barrier (0/1): hardInk dilated 1px (4-connected) so acute diagonal corners
 *   (hair curls, scarf folds, dress pleats, animal spots) stay open for clean fills.
 */
function buildInkMasks(img) {
  const total = WORK_SIZE * WORK_SIZE;
  const off = document.createElement('canvas');
  off.width = WORK_SIZE;
  off.height = WORK_SIZE;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  ctx.clearRect(0, 0, WORK_SIZE, WORK_SIZE);
  ctx.drawImage(img, 0, 0, WORK_SIZE, WORK_SIZE);

  const data = ctx.getImageData(0, 0, WORK_SIZE, WORK_SIZE).data;
  const inkAlpha = new Uint8Array(total);
  const hardInk = new Uint8Array(total);

  for (let i = 0; i < total; i += 1) {
    const a = data[i * 4 + 3];
    inkAlpha[i] = a;
    if (a >= 64) {
      hardInk[i] = 1;
    }
  }

  // Dilate 1px (4-connected) to seal micro-gaps without pinching sharp diagonal bends
  const barrier = new Uint8Array(hardInk);
  for (let y = 0; y < WORK_SIZE; y += 1) {
    const row = y * WORK_SIZE;
    for (let x = 0; x < WORK_SIZE; x += 1) {
      const idx = row + x;
      if (!hardInk[idx]) {
        continue;
      }
      if (x > 0) {
        barrier[idx - 1] = 1;
      }
      if (x < WORK_SIZE - 1) {
        barrier[idx + 1] = 1;
      }
      if (y > 0) {
        barrier[idx - WORK_SIZE] = 1;
      }
      if (y < WORK_SIZE - 1) {
        barrier[idx + WORK_SIZE] = 1;
      }
    }
  }

  return { inkAlpha, hardInk, barrier };
}

function getPatchBytes(patch) {
  const beforeBytes = patch?.before?.data?.byteLength || 0;
  const afterBytes = patch?.after?.data?.byteLength || 0;
  return beforeBytes + afterBytes;
}

export default function ColoringStudioModule({
  unlockSticker,
  onProgressChanged,
  locale,
  t: tProp,
}) {
  const { t } = resolvePlayLearnI18n(locale, tProp);
  const [progress, setProgress] = useState(() => stripLegacyJpegPreviews());
  const [paintPreviewUrls, setPaintPreviewUrls] = useState({});
  const [activeSheetId, setActiveSheetId] = useState(null);
  const [tool, setTool] = useState('fill'); // 'fill' | 'brush' | 'eraser'
  const [color, setColor] = useState(
    () => STORYBOOK_PALETTE.find((s) => s.hex === '#E09F3E')?.hex || STORYBOOK_PALETTE[0].hex,
  );
  const [brushSize, setBrushSize] = useState(BRUSH_SIZES[1].px);
  const [clearArmed, setClearArmed] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [autoSaveState, setAutoSaveState] = useState('idle'); // 'idle' | 'saving' | 'saved'
  const [historyLen, setHistoryLen] = useState(0);
  const [redoLen, setRedoLen] = useState(0);
  const [sheetReady, setSheetReady] = useState(false);
  const [cursorState, setCursorState] = useState({ visible: false, x: 0, y: 0, scale: 1 });
  const [colorPopoverOpen, setColorPopoverOpen] = useState(false);
  const [paperSize, setPaperSize] = useState(320);
  const [view, setView] = useState({ zoom: 1, tx: 0, ty: 0 });
  const [panMode, setPanMode] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [phoneTipDismissed, setPhoneTipDismissed] = useState(() => readPhoneTipDismissed());
  const [phoneTipFading, setPhoneTipFading] = useState(false);

  const stageRef = useRef(null);
  const paperFrameRef = useRef(null);
  const paintCanvasRef = useRef(null);
  const inkImageRef = useRef(null);
  const inkMasksRef = useRef(null);

  const undoStackRef = useRef([]);
  const redoStackRef = useRef([]);
  const hasDrawnRef = useRef(false);
  const dirtySaveRef = useRef(false);
  const autoSaveTimerRef = useRef(null);
  const activeSheetIdRef = useRef(null);
  const sheetReadyRef = useRef(false);
  const paintPreviewUrlsRef = useRef({});
  const saveSeqRef = useRef({});

  const drawingRef = useRef(false);
  const strokePointerIdRef = useRef(null);
  const lastPointRef = useRef(null);
  const preStrokeSnapshotRef = useRef(null);
  const strokeBoundsRef = useRef(null);
  const pendingTouchFillRef = useRef(null);

  const touchPointersRef = useRef(new Map());
  const gestureActiveRef = useRef(false);
  const pinchRef = useRef(null);
  const panDragRef = useRef(null);
  const spaceHeldRef = useRef(false);
  const viewRef = useRef({ zoom: 1, tx: 0, ty: 0 });
  const paperSizeRef = useRef(320);
  const tipFadeTimerRef = useRef(null);

  const getSheetText = (sheet) => ({
    title: t(`play.coloring.sheets.${sheet.id}.title`),
    scripture: t(`play.coloring.sheets.${sheet.id}.scripture`),
  });
  const getColorName = (hex) => {
    const key = String(hex || '').replace('#', '').toLowerCase();
    return t(`play.coloring.colors.${key}`);
  };
  const activeSheet = COLORING_SHEETS.find((s) => s.id === activeSheetId) || null;
  const activeSheetText = activeSheet ? getSheetText(activeSheet) : null;
  const activeColorMeta = STORYBOOK_PALETTE.find((s) => s.hex === color) || STORYBOOK_PALETTE[0];
  const activeColorName = getColorName(activeColorMeta.hex);
  activeSheetIdRef.current = activeSheetId;
  sheetReadyRef.current = sheetReady;

  const updateView = useCallback((nextView) => {
    viewRef.current = nextView;
    setView(nextView);
    if (nextView.zoom <= 1.05) {
      setPanMode(false);
    }
  }, []);

  const clampPan = useCallback((tx, ty, zoom) => {
    const size = paperSizeRef.current;
    const maxPan = Math.max(0, (size * (zoom - 1)) / 2);
    return {
      tx: clamp(tx, -maxPan, maxPan),
      ty: clamp(ty, -maxPan, maxPan),
    };
  }, []);

  const resetView = useCallback(() => {
    setPanMode(false);
    setIsPanning(false);
    panDragRef.current = null;
    updateView({ zoom: 1, tx: 0, ty: 0 });
  }, [updateView]);

  const applyZoomAt = useCallback(
    (nextZoomRaw, anchorClientX = null, anchorClientY = null) => {
      const nextZoom = clamp(Math.round(nextZoomRaw * 100) / 100, MIN_ZOOM, MAX_ZOOM);
      if (nextZoom <= 1.01) {
        updateView({ zoom: 1, tx: 0, ty: 0 });
        return;
      }
      const prev = viewRef.current;
      const ratio = nextZoom / prev.zoom;
      let offsetX = 0;
      let offsetY = 0;
      if (anchorClientX !== null && anchorClientY !== null && paperFrameRef.current) {
        const frameRect = paperFrameRef.current.getBoundingClientRect();
        offsetX = anchorClientX - (frameRect.left + frameRect.width / 2);
        offsetY = anchorClientY - (frameRect.top + frameRect.height / 2);
      }
      const rawTx = (prev.tx - offsetX) * ratio + offsetX;
      const rawTy = (prev.ty - offsetY) * ratio + offsetY;
      const clamped = clampPan(rawTx, rawTy, nextZoom);
      updateView({ zoom: nextZoom, ...clamped });
    },
    [clampPan, updateView],
  );

  const handleZoomIn = useCallback(() => {
    const cur = viewRef.current.zoom;
    const next = ZOOM_STEPS.find((step) => step > cur + 0.04) ?? MAX_ZOOM;
    applyZoomAt(next);
  }, [applyZoomAt]);

  const handleZoomOut = useCallback(() => {
    const cur = viewRef.current.zoom;
    const prevSteps = [...ZOOM_STEPS].reverse();
    const next = prevSteps.find((step) => step < cur - 0.04) ?? MIN_ZOOM;
    applyZoomAt(next);
  }, [applyZoomAt]);

  const pushHistoryPatch = useCallback((patch) => {
    if (!patch || patch.w <= 0 || patch.h <= 0) {
      return;
    }
    undoStackRef.current.push(patch);
    while (undoStackRef.current.length > MAX_HISTORY) {
      undoStackRef.current.shift();
    }
    let totalBytes = 0;
    for (let i = 0; i < undoStackRef.current.length; i += 1) {
      totalBytes += getPatchBytes(undoStackRef.current[i]);
    }
    while (undoStackRef.current.length > 1 && totalBytes > MAX_HISTORY_BYTES) {
      const removed = undoStackRef.current.shift();
      totalBytes -= getPatchBytes(removed);
    }
    redoStackRef.current = [];
    setHistoryLen(undoStackRef.current.length);
    setRedoLen(0);
  }, []);

  const expandStrokeBounds = useCallback((pt) => {
    const pad = Math.ceil(brushSize / 2) + 2;
    const minX = clamp(Math.floor(pt.x - pad), 0, WORK_SIZE - 1);
    const minY = clamp(Math.floor(pt.y - pad), 0, WORK_SIZE - 1);
    const maxX = clamp(Math.ceil(pt.x + pad), 0, WORK_SIZE - 1);
    const maxY = clamp(Math.ceil(pt.y + pad), 0, WORK_SIZE - 1);
    const b = strokeBoundsRef.current;
    if (!b) {
      strokeBoundsRef.current = { minX, minY, maxX, maxY };
    } else {
      if (minX < b.minX) b.minX = minX;
      if (minY < b.minY) b.minY = minY;
      if (maxX > b.maxX) b.maxX = maxX;
      if (maxY > b.maxY) b.maxY = maxY;
    }
  }, [brushSize]);

  const revokeObjectUrlIfBlob = useCallback((url) => {
    if (typeof url === 'string' && url.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // Ignore revoke errors.
      }
    }
  }, []);

  const setSheetPreviewUrl = useCallback(
    (sheetId, nextUrl) => {
      setPaintPreviewUrls((prev) => {
        const oldUrl = prev[sheetId];
        if (oldUrl && oldUrl !== nextUrl) {
          revokeObjectUrlIfBlob(oldUrl);
        }
        const next = { ...prev };
        if (nextUrl) {
          next[sheetId] = nextUrl;
        } else {
          delete next[sheetId];
        }
        paintPreviewUrlsRef.current = next;
        return next;
      });
    },
    [revokeObjectUrlIfBlob],
  );

  // Hydrate crisp transparent paint-only previews from IndexedDB on mount
  useEffect(() => {
    let cancelled = false;
    idbGetAllPaintLayers().then((records) => {
      if (cancelled) {
        return;
      }
      const nextMap = {};
      for (const rec of records) {
        if (rec?.sheetId && rec?.blob instanceof Blob && Number(rec.artVersion || 0) >= 2) {
          try {
            nextMap[rec.sheetId] = URL.createObjectURL(rec.blob);
          } catch {
            // Ignore object URL errors.
          }
        }
      }
      // Fall back to paint-only PNG strings from localStorage if no IDB entry exists
      const fallbackProgress = stripLegacyJpegPreviews();
      for (const [sheetId, dataUrl] of Object.entries(fallbackProgress.previews || {})) {
        if (!nextMap[sheetId] && isValidPaintOnlyPreview(dataUrl)) {
          nextMap[sheetId] = dataUrl;
        }
      }
      setPaintPreviewUrls((prev) => {
        for (const oldUrl of Object.values(prev)) {
          revokeObjectUrlIfBlob(oldUrl);
        }
        paintPreviewUrlsRef.current = nextMap;
        return nextMap;
      });
      setProgress(fallbackProgress);
    });

    return () => {
      cancelled = true;
      for (const oldUrl of Object.values(paintPreviewUrlsRef.current)) {
        revokeObjectUrlIfBlob(oldUrl);
      }
      paintPreviewUrlsRef.current = {};
    };
  }, [revokeObjectUrlIfBlob]);

  const clearSavedArtwork = useCallback(
    async (sheetId) => {
      saveSeqRef.current[sheetId] = (saveSeqRef.current[sheetId] || 0) + 1;
      await idbDeletePaintLayer(sheetId);
      setSheetPreviewUrl(sheetId, null);

      const current = stripLegacyJpegPreviews();
      const nextIds = current.completedIds.filter((id) => id !== sheetId);
      const nextPreviews = { ...current.previews };
      delete nextPreviews[sheetId];
      writeJsonStorage(PLAY_LEARN_PROGRESS_KEYS.COLORING_STUDIO, {
        completedIds: nextIds,
        previews: nextPreviews,
        previewVersion: COLORING_PREVIEW_VERSION,
      });

      setProgress({ completedIds: nextIds, previews: nextPreviews });
      if (typeof onProgressChanged === 'function') {
        onProgressChanged();
      }
      dirtySaveRef.current = false;
      hasDrawnRef.current = false;
      setAutoSaveState('idle');
    },
    [onProgressChanged, setSheetPreviewUrl],
  );

  const saveArtworkToStorage = useCallback(
    async (sheetId) => {
      const paintCanvas = paintCanvasRef.current;
      if (!paintCanvas) {
        return;
      }

      const seq = (saveSeqRef.current[sheetId] || 0) + 1;
      saveSeqRef.current[sheetId] = seq;

      const { canvas: transparentCanvas, hasPaint } = extractTransparentPaintCanvas(
        paintCanvas,
        WORK_SIZE,
      );

      if (!hasPaint) {
        await clearSavedArtwork(sheetId);
        return;
      }

      let blob = null;
      try {
        blob = await new Promise((resolve) => transparentCanvas.toBlob(resolve, 'image/png'));
      } catch {
        blob = null;
      }

      if (saveSeqRef.current[sheetId] !== seq) {
        return;
      }

      let storedInIdb = false;
      if (blob) {
        try {
          const objectUrl = URL.createObjectURL(blob);
          setSheetPreviewUrl(sheetId, objectUrl);
        } catch {
          // Ignore preview object URL errors.
        }
        storedInIdb = await idbPutPaintLayer({
          sheetId,
          blob,
          width: WORK_SIZE,
          height: WORK_SIZE,
          artVersion: 2,
          updatedAt: Date.now(),
        });
      }

      if (saveSeqRef.current[sheetId] !== seq) {
        return;
      }

      const current = stripLegacyJpegPreviews();
      const nextIds = Array.from(new Set([...current.completedIds, sheetId]));
      const nextPreviews = { ...current.previews };

      if (storedInIdb) {
        // Keep localStorage lean once the crisp PNG layer is stored safely in IndexedDB
        delete nextPreviews[sheetId];
        writeJsonStorage(PLAY_LEARN_PROGRESS_KEYS.COLORING_STUDIO, {
          completedIds: nextIds,
          previews: nextPreviews,
          previewVersion: COLORING_PREVIEW_VERSION,
        });
      } else {
        // Safe localStorage fallback (paint-only PNG, no baked ink lines)
        let fallbackDataUrl = null;
        try {
          const fb = document.createElement('canvas');
          fb.width = FALLBACK_SAVE_SIZE;
          fb.height = FALLBACK_SAVE_SIZE;
          fb.getContext('2d').drawImage(transparentCanvas, 0, 0, FALLBACK_SAVE_SIZE, FALLBACK_SAVE_SIZE);
          const candidate = fb.toDataURL('image/png');
          if (isValidPaintOnlyPreview(candidate)) {
            fallbackDataUrl = candidate;
            nextPreviews[sheetId] = candidate;
            setSheetPreviewUrl(sheetId, candidate);
          }
        } catch {
          fallbackDataUrl = null;
        }
        const saved = writeJsonStorage(PLAY_LEARN_PROGRESS_KEYS.COLORING_STUDIO, {
          completedIds: nextIds,
          previews: nextPreviews,
          previewVersion: COLORING_PREVIEW_VERSION,
        });
        if (!saved) {
          // Quota tight: keep completion state without overflowing localStorage
          writeJsonStorage(PLAY_LEARN_PROGRESS_KEYS.COLORING_STUDIO, {
            completedIds: nextIds,
            previews: fallbackDataUrl ? { [sheetId]: fallbackDataUrl } : {},
            previewVersion: COLORING_PREVIEW_VERSION,
          });
        }
      }

      setProgress(stripLegacyJpegPreviews());
      evaluatePlayLearnStickerUnlocks(unlockSticker);
      if (typeof onProgressChanged === 'function') {
        onProgressChanged();
      }
      dirtySaveRef.current = false;
      setAutoSaveState('saved');
    },
    [clearSavedArtwork, onProgressChanged, setSheetPreviewUrl, unlockSticker],
  );

  const flushAutoSave = useCallback(() => {
    if (autoSaveTimerRef.current !== null) {
      window.clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
    const id = activeSheetIdRef.current;
    if (id && sheetReadyRef.current && dirtySaveRef.current) {
      return saveArtworkToStorage(id);
    }
    return Promise.resolve();
  }, [saveArtworkToStorage]);

  const scheduleAutoSave = useCallback(() => {
    hasDrawnRef.current = true;
    dirtySaveRef.current = true;
    setAutoSaveState('saving');
    if (autoSaveTimerRef.current !== null) {
      window.clearTimeout(autoSaveTimerRef.current);
    }
    autoSaveTimerRef.current = window.setTimeout(() => {
      autoSaveTimerRef.current = null;
      const id = activeSheetIdRef.current;
      if (id && sheetReadyRef.current && dirtySaveRef.current) {
        saveArtworkToStorage(id);
      }
    }, AUTOSAVE_DEBOUNCE_MS);
  }, [saveArtworkToStorage]);

  const handleCloseToGallery = useCallback(() => {
    flushAutoSave();
    setColorPopoverOpen(false);
    setClearArmed(false);
    setStatusMessage('');
    setAutoSaveState('idle');
    setActiveSheetId(null);
  }, [flushAutoSave]);

  const handleDismissPhoneTip = () => {
    persistPhoneTipDismissed();
    if (tipFadeTimerRef.current) {
      clearTimeout(tipFadeTimerRef.current);
    }
    setPhoneTipFading(true);
    tipFadeTimerRef.current = setTimeout(() => {
      setPhoneTipDismissed(true);
      setPhoneTipFading(false);
      tipFadeTimerRef.current = null;
    }, 260);
  };

  useEffect(() => {
    return () => {
      if (tipFadeTimerRef.current) {
        clearTimeout(tipFadeTimerRef.current);
      }
      if (autoSaveTimerRef.current !== null) {
        window.clearTimeout(autoSaveTimerRef.current);
        autoSaveTimerRef.current = null;
      }
    };
  }, []);

  // Immediate auto-save flush on tab hide / page exit
  useEffect(() => {
    if (!activeSheet) {
      return undefined;
    }
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushAutoSave();
      }
    };
    const onPageHide = () => {
      flushAutoSave();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, [activeSheet, flushAutoSave]);

  // Lock body scroll while the full-viewport Coloring Studio overlay is active
  useEffect(() => {
    if (!activeSheet || typeof document === 'undefined') {
      return undefined;
    }
    const prevOverflow = document.body.style.overflow;
    const prevOverscroll = document.body.style.overscrollBehavior;
    document.body.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';

    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.overscrollBehavior = prevOverscroll;
    };
  }, [activeSheet]);

  // Android hardware/gesture Back + desktop Escape & Space-to-pan handling
  useEffect(() => {
    if (!activeSheet) {
      return undefined;
    }

    const onBack = () => {
      if (colorPopoverOpen) {
        setColorPopoverOpen(false);
        return true;
      }
      handleCloseToGallery();
      return true;
    };

    const removeBack = pushBackHandler(onBack);

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onBack();
        return;
      }
      if (event.code === 'Space' && !event.repeat && viewRef.current.zoom > 1.01) {
        const tag = event.target?.tagName?.toLowerCase();
        if (tag !== 'input' && tag !== 'textarea' && tag !== 'button') {
          event.preventDefault();
          spaceHeldRef.current = true;
          setIsPanning(false);
        }
      }
    };
    const onKeyUp = (event) => {
      if (event.code === 'Space') {
        spaceHeldRef.current = false;
        panDragRef.current = null;
        setIsPanning(false);
      }
    };
    const onBlur = () => {
      spaceHeldRef.current = false;
      panDragRef.current = null;
      setIsPanning(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    return () => {
      removeBack();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      spaceHeldRef.current = false;
    };
  }, [activeSheet, colorPopoverOpen, handleCloseToGallery]);

  // Desktop mouse-wheel zoom centered on pointer inside the stage
  useEffect(() => {
    if (!activeSheet) {
      return undefined;
    }
    const stageEl = stageRef.current;
    if (!stageEl) {
      return undefined;
    }
    const onWheel = (event) => {
      if (event.target.closest?.('[data-cs-stage-ui="true"]')) {
        return;
      }
      event.preventDefault();
      const factor = event.deltaY < 0 ? 1.18 : 1 / 1.18;
      applyZoomAt(viewRef.current.zoom * factor, event.clientX, event.clientY);
    };
    stageEl.addEventListener('wheel', onWheel, { passive: false });
    return () => stageEl.removeEventListener('wheel', onWheel);
  }, [activeSheet, applyZoomAt]);

  // Measure the central stage so the square art paper always fills maximum available space
  useEffect(() => {
    if (!activeSheet) {
      return undefined;
    }
    const stageEl = stageRef.current;
    if (!stageEl) {
      return undefined;
    }

    const updateSize = () => {
      const rect = stageEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        return;
      }
      const pad = Math.min(rect.width, rect.height) < 420 ? 12 : 20;
      const nextSize = Math.max(160, Math.floor(Math.min(rect.width - pad, rect.height - pad)));
      paperSizeRef.current = nextSize;
      setPaperSize(nextSize);
      if (viewRef.current.zoom > 1.001) {
        const clamped = clampPan(viewRef.current.tx, viewRef.current.ty, viewRef.current.zoom);
        if (clamped.tx !== viewRef.current.tx || clamped.ty !== viewRef.current.ty) {
          updateView({ zoom: viewRef.current.zoom, ...clamped });
        }
      }
    };

    updateSize();

    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(updateSize);
      ro.observe(stageEl);
      return () => ro.disconnect();
    }

    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, [activeSheet, clampPan, updateView]);

  // Load selected transparent 1600×1600 PNG ink sheet and build the flood-fill barrier mask once
  useEffect(() => {
    if (!activeSheet) {
      return undefined;
    }

    let cancelled = false;
    if (autoSaveTimerRef.current !== null) {
      window.clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
    dirtySaveRef.current = false;
    setAutoSaveState('idle');
    setSheetReady(false);
    setCursorState((prev) => (prev.visible ? { ...prev, visible: false } : prev));
    setClearArmed(false);
    setStatusMessage('');
    setColorPopoverOpen(false);
    resetView();
    undoStackRef.current = [];
    redoStackRef.current = [];
    hasDrawnRef.current = false;
    drawingRef.current = false;
    strokePointerIdRef.current = null;
    preStrokeSnapshotRef.current = null;
    pendingTouchFillRef.current = null;
    touchPointersRef.current.clear();
    gestureActiveRef.current = false;
    pinchRef.current = null;
    inkImageRef.current = null;
    inkMasksRef.current = null;
    strokeBoundsRef.current = null;
    setHistoryLen(0);
    setRedoLen(0);

    const paintCanvas = paintCanvasRef.current;
    if (!paintCanvas) {
      return undefined;
    }

    const pctx = paintCanvas.getContext('2d', { willReadFrequently: true });
    pctx.fillStyle = '#FFFFFF';
    pctx.fillRect(0, 0, WORK_SIZE, WORK_SIZE);

    const sheetId = activeSheet.id;
    const inkUrl = getVersionedSheetUrl(activeSheet.sheetPath);

    const loadSavedPaintSrc = async () => {
      const idbRecord = await idbGetPaintLayer(sheetId);
      if (idbRecord?.blob instanceof Blob && Number(idbRecord.artVersion || 0) >= 2) {
        return { src: URL.createObjectURL(idbRecord.blob), isBlob: true };
      }
      const fallback = stripLegacyJpegPreviews().previews?.[sheetId];
      if (isValidPaintOnlyPreview(fallback)) {
        return { src: fallback, isBlob: false };
      }
      return null;
    };

    Promise.all([loadImageFromSrc(inkUrl), loadSavedPaintSrc().catch(() => null)])
      .then(async ([inkImg, savedPaint]) => {
        if (cancelled) {
          if (savedPaint?.isBlob) {
            revokeObjectUrlIfBlob(savedPaint.src);
          }
          return;
        }

        let restored = false;
        if (savedPaint?.src) {
          try {
            const paintImg = await loadImageFromSrc(savedPaint.src);
            if (!cancelled) {
              pctx.fillStyle = '#FFFFFF';
              pctx.fillRect(0, 0, WORK_SIZE, WORK_SIZE);
              pctx.drawImage(paintImg, 0, 0, WORK_SIZE, WORK_SIZE);
              restored = true;
            }
          } catch {
            // Keep fresh white paper if saved blob cannot be decoded.
          } finally {
            if (savedPaint.isBlob) {
              revokeObjectUrlIfBlob(savedPaint.src);
            }
          }
        }

        if (cancelled) {
          return;
        }
        inkMasksRef.current = buildInkMasks(inkImg);
        inkImageRef.current = inkImg;
        if (restored) {
          hasDrawnRef.current = true;
          setAutoSaveState('saved');
        }
        setSheetReady(true);
      })
      .catch(() => {
        // Leave loading state harmless if PNG sheet fails unexpectedly.
      });

    return () => {
      cancelled = true;
    };
  }, [activeSheet, resetView, revokeObjectUrlIfBlob]);

  const getCanvasPointFromClient = (clientX, clientY, allowClamp = true) => {
    const canvas = paintCanvasRef.current;
    const frameEl = paperFrameRef.current;
    if (!canvas || !frameEl) {
      return null;
    }
    const rect = canvas.getBoundingClientRect();
    const frameRect = frameEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return null;
    }
    const insideFrame =
      clientX >= frameRect.left &&
      clientX <= frameRect.right &&
      clientY >= frameRect.top &&
      clientY <= frameRect.bottom;
    const insideCanvas =
      clientX >= rect.left &&
      clientX <= rect.right &&
      clientY >= rect.top &&
      clientY <= rect.bottom;
    if (!allowClamp && (!insideFrame || !insideCanvas)) {
      return null;
    }
    const rawX = ((clientX - rect.left) / rect.width) * WORK_SIZE;
    const rawY = ((clientY - rect.top) / rect.height) * WORK_SIZE;
    return {
      x: Math.max(0, Math.min(WORK_SIZE - 1, Math.floor(rawX))),
      y: Math.max(0, Math.min(WORK_SIZE - 1, Math.floor(rawY))),
    };
  };

  const runFloodFill = (startX, startY, fillHex) => {
    const canvas = paintCanvasRef.current;
    const masks = inkMasksRef.current;
    if (!canvas || !masks || !activeSheet) {
      return;
    }

    const { inkAlpha, barrier } = masks;
    const total = WORK_SIZE * WORK_SIZE;
    const seedIdx = startY * WORK_SIZE + startX;
    if (barrier[seedIdx] === 1) {
      return;
    }

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const imgData = ctx.getImageData(0, 0, WORK_SIZE, WORK_SIZE);
    const pixels = imgData.data;
    const [fr, fg, fb, fa] = hexToRgba(fillHex);

    const sp4 = seedIdx * 4;
    const tr = pixels[sp4];
    const tg = pixels[sp4 + 1];
    const tb = pixels[sp4 + 2];

    if (Math.abs(tr - fr) < 4 && Math.abs(tg - fg) < 4 && Math.abs(tb - fb) < 4) {
      return;
    }

    const isTargetMatch = (idx) => {
      const p = idx * 4;
      return (
        Math.abs(pixels[p] - tr) <= 8 &&
        Math.abs(pixels[p + 1] - tg) <= 8 &&
        Math.abs(pixels[p + 2] - tb) <= 8
      );
    };

    const isWhiteOrTarget = (idx) => {
      const p = idx * 4;
      const r = pixels[p];
      const g = pixels[p + 1];
      const b = pixels[p + 2];
      const isWhite = r >= 242 && g >= 242 && b >= 242;
      return isWhite || isTargetMatch(idx);
    };

    // Pass 1: Strict BFS bounded by 1px 8-connected barrier mask
    const filledMask = new Uint8Array(total);
    const filledList = [];
    const stack = new Int32Array(total);
    let sp = 0;

    stack[sp++] = seedIdx;
    filledMask[seedIdx] = 1;

    let minX = startX;
    let maxX = startX;
    let minY = startY;
    let maxY = startY;

    const trackBounds = (x, y) => {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    };

    while (sp > 0) {
      const idx = stack[--sp];
      filledList.push(idx);
      const x = idx % WORK_SIZE;
      const y = (idx - x) / WORK_SIZE;
      trackBounds(x, y);

      if (x > 0) {
        const n = idx - 1;
        if (!filledMask[n] && !barrier[n] && isTargetMatch(n)) {
          filledMask[n] = 1;
          stack[sp++] = n;
        }
      }
      if (x < WORK_SIZE - 1) {
        const n = idx + 1;
        if (!filledMask[n] && !barrier[n] && isTargetMatch(n)) {
          filledMask[n] = 1;
          stack[sp++] = n;
        }
      }
      if (y > 0) {
        const n = idx - WORK_SIZE;
        if (!filledMask[n] && !barrier[n] && isTargetMatch(n)) {
          filledMask[n] = 1;
          stack[sp++] = n;
        }
      }
      if (y < WORK_SIZE - 1) {
        const n = idx + WORK_SIZE;
        if (!filledMask[n] && !barrier[n] && isTargetMatch(n)) {
          filledMask[n] = 1;
          stack[sp++] = n;
        }
      }
    }

    // Pass 2 (Bleed Step 1): Close the 1px moat (8-connected) into barrier === 1 OR inkAlpha >= 16 ONLY.
    // Never chains across open inkAlpha === 0 pixels so paint can never escape into another white region.
    const step1Mask = new Uint8Array(total);
    const bleedList = [];
    let currentWave = [];

    for (let i = 0; i < filledList.length; i += 1) {
      const idx = filledList[i];
      const x = idx % WORK_SIZE;
      const y = (idx - x) / WORK_SIZE;
      const x0 = x > 0 ? x - 1 : x;
      const x1 = x < WORK_SIZE - 1 ? x + 1 : x;
      const y0 = y > 0 ? y - 1 : y;
      const y1 = y < WORK_SIZE - 1 ? y + 1 : y;

      for (let ny = y0; ny <= y1; ny += 1) {
        const row = ny * WORK_SIZE;
        for (let nx = x0; nx <= x1; nx += 1) {
          const n = row + nx;
          if (filledMask[n] || step1Mask[n]) {
            continue;
          }
          if (!barrier[n] && inkAlpha[n] < 16) {
            continue;
          }
          // Protect adjacent visible painted interiors; always allow painting under inkAlpha >= 64
          if (inkAlpha[n] < 64 && !isWhiteOrTarget(n)) {
            continue;
          }
          step1Mask[n] = 1;
          bleedList.push(n);
          trackBounds(nx, ny);
          if (inkAlpha[n] >= 32) {
            currentWave.push(n);
          }
        }
      }
    }

    // Pass 3 (Bleed Step 2): Expand 2 more pixels strictly under SVG ink (inkAlpha >= 64).
    const step2Mask = new Uint8Array(total);
    for (let wave = 0; wave < 2; wave += 1) {
      const nextWave = [];
      for (let i = 0; i < currentWave.length; i += 1) {
        const idx = currentWave[i];
        const x = idx % WORK_SIZE;
        const y = (idx - x) / WORK_SIZE;
        const x0 = x > 0 ? x - 1 : x;
        const x1 = x < WORK_SIZE - 1 ? x + 1 : x;
        const y0 = y > 0 ? y - 1 : y;
        const y1 = y < WORK_SIZE - 1 ? y + 1 : y;

        for (let ny = y0; ny <= y1; ny += 1) {
          const row = ny * WORK_SIZE;
          for (let nx = x0; nx <= x1; nx += 1) {
            const n = row + nx;
            if (filledMask[n] || step1Mask[n] || step2Mask[n]) {
              continue;
            }
            if (inkAlpha[n] < 64) {
              continue;
            }
            step2Mask[n] = 1;
            bleedList.push(n);
            trackBounds(nx, ny);
            nextWave.push(n);
          }
        }
      }
      currentWave = nextWave;
      if (currentWave.length === 0) {
        break;
      }
    }

    // Pass 4 (Corner-sliver cleanup): Close isolated 1px–3px white wedges completely
    // pinched between the new fill/bleed and inkAlpha >= 64 strokes (e.g., hair/leaf tips).
    const sliverMask = new Uint8Array(total);
    const isCovered = (n) => filledMask[n] || step1Mask[n] || step2Mask[n] || sliverMask[n] || inkAlpha[n] >= 64;
    for (let i = 0; i < filledList.length; i += 1) {
      const idx = filledList[i];
      const x = idx % WORK_SIZE;
      const y = (idx - x) / WORK_SIZE;
      const x0 = x > 0 ? x - 1 : x;
      const x1 = x < WORK_SIZE - 1 ? x + 1 : x;
      const y0 = y > 0 ? y - 1 : y;
      const y1 = y < WORK_SIZE - 1 ? y + 1 : y;

      for (let ny = y0; ny <= y1; ny += 1) {
        const row = ny * WORK_SIZE;
        for (let nx = x0; nx <= x1; nx += 1) {
          const seed = row + nx;
          if (isCovered(seed) || !isWhiteOrTarget(seed)) {
            continue;
          }
          const pocket = [seed];
          const seen = new Set([seed]);
          let escaped = false;
          for (let q = 0; q < pocket.length; q += 1) {
            const cur = pocket[q];
            const cx = cur % WORK_SIZE;
            const cy = (cur - cx) / WORK_SIZE;
            const nb = [];
            if (cx > 0) nb.push(cur - 1);
            if (cx < WORK_SIZE - 1) nb.push(cur + 1);
            if (cy > 0) nb.push(cur - WORK_SIZE);
            if (cy < WORK_SIZE - 1) nb.push(cur + WORK_SIZE);
            for (let k = 0; k < nb.length; k += 1) {
              const nn = nb[k];
              if (seen.has(nn) || isCovered(nn)) {
                continue;
              }
              if (pocket.length >= 3 || !isWhiteOrTarget(nn)) {
                escaped = true;
                break;
              }
              seen.add(nn);
              pocket.push(nn);
            }
            if (escaped) {
              break;
            }
          }
          if (!escaped) {
            for (let q = 0; q < pocket.length; q += 1) {
              const sn = pocket[q];
              sliverMask[sn] = 1;
              bleedList.push(sn);
              const sx = sn % WORK_SIZE;
              const sy = (sn - sx) / WORK_SIZE;
              trackBounds(sx, sy);
            }
          }
        }
      }
    }

    // Extract compact dirty-rect before applying paint
    const dirtyX = minX;
    const dirtyY = minY;
    const dirtyW = maxX - minX + 1;
    const dirtyH = maxY - minY + 1;

    let before = null;
    try {
      before = ctx.getImageData(dirtyX, dirtyY, dirtyW, dirtyH);
    } catch {
      before = null;
    }

    for (let i = 0; i < filledList.length; i += 1) {
      const p = filledList[i] * 4;
      pixels[p] = fr;
      pixels[p + 1] = fg;
      pixels[p + 2] = fb;
      pixels[p + 3] = fa;
    }
    for (let i = 0; i < bleedList.length; i += 1) {
      const p = bleedList[i] * 4;
      pixels[p] = fr;
      pixels[p + 1] = fg;
      pixels[p + 2] = fb;
      pixels[p + 3] = fa;
    }

    ctx.putImageData(imgData, 0, 0, dirtyX, dirtyY, dirtyW, dirtyH);

    if (before) {
      try {
        const after = ctx.getImageData(dirtyX, dirtyY, dirtyW, dirtyH);
        pushHistoryPatch({ x: dirtyX, y: dirtyY, w: dirtyW, h: dirtyH, before, after });
      } catch {
        // Ignore history capture on extremely memory-constrained devices.
      }
    }

    scheduleAutoSave();
  };

  const cancelActiveStrokeForGesture = () => {
    pendingTouchFillRef.current = null;
    if (!drawingRef.current) {
      return;
    }
    const canvas = paintCanvasRef.current;
    const snap = preStrokeSnapshotRef.current;
    if (canvas && snap) {
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx?.putImageData(snap, 0, 0);
    }
    drawingRef.current = false;
    strokePointerIdRef.current = null;
    lastPointRef.current = null;
    preStrokeSnapshotRef.current = null;
    strokeBoundsRef.current = null;
  };

  const getPinchMetrics = () => {
    const pts = Array.from(touchPointersRef.current.values());
    if (pts.length < 2) {
      return null;
    }
    const [a, b] = pts;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    return {
      dist: Math.hypot(dx, dy),
      midX: (a.x + b.x) / 2,
      midY: (a.y + b.y) / 2,
    };
  };

  const updateCursorFromEvent = (event) => {
    if (
      panMode ||
      spaceHeldRef.current ||
      (event.pointerType !== 'mouse' && event.pointerType !== 'pen')
    ) {
      setCursorState((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    const stageEl = stageRef.current;
    const frameEl = paperFrameRef.current;
    const canvas = paintCanvasRef.current;
    if (!stageEl || !frameEl || !canvas) {
      return;
    }
    const canvasRect = canvas.getBoundingClientRect();
    const frameRect = frameEl.getBoundingClientRect();
    const stageRect = stageEl.getBoundingClientRect();
    if (canvasRect.width <= 0 || canvasRect.height <= 0) {
      return;
    }
    const insideFrame =
      event.clientX >= frameRect.left &&
      event.clientX <= frameRect.right &&
      event.clientY >= frameRect.top &&
      event.clientY <= frameRect.bottom;
    const insideCanvas =
      event.clientX >= canvasRect.left &&
      event.clientX <= canvasRect.right &&
      event.clientY >= canvasRect.top &&
      event.clientY <= canvasRect.bottom;
    if (!insideFrame || !insideCanvas) {
      setCursorState((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    setCursorState({
      visible: true,
      x: event.clientX - stageRect.left,
      y: event.clientY - stageRect.top,
      scale: canvasRect.width / WORK_SIZE,
    });
  };

  const hideCursor = () => {
    setCursorState((prev) => (prev.visible ? { ...prev, visible: false } : prev));
  };

  const beginStrokeAt = (pt, pointerId) => {
    const ctx = paintCanvasRef.current?.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      return;
    }
    try {
      preStrokeSnapshotRef.current = ctx.getImageData(0, 0, WORK_SIZE, WORK_SIZE);
    } catch {
      preStrokeSnapshotRef.current = null;
    }
    strokeBoundsRef.current = null;
    expandStrokeBounds(pt);
    drawingRef.current = true;
    strokePointerIdRef.current = pointerId;
    lastPointRef.current = pt;

    ctx.fillStyle = tool === 'eraser' ? '#FFFFFF' : color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, brushSize / 2, 0, Math.PI * 2);
    ctx.fill();
  };

  const handleStagePointerDown = (event) => {
    if (!sheetReady || !activeSheet) {
      return;
    }
    if (event.target.closest?.('[data-cs-stage-ui="true"]')) {
      return;
    }

    if (colorPopoverOpen) {
      setColorPopoverOpen(false);
    }
    setClearArmed(false);
    setStatusMessage('');

    const startSinglePan = () => {
      hideCursor();
      event.currentTarget.setPointerCapture?.(event.pointerId);
      panDragRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        startTx: viewRef.current.tx,
        startTy: viewRef.current.ty,
      };
      setIsPanning(true);
    };

    if (event.pointerType === 'touch') {
      hideCursor();
      event.currentTarget.setPointerCapture?.(event.pointerId);
      touchPointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

      if (touchPointersRef.current.size >= 2) {
        cancelActiveStrokeForGesture();
        panDragRef.current = null;
        setIsPanning(false);
        gestureActiveRef.current = true;
        const metrics = getPinchMetrics();
        const frameRect = paperFrameRef.current?.getBoundingClientRect();
        if (metrics && frameRect) {
          pinchRef.current = {
            startDist: Math.max(12, metrics.dist),
            startMidX: metrics.midX,
            startMidY: metrics.midY,
            startZoom: viewRef.current.zoom,
            startTx: viewRef.current.tx,
            startTy: viewRef.current.ty,
            centerX: frameRect.left + frameRect.width / 2,
            centerY: frameRect.top + frameRect.height / 2,
          };
        }
        return;
      }

      if (gestureActiveRef.current) {
        return;
      }

      if (panMode && viewRef.current.zoom > 1.01) {
        startSinglePan();
        return;
      }

      const pt = getCanvasPointFromClient(event.clientX, event.clientY, false);
      if (!pt) {
        return;
      }

      if (tool === 'fill') {
        pendingTouchFillRef.current = { pointerId: event.pointerId, pt };
        return;
      }

      beginStrokeAt(pt, event.pointerId);
      return;
    }

    // Mouse or S-Pen
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return;
    }
    if ((panMode || spaceHeldRef.current) && viewRef.current.zoom > 1.01) {
      startSinglePan();
      return;
    }
    updateCursorFromEvent(event);
    const pt = getCanvasPointFromClient(event.clientX, event.clientY, false);
    if (!pt) {
      return;
    }
    if (tool === 'fill') {
      runFloodFill(pt.x, pt.y, color);
      return;
    }
    event.currentTarget.setPointerCapture?.(event.pointerId);
    beginStrokeAt(pt, event.pointerId);
  };

  const handleStagePointerMove = (event) => {
    if (panDragRef.current && panDragRef.current.pointerId === event.pointerId) {
      const dx = event.clientX - panDragRef.current.startX;
      const dy = event.clientY - panDragRef.current.startY;
      const clamped = clampPan(
        panDragRef.current.startTx + dx,
        panDragRef.current.startTy + dy,
        viewRef.current.zoom,
      );
      updateView({ zoom: viewRef.current.zoom, ...clamped });
      return;
    }

    if (event.pointerType === 'touch') {
      if (touchPointersRef.current.has(event.pointerId)) {
        touchPointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
      }

      if (gestureActiveRef.current) {
        const pinch = pinchRef.current;
        const metrics = getPinchMetrics();
        if (pinch && metrics) {
          const rawZoom = pinch.startZoom * (metrics.dist / pinch.startDist);
          const nextZoom = clamp(rawZoom, MIN_ZOOM, MAX_ZOOM);
          if (nextZoom <= 1.01) {
            updateView({ zoom: 1, tx: 0, ty: 0 });
          } else {
            const ratio = nextZoom / pinch.startZoom;
            const offsetX = pinch.startMidX - pinch.centerX;
            const offsetY = pinch.startMidY - pinch.centerY;
            const dx = metrics.midX - pinch.startMidX;
            const dy = metrics.midY - pinch.startMidY;
            const rawTx = (pinch.startTx - offsetX) * ratio + offsetX + dx;
            const rawTy = (pinch.startTy - offsetY) * ratio + offsetY + dy;
            const clamped = clampPan(rawTx, rawTy, nextZoom);
            updateView({ zoom: nextZoom, ...clamped });
          }
        }
        return;
      }

      if (pendingTouchFillRef.current?.pointerId === event.pointerId) {
        const updatedPt = getCanvasPointFromClient(event.clientX, event.clientY, false);
        if (updatedPt) {
          pendingTouchFillRef.current.pt = updatedPt;
        }
        return;
      }
    } else {
      updateCursorFromEvent(event);
    }

    if (!drawingRef.current || strokePointerIdRef.current !== event.pointerId || !lastPointRef.current) {
      return;
    }
    const pt = getCanvasPointFromClient(event.clientX, event.clientY, true);
    if (!pt) {
      return;
    }
    const ctx = paintCanvasRef.current?.getContext('2d');
    if (!ctx) {
      return;
    }
    ctx.strokeStyle = tool === 'eraser' ? '#FFFFFF' : color;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    expandStrokeBounds(pt);
    lastPointRef.current = pt;
  };

  const handleStagePointerUp = (event, cancelled = false) => {
    if (panDragRef.current && panDragRef.current.pointerId === event.pointerId) {
      panDragRef.current = null;
      setIsPanning(false);
    }

    if (event.pointerType === 'touch') {
      touchPointersRef.current.delete(event.pointerId);

      if (gestureActiveRef.current) {
        if (touchPointersRef.current.size < 2) {
          pinchRef.current = null;
        }
        if (touchPointersRef.current.size === 0) {
          gestureActiveRef.current = false;
        }
        return;
      }

      if (pendingTouchFillRef.current?.pointerId === event.pointerId) {
        const { pt } = pendingTouchFillRef.current;
        pendingTouchFillRef.current = null;
        if (!cancelled && pt) {
          runFloodFill(pt.x, pt.y, color);
        }
        return;
      }
    }

    if (!drawingRef.current || strokePointerIdRef.current !== event.pointerId) {
      return;
    }
    const snap = preStrokeSnapshotRef.current;
    const bounds = strokeBoundsRef.current;
    const canvas = paintCanvasRef.current;
    if (canvas && snap && bounds) {
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      const x = bounds.minX;
      const y = bounds.minY;
      const w = bounds.maxX - bounds.minX + 1;
      const h = bounds.maxY - bounds.minY + 1;
      try {
        const before = new ImageData(w, h);
        const src = snap.data;
        const dst = before.data;
        for (let row = 0; row < h; row += 1) {
          const srcOff = ((y + row) * WORK_SIZE + x) * 4;
          dst.set(src.subarray(srcOff, srcOff + w * 4), row * w * 4);
        }
        const after = ctx.getImageData(x, y, w, h);
        pushHistoryPatch({ x, y, w, h, before, after });
      } catch {
        // Ignore history capture on low-RAM devices.
      }
    }
    drawingRef.current = false;
    strokePointerIdRef.current = null;
    lastPointRef.current = null;
    preStrokeSnapshotRef.current = null;
    strokeBoundsRef.current = null;
    if (activeSheet) {
      scheduleAutoSave();
    }
  };

  const handleStagePointerLeave = (event) => {
    if (event.pointerType !== 'touch') {
      hideCursor();
    }
    if (drawingRef.current && strokePointerIdRef.current === event.pointerId) {
      handleStagePointerUp(event, false);
    }
  };

  const handleUndo = () => {
    setClearArmed(false);
    const patch = undoStackRef.current.pop();
    if (!patch || !paintCanvasRef.current) {
      return;
    }
    const ctx = paintCanvasRef.current.getContext('2d', { willReadFrequently: true });
    ctx.putImageData(patch.before, patch.x, patch.y);
    redoStackRef.current.push(patch);
    setHistoryLen(undoStackRef.current.length);
    setRedoLen(redoStackRef.current.length);
    scheduleAutoSave();
  };

  const handleRedo = () => {
    setClearArmed(false);
    const patch = redoStackRef.current.pop();
    if (!patch || !paintCanvasRef.current) {
      return;
    }
    const ctx = paintCanvasRef.current.getContext('2d', { willReadFrequently: true });
    if (patch.afterClearWhite) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(patch.x, patch.y, patch.w, patch.h);
    } else if (patch.after) {
      ctx.putImageData(patch.after, patch.x, patch.y);
    }
    undoStackRef.current.push(patch);
    setHistoryLen(undoStackRef.current.length);
    setRedoLen(redoStackRef.current.length);
    scheduleAutoSave();
  };

  const handleEraseColors = () => {
    if (!clearArmed) {
      setClearArmed(true);
      setStatusMessage('');
      return;
    }
    const ctx = paintCanvasRef.current?.getContext('2d', { willReadFrequently: true });
    if (ctx) {
      try {
        const before = ctx.getImageData(0, 0, WORK_SIZE, WORK_SIZE);
        pushHistoryPatch({ x: 0, y: 0, w: WORK_SIZE, h: WORK_SIZE, before, afterClearWhite: true });
      } catch {
        // Ignore history capture on low-RAM devices.
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, WORK_SIZE, WORK_SIZE);
    }
    if (autoSaveTimerRef.current !== null) {
      window.clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
    setClearArmed(false);
    setStatusMessage('toast_erased');
    if (activeSheet) {
      clearSavedArtwork(activeSheet.id);
    }
  };

  const handleDownloadPicture = async () => {
    if (!activeSheet || !paintCanvasRef.current || !inkImageRef.current) {
      return;
    }
    await flushAutoSave();

    const out = document.createElement('canvas');
    out.width = WORK_SIZE;
    out.height = WORK_SIZE;
    const octx = out.getContext('2d');
    octx.fillStyle = '#FFFFFF';
    octx.fillRect(0, 0, WORK_SIZE, WORK_SIZE);
    octx.drawImage(paintCanvasRef.current, 0, 0);
    octx.drawImage(inkImageRef.current, 0, 0, WORK_SIZE, WORK_SIZE);

    const filename = getDownloadFilename(activeSheet.id);

    if (isNativeApp()) {
      try {
        if (typeof navigator !== 'undefined' && typeof navigator.share === 'function' && out.toBlob) {
          const blob = await new Promise((resolve) => out.toBlob(resolve, 'image/png'));
          if (blob) {
            const file = new File([blob], filename, { type: 'image/png' });
            if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
              await navigator.share({ files: [file], title: activeSheetText.title });
              setStatusMessage('toast_share_ready');
              return;
            }
          }
        }
      } catch {
        // User cancelled share sheet or WebView share unavailable — fall through gracefully.
      }
      setStatusMessage('toast_gallery_saved');
      return;
    }

    const link = document.createElement('a');
    link.download = filename;
    link.href = out.toDataURL('image/png');
    link.click();
    setStatusMessage('toast_downloaded');
  };

  const selectColor = (hex) => {
    setColor(hex);
    setClearArmed(false);
    if (tool === 'eraser') {
      setTool('brush');
    }
  };

  const selectTool = (nextTool) => {
    setTool(nextTool);
    setPanMode(false);
    setClearArmed(false);
    setColorPopoverOpen(false);
  };

  const sizeLabel = tool === 'eraser' ? t('play.coloring.eraser_size') : t('play.coloring.brush_size');

  const galleryView = (
    <div className="space-y-4">
      <style>{STUDIO_STYLES}</style>

      <div>
        <span className="storybook-badge bg-dusklight px-3 py-1 text-xs text-bark">
          {t('play.coloring.gallery_eyebrow')}
        </span>
        <h2 className="mt-2 font-story text-2xl font-bold text-bark sm:text-3xl">
          {t('play.coloring.gallery_title')}
        </h2>
        <p className="mt-1 text-sm font-semibold text-barksoft">
          {t('play.coloring.gallery_subtitle')}
        </p>
      </div>

      {/* Phone-only calm recommendation banner above Gallery grid */}
      <div
        className="lotw-cs-phone-only items-start gap-2.5 rounded-2xl border border-[#E3D7C3] bg-[#F2E6D0] px-3.5 py-2.5 text-[#2B1D14]"
        role="note"
      >
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#E09F3E]/25 text-[#2B1D14]">
          <Smartphone className="h-4 w-4 text-[#B7791F]" aria-hidden="true" />
        </span>
        <div className="min-w-0 text-xs font-bold leading-snug">
          <p>{t('play.coloring.phone_tip_title')}</p>
          <p className="mt-0.5 text-[#5C4738]">{t('play.coloring.phone_tip_subtitle')}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 md:gap-5">
        {COLORING_SHEETS.map((sheet) => {
          const done = progress.completedIds.includes(sheet.id);
          const sheetText = getSheetText(sheet);
          const paintPreview =
            paintPreviewUrls[sheet.id] ||
            (isValidPaintOnlyPreview(progress.previews?.[sheet.id])
              ? progress.previews[sheet.id]
              : null);
          return (
            <button
              key={sheet.id}
              type="button"
              onClick={() => setActiveSheetId(sheet.id)}
              className={`storybook-card group flex flex-col overflow-hidden rounded-2xl text-left sm:rounded-3xl ${
                done ? 'bg-amberglow/40' : 'bg-[#FFFDF9]'
              }`}
            >
              <div className="relative aspect-square w-full overflow-hidden border-b border-[#E3D7C3] bg-white">
                {paintPreview ? (
                  <img
                    src={paintPreview}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="pointer-events-none absolute inset-0 h-full w-full select-none object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                ) : null}
                <img
                  src={getVersionedSheetUrl(sheet.sheetPath)}
                  alt={sheetText.title}
                  draggable={false}
                  className="pointer-events-none relative z-[1] h-full w-full select-none object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                />
                {done ? (
                  <span className="absolute right-2 top-2 z-[2] inline-flex items-center gap-1 rounded-full border border-bark/10 bg-[#FAF5EA]/95 px-2 py-0.5 text-[10px] font-extrabold text-[#2B1D14]">
                    <CheckCircle2 className="h-3 w-3 text-[#6B8058]" aria-hidden="true" />
                    {t('play.coloring.saved_badge')}
                  </span>
                ) : null}
              </div>
              <div className="min-w-0 p-3 sm:p-4">
                <h3 className="line-clamp-2 font-story text-sm font-bold leading-snug text-bark sm:text-base">
                  {sheetText.title}
                </h3>
                <p className="mt-0.5 truncate text-[11px] font-bold text-dusk">{sheetText.scripture}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  if (!activeSheet) {
    return galleryView;
  }

  const studioOverlay = (
    <div
      className="lotw-cs-overlay"
        role="dialog"
        aria-modal="true"
        aria-label={t('play.coloring.dialog_aria', { title: activeSheetText.title })}
      >
        {/* Compact Single-Row Top Bar (~48-56px) */}
        <header className="lotw-cs-topbar">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={handleCloseToGallery}
              aria-label={t('play.coloring.back_to_gallery')}
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-2xl border border-[#D8CBB4] bg-[#F2E6D0] px-2.5 text-xs font-extrabold text-[#2B1D14] shadow-[0_2px_0_rgba(43,29,20,0.08)] sm:px-3 active:translate-y-px"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">{t('play.coloring.gallery_short')}</span>
              <span className="hidden sm:inline">{t('play.coloring.back_to_gallery')}</span>
            </button>
            <div className="lotw-cs-title min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="truncate font-story text-base font-bold leading-tight text-[#2B1D14]">
                  {activeSheetText.title}
                </h2>
                {autoSaveState !== 'idle' ? (
                  <span
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#E3D7C3] bg-[#FFFDF9] px-2 py-0.5 text-[10px] font-extrabold text-[#5C4738]"
                    aria-live="polite"
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        autoSaveState === 'saving' ? 'bg-[#E09F3E]' : 'bg-[#6B8058]'
                      }`}
                      aria-hidden="true"
                    />
                    {autoSaveState === 'saving' ? t('play.coloring.saving') : t('play.coloring.saved')}
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex min-w-0 shrink-0 items-center gap-1.5">
            <button
              type="button"
              disabled={historyLen === 0}
              onClick={handleUndo}
              aria-label={t('play.coloring.undo')}
              title={t('play.coloring.undo')}
              className={`${clearArmed ? 'hidden sm:inline-flex' : 'inline-flex'} h-[44px] w-[44px] items-center justify-center rounded-2xl border border-[#D8CBB4] bg-[#FFFDF9] text-[#2B1D14] shadow-[0_2px_0_rgba(43,29,20,0.08)] disabled:opacity-40 active:translate-y-px`}
            >
              <Undo2 className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled={redoLen === 0}
              onClick={handleRedo}
              aria-label={t('play.coloring.redo')}
              title={t('play.coloring.redo')}
              className={`${clearArmed ? 'hidden sm:inline-flex' : 'inline-flex'} h-[44px] w-[44px] items-center justify-center rounded-2xl border border-[#D8CBB4] bg-[#FFFDF9] text-[#2B1D14] shadow-[0_2px_0_rgba(43,29,20,0.08)] disabled:opacity-40 active:translate-y-px`}
            >
              <Redo2 className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleDownloadPicture}
              aria-label={t('play.coloring.download_aria')}
              title={t('play.coloring.download_aria')}
              className={`${clearArmed ? 'hidden sm:inline-flex' : 'inline-flex'} h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-[#596D48] bg-[#6B8058] px-3 text-xs font-extrabold text-[#FAF5EA] shadow-[0_3px_0_#4B5D3C] active:translate-y-px`}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t('play.coloring.download')}</span>
            </button>
            <button
              type="button"
              onClick={handleEraseColors}
              aria-label={clearArmed ? t('play.coloring.erase_confirm') : t('play.coloring.erase_colors')}
              title={clearArmed ? t('play.coloring.erase_confirm') : t('play.coloring.erase_colors')}
              className={`inline-flex h-[44px] items-center justify-center gap-1.5 rounded-2xl border px-2.5 text-xs font-extrabold active:translate-y-px ${
                clearArmed
                  ? 'border-[#C98A2E] bg-[#E09F3E] text-[#2B1D14] shadow-[0_3px_0_#B87B22]'
                  : 'min-w-[44px] border-[#D8CBB4] bg-[#FFFDF9] text-[#2B1D14] shadow-[0_2px_0_rgba(43,29,20,0.08)]'
              }`}
            >
              <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              {clearArmed ? <span className="whitespace-nowrap">{t('play.coloring.erase_confirm')}</span> : null}
            </button>
          </div>
        </header>

        {/* Responsive Studio Workspace (Portrait bottom dock / Landscape & Desktop side rails) */}
        <div className="lotw-cs-workspace">
          {/* Central Maximum-Size Artwork Stage */}
          <div
            ref={stageRef}
            className="lotw-cs-stage"
            onPointerEnter={updateCursorFromEvent}
            onPointerDown={handleStagePointerDown}
            onPointerMove={handleStagePointerMove}
            onPointerUp={(e) => handleStagePointerUp(e, false)}
            onPointerCancel={(e) => handleStagePointerUp(e, true)}
            onPointerLeave={handleStagePointerLeave}
          >
            {/* Phone-only dismissible floating tip pill inside active studio */}
            {!phoneTipDismissed ? (
              <div
                data-cs-stage-ui="true"
                role="status"
                className={`lotw-cs-phone-only lotw-cs-tip-pill absolute left-1/2 top-2 z-30 w-[calc(100%-20px)] max-w-[380px] -translate-x-1/2 items-center gap-2 rounded-full border border-[#DDD0BA] bg-[#F2E6D0]/95 pl-3 pr-1 py-1 text-[#2B1D14] shadow-md ${
                  phoneTipFading ? 'lotw-cs-tip-pill--fading' : ''
                }`}
              >
                <Smartphone className="h-4 w-4 shrink-0 text-[#B7791F]" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate text-[11px] font-bold">
                  {t('play.coloring.phone_pill')}
                </span>
                <button
                  type="button"
                  onClick={handleDismissPhoneTip}
                  aria-label={t('play.coloring.dismiss_tip')}
                  className="inline-flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full text-[#2B1D14] hover:bg-[#2B1D14]/10"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : null}

            {/* Inline Save / Clear feedback toast (non-blocking) */}
            {statusMessage ? (
              <div
                data-cs-stage-ui="true"
                role="status"
                className="pointer-events-none absolute bottom-3 left-1/2 z-30 max-w-[calc(100%-24px)] -translate-x-1/2 truncate whitespace-nowrap rounded-full border border-[#DDD0BA] bg-[#FFFDF9]/95 px-4 py-1.5 text-xs font-extrabold text-[#2B1D14] shadow-md"
              >
                {t(`play.coloring.${statusMessage}`)}
              </div>
            ) : null}

            {/* Dedicated Zoom & Move Controls (stationary in open beige desk corner) */}
            <div data-cs-stage-ui="true" className="lotw-cs-zoom-bar">
              {view.zoom > 1.05 ? (
                <button
                  type="button"
                  onClick={() => setPanMode((prev) => !prev)}
                  aria-pressed={panMode}
                  aria-label={panMode ? t('play.coloring.move_on_aria') : t('play.coloring.move_off_aria')}
                  title={t('play.coloring.move_title')}
                  className={`lotw-cs-move-btn ${panMode ? 'lotw-cs-move-btn--active' : ''}`}
                >
                  <Hand className="h-4 w-4" aria-hidden="true" />
                  <span>{t('play.coloring.move')}</span>
                </button>
              ) : null}

              <div
                className="lotw-cs-zoom-pill"
                role="group"
                aria-label={t('play.coloring.zoom_controls_aria')}
              >
                <button
                  type="button"
                  onClick={handleZoomOut}
                  disabled={view.zoom <= MIN_ZOOM + 0.01}
                  aria-label={t('play.coloring.zoom_out')}
                  title={t('play.coloring.zoom_out')}
                  className="lotw-cs-zoom-btn"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={resetView}
                  aria-label={t('play.coloring.zoom_pct_aria', { pct: Math.round(view.zoom * 100) })}
                  title={t('play.coloring.zoom_reset_title')}
                  className="lotw-cs-zoom-pct"
                >
                  {`${Math.round(view.zoom * 100)}%`}
                </button>
                <button
                  type="button"
                  onClick={handleZoomIn}
                  disabled={view.zoom >= MAX_ZOOM - 0.01}
                  aria-label={t('play.coloring.zoom_in')}
                  title={t('play.coloring.zoom_in')}
                  className="lotw-cs-zoom-btn"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Stationary Framed Paper Card (zoom & pan strictly inside this viewport) */}
            <div
              ref={paperFrameRef}
              className="lotw-cs-paper"
              style={{
                width: `${paperSize}px`,
                height: `${paperSize}px`,
              }}
            >
              <div
                className="lotw-cs-artwork-layer"
                style={{
                  transform: `translate3d(${view.tx}px, ${view.ty}px, 0) scale(${view.zoom})`,
                }}
              >
                <canvas
                  ref={paintCanvasRef}
                  width={WORK_SIZE}
                  height={WORK_SIZE}
                  className={`block h-full w-full ${
                    panMode
                      ? isPanning
                        ? 'cursor-grabbing'
                        : 'cursor-grab'
                      : cursorState.visible && sheetReady
                        ? 'cursor-none'
                        : tool === 'fill'
                          ? 'cursor-pointer'
                          : 'cursor-crosshair'
                  }`}
                  style={{ touchAction: 'none' }}
                />
                <img
                  src={getVersionedSheetUrl(activeSheet.sheetPath)}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className="pointer-events-none absolute inset-0 h-full w-full select-none object-contain"
                />
              </div>
              {!sheetReady ? (
                <div className="absolute inset-0 flex items-center justify-center bg-[#FAF5EA]/90 text-sm font-extrabold text-[#2B1D14]">
                  {t('play.coloring.preparing_sheet')}
                </div>
              ) : null}
            </div>

            {/* Dynamic Tool-Aware Cursor Overlay (mouse & S-Pen hover only; aligned under zoom/pan) */}
            {cursorState.visible && sheetReady ? (
              <div
                className="pointer-events-none absolute z-20"
                style={{ left: `${cursorState.x}px`, top: `${cursorState.y}px` }}
                aria-hidden="true"
              >
                {tool === 'fill' ? (
                  <svg
                    width="32"
                    height="32"
                    viewBox="0 0 32 32"
                    className="drop-shadow-[0_1px_2px_rgba(43,29,20,0.28)]"
                    style={{ transform: 'translate(-4px, -28px)' }}
                  >
                    <path
                      d="M4 28 C1.6 25.1 1.8 21.8 4 19.2 C6.2 21.8 6.4 25.1 4 28 Z"
                      fill={color}
                      stroke="#2B1D14"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                    <g transform="translate(17, 13) rotate(-32)">
                      <path
                        d="M-6 -6 H6 L5 7 C5 8.5 -5 8.5 -5 7 Z"
                        fill="#FAF5EA"
                        stroke="#2B1D14"
                        strokeWidth="2"
                        strokeLinejoin="round"
                      />
                      <path d="M-5.5 -2 H5.5" stroke="#2B1D14" strokeWidth="1.4" />
                      <path
                        d="M-6 -6 C-6 -10.5 6 -10.5 6 -6"
                        fill="none"
                        stroke="#2B1D14"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                      <ellipse
                        cx="0"
                        cy="-6"
                        rx="5.6"
                        ry="1.8"
                        fill={color}
                        stroke="#2B1D14"
                        strokeWidth="1.4"
                      />
                    </g>
                  </svg>
                ) : tool === 'eraser' ? (
                  <div
                    className="rounded-full"
                    style={{
                      width: `${Math.max(6, brushSize * cursorState.scale)}px`,
                      height: `${Math.max(6, brushSize * cursorState.scale)}px`,
                      transform: 'translate(-50%, -50%)',
                      backgroundColor: 'rgba(250, 245, 234, 0.55)',
                      border: '2px dashed #2B1D14',
                      boxShadow: '0 0 0 2px rgba(250, 245, 234, 0.9)',
                    }}
                  />
                ) : (
                  <div
                    className="relative flex items-center justify-center rounded-full"
                    style={{
                      width: `${Math.max(6, brushSize * cursorState.scale)}px`,
                      height: `${Math.max(6, brushSize * cursorState.scale)}px`,
                      transform: 'translate(-50%, -50%)',
                      backgroundColor: hexToAlphaCss(color, 0.3),
                      border: '2px solid #2B1D14',
                      boxShadow: 'inset 0 0 0 1.5px #FAF5EA',
                    }}
                  >
                    <span
                      className="h-[3px] w-[3px] rounded-full"
                      style={{ backgroundColor: '#2B1D14', boxShadow: '0 0 0 1px #FAF5EA' }}
                    />
                  </div>
                )}
              </div>
            ) : null}
          </div>

          {/* Swatches Panel (Portrait: Row 1 horizontal strip + All popover | Landscape/Desktop: Right vertical rail) */}
          <div className="lotw-cs-swatches-panel">
            {colorPopoverOpen ? (
              <div
                className="absolute bottom-[calc(100%+8px)] right-3 z-40 w-[244px] rounded-3xl border border-[#DDD0BA] bg-[#FFFDF9] p-3 shadow-xl"
                role="dialog"
                aria-label={t('play.coloring.all_colors_aria')}
              >
                <div className="mb-2 flex items-center justify-between px-1">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5C4738]">
                    {t('play.coloring.all_colors_title')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setColorPopoverOpen(false)}
                    aria-label={t('play.coloring.close_colors')}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#2B1D14] hover:bg-[#F2E6D0]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <div className="lotw-cs-popover-grid grid grid-cols-4 justify-items-center gap-2.5">
                  {STORYBOOK_PALETTE.map((swatch) => {
                    const selected = color === swatch.hex && tool !== 'eraser';
                    const swatchName = getColorName(swatch.hex);
                    return (
                      <button
                        key={swatch.hex}
                        type="button"
                        title={swatchName}
                        aria-label={swatchName}
                        onClick={() => {
                          selectColor(swatch.hex);
                          setColorPopoverOpen(false);
                        }}
                        className={`lotw-cs-swatch-btn ${
                          selected ? 'lotw-cs-swatch-btn--selected' : ''
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      />
                    );
                  })}
                </div>
              </div>
            ) : null}

            <div className="lotw-cs-swatches-scroll-wrap">
              <div className="lotw-cs-swatches-scroll" role="group" aria-label={t('play.coloring.storybook_colors')}>
                {STORYBOOK_PALETTE.map((swatch) => {
                  const selected = color === swatch.hex && tool !== 'eraser';
                  const swatchName = getColorName(swatch.hex);
                  return (
                    <button
                      key={swatch.hex}
                      type="button"
                      title={swatchName}
                      aria-label={swatchName}
                      aria-pressed={selected}
                      onClick={() => selectColor(swatch.hex)}
                      className={`lotw-cs-swatch-btn ${
                        selected ? 'lotw-cs-swatch-btn--selected' : ''
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  );
                })}
              </div>
            </div>

            <span className="lotw-cs-all-divider" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setColorPopoverOpen((prev) => !prev)}
              aria-expanded={colorPopoverOpen}
              aria-label={t('play.coloring.all_aria')}
              className={`lotw-cs-all-colors-btn h-[42px] rounded-2xl border px-3 text-xs font-extrabold ${
                colorPopoverOpen
                  ? 'border-[#C98A2E] bg-[#E09F3E] text-[#2B1D14] shadow-[0_2px_0_#B87B22]'
                  : 'border-[#D8CBB4] bg-[#F2E6D0] text-[#2B1D14] shadow-[0_2px_0_rgba(43,29,20,0.08)]'
              }`}
            >
              {t('play.coloring.all_btn')}
            </button>
          </div>

          {/* Tools Panel (Portrait: fixed-height Row 2 | Landscape/Desktop: Left vertical rail) */}
          <div className="lotw-cs-tools-panel">
            <div className="lotw-cs-tools-group" role="group" aria-label={t('play.coloring.coloring_tools')}>
              <button
                type="button"
                aria-pressed={tool === 'fill'}
                onClick={() => selectTool('fill')}
                className={`lotw-cs-tool-btn rounded-2xl border text-[10px] font-extrabold ${
                  tool === 'fill'
                    ? 'border-[#C98A2E] bg-[#E09F3E] text-[#2B1D14] shadow-[0_3px_0_#B87B22]'
                    : 'border-[#DDD0BA] bg-[#FFFDF9] text-[#5C4738] shadow-[0_2px_0_rgba(43,29,20,0.06)]'
                }`}
              >
                <PaintBucket className="h-5 w-5" aria-hidden="true" />
                <span>{t('play.coloring.fill')}</span>
              </button>
              <button
                type="button"
                aria-pressed={tool === 'brush'}
                onClick={() => selectTool('brush')}
                className={`lotw-cs-tool-btn rounded-2xl border text-[10px] font-extrabold ${
                  tool === 'brush'
                    ? 'border-[#C98A2E] bg-[#E09F3E] text-[#2B1D14] shadow-[0_3px_0_#B87B22]'
                    : 'border-[#DDD0BA] bg-[#FFFDF9] text-[#5C4738] shadow-[0_2px_0_rgba(43,29,20,0.06)]'
                }`}
              >
                <Paintbrush className="h-5 w-5" aria-hidden="true" />
                <span>{t('play.coloring.brush')}</span>
              </button>
              <button
                type="button"
                aria-pressed={tool === 'eraser'}
                onClick={() => selectTool('eraser')}
                className={`lotw-cs-tool-btn rounded-2xl border text-[10px] font-extrabold ${
                  tool === 'eraser'
                    ? 'border-[#C98A2E] bg-[#E09F3E] text-[#2B1D14] shadow-[0_3px_0_#B87B22]'
                    : 'border-[#DDD0BA] bg-[#FFFDF9] text-[#5C4738] shadow-[0_2px_0_rgba(43,29,20,0.06)]'
                }`}
              >
                <Eraser className="h-5 w-5" aria-hidden="true" />
                <span>{t('play.coloring.eraser')}</span>
              </button>
            </div>

            {/* Fixed slot: S/M/L circular dot selector for Brush/Eraser OR active color preview for Fill */}
            <div className="lotw-cs-size-slot">
              {tool === 'fill' ? (
                <>
                  <span className="lotw-cs-size-caption">{t('play.coloring.active_color')}</span>
                  <button
                    type="button"
                    onClick={() => setColorPopoverOpen((prev) => !prev)}
                    aria-label={t('play.coloring.active_color_aria', { name: activeColorName })}
                    title={activeColorName}
                    className="lotw-cs-active-color-btn"
                  >
                    <span
                      className="lotw-cs-active-color-dot"
                      style={{ backgroundColor: color }}
                    />
                    <span className="lotw-cs-active-color-name">
                      {activeColorName}
                    </span>
                  </button>
                </>
              ) : (
                <>
                  <span className="lotw-cs-size-caption">{sizeLabel}</span>
                  <div className="lotw-cs-size-dots" role="group" aria-label={sizeLabel}>
                    {BRUSH_SIZES.map((b) => {
                      const active = brushSize === b.px;
                      const sizeName = t(`play.coloring.sizes.${b.key}`);
                      const sizeAria = t('play.coloring.size_aria', { label: sizeLabel, size: sizeName });
                      return (
                        <button
                          key={b.key}
                          type="button"
                          aria-label={sizeAria}
                          aria-pressed={active}
                          title={sizeAria}
                          onClick={() => setBrushSize(b.px)}
                          className={`inline-flex h-[42px] w-[42px] items-center justify-center rounded-full border transition ${
                            active
                              ? 'border-[#2A455C] bg-[#355570] shadow-[0_2px_0_#21374A]'
                              : 'border-[#DDD0BA] bg-[#FFFDF9]'
                          }`}
                        >
                          <span
                            className="rounded-full"
                            style={{
                              width: `${b.dotPx}px`,
                              height: `${b.dotPx}px`,
                              backgroundColor: active ? '#FAF5EA' : '#2B1D14',
                            }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
  );

  return (
    <>
      {galleryView}
      {typeof document !== 'undefined' ? createPortal(studioOverlay, document.body) : null}
    </>
  );
}
