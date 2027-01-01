import { isNativeApp, resolveAssetUrl } from '@shared/platform-bridge.js';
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
  PaintBucket,
  Paintbrush,
  Redo2,
  Trash2,
  Undo2,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

const WORK_SIZE = 768;
const MAX_HISTORY = 14;

const BRUSH_SIZES = [
  { label: 'Small', px: 8 },
  { label: 'Medium', px: 18 },
  { label: 'Big', px: 34 },
];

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
 * Pre-computes a 1px-dilated binary ink barrier mask from the line-art sheet
 * so tap-to-fill stops cleanly at thin anti-aliased outlines without leaking.
 */
function buildInkMask(img) {
  const off = document.createElement('canvas');
  off.width = WORK_SIZE;
  off.height = WORK_SIZE;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, WORK_SIZE, WORK_SIZE);
  ctx.drawImage(img, 0, 0, WORK_SIZE, WORK_SIZE);

  const data = ctx.getImageData(0, 0, WORK_SIZE, WORK_SIZE).data;
  const raw = new Uint8Array(WORK_SIZE * WORK_SIZE);

  for (let i = 0; i < WORK_SIZE * WORK_SIZE; i += 1) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    if (lum < 210) {
      raw[i] = 1;
    }
  }

  // Dilate 1px (4-neighbors) to seal faint anti-aliased gaps in thin lines
  const dilated = new Uint8Array(raw);
  for (let y = 1; y < WORK_SIZE - 1; y += 1) {
    const row = y * WORK_SIZE;
    for (let x = 1; x < WORK_SIZE - 1; x += 1) {
      const idx = row + x;
      if (raw[idx]) {
        dilated[idx - 1] = 1;
        dilated[idx + 1] = 1;
        dilated[idx - WORK_SIZE] = 1;
        dilated[idx + WORK_SIZE] = 1;
      }
    }
  }

  return dilated;
}

export default function ColoringStudioModule({ unlockSticker, onProgressChanged }) {
  const [progress, setProgress] = useState(() => readColoringProgress());
  const [activeSheetId, setActiveSheetId] = useState(null);
  const [tool, setTool] = useState('fill'); // 'fill' | 'brush' | 'eraser'
  const [color, setColor] = useState(STORYBOOK_PALETTE[2].hex);
  const [brushSize, setBrushSize] = useState(BRUSH_SIZES[1].px);
  const [clearArmed, setClearArmed] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [historyLen, setHistoryLen] = useState(0);
  const [redoLen, setRedoLen] = useState(0);
  const [sheetReady, setSheetReady] = useState(false);
  const [cursorState, setCursorState] = useState({ visible: false, x: 0, y: 0, scale: 1 });

  const paintCanvasRef = useRef(null);
  const inkCanvasRef = useRef(null);
  const inkMaskRef = useRef(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef(null);
  const undoStackRef = useRef([]);
  const redoStackRef = useRef([]);

  const activeSheet = COLORING_SHEETS.find((s) => s.id === activeSheetId) || null;

  const pushSnapshot = useCallback(() => {
    const canvas = paintCanvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      return;
    }
    try {
      const snap = ctx.getImageData(0, 0, WORK_SIZE, WORK_SIZE);
      undoStackRef.current.push(snap);
      if (undoStackRef.current.length > MAX_HISTORY) {
        undoStackRef.current.shift();
      }
      redoStackRef.current = [];
      setHistoryLen(undoStackRef.current.length);
      setRedoLen(0);
    } catch {
      // Ignore memory errors on very low-RAM devices.
    }
  }, []);

  const saveArtworkToStorage = useCallback(
    (sheetId) => {
      const paintCanvas = paintCanvasRef.current;
      const inkCanvas = inkCanvasRef.current;
      if (!paintCanvas || !inkCanvas) {
        return;
      }

      // Build small 220x220 preview combining paint + ink lines
      const thumb = document.createElement('canvas');
      thumb.width = 220;
      thumb.height = 220;
      const tctx = thumb.getContext('2d');
      tctx.fillStyle = '#FFFFFF';
      tctx.fillRect(0, 0, 220, 220);
      tctx.drawImage(paintCanvas, 0, 0, 220, 220);
      tctx.globalCompositeOperation = 'multiply';
      tctx.drawImage(inkCanvas, 0, 0, 220, 220);

      let previewData = null;
      try {
        previewData = thumb.toDataURL('image/jpeg', 0.65);
      } catch {
        previewData = null;
      }

      const current = readColoringProgress();
      const nextIds = Array.from(new Set([...current.completedIds, sheetId]));
      const nextPreviews = { ...current.previews };
      if (previewData) {
        nextPreviews[sheetId] = previewData;
      }
      const nextProgress = { completedIds: nextIds, previews: nextPreviews };

      // Graceful quota fallback: keep completedIds even if preview data URLs fill storage
      const saved = writeJsonStorage(PLAY_LEARN_PROGRESS_KEYS.COLORING_STUDIO, nextProgress);
      if (!saved) {
        writeJsonStorage(PLAY_LEARN_PROGRESS_KEYS.COLORING_STUDIO, {
          completedIds: nextIds,
          previews: { ...(previewData ? { [sheetId]: previewData } : {}) },
        });
      }

      setProgress(readColoringProgress());
      evaluatePlayLearnStickerUnlocks(unlockSticker);
      if (typeof onProgressChanged === 'function') {
        onProgressChanged();
      }
    },
    [onProgressChanged, unlockSticker],
  );

  // Load selected sheet onto the top ink layer and precompute flood-fill barrier mask
  useEffect(() => {
    if (!activeSheet) {
      return undefined;
    }

    let cancelled = false;
    setSheetReady(false);
    setCursorState((prev) => (prev.visible ? { ...prev, visible: false } : prev));
    setClearArmed(false);
    setStatusMessage('');
    undoStackRef.current = [];
    redoStackRef.current = [];
    setHistoryLen(0);
    setRedoLen(0);

    const paintCanvas = paintCanvasRef.current;
    const inkCanvas = inkCanvasRef.current;
    if (!paintCanvas || !inkCanvas) {
      return undefined;
    }

    const pctx = paintCanvas.getContext('2d', { willReadFrequently: true });
    pctx.fillStyle = '#FFFFFF';
    pctx.fillRect(0, 0, WORK_SIZE, WORK_SIZE);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) {
        return;
      }
      const ictx = inkCanvas.getContext('2d');
      ictx.clearRect(0, 0, WORK_SIZE, WORK_SIZE);
      ictx.drawImage(img, 0, 0, WORK_SIZE, WORK_SIZE);
      inkMaskRef.current = buildInkMask(img);
      setSheetReady(true);
    };
    img.src = resolveAssetUrl(activeSheet.sheetPath);

    return () => {
      cancelled = true;
    };
  }, [activeSheet]);

  const getCanvasPoint = (event) => {
    const canvas = paintCanvasRef.current;
    if (!canvas) {
      return null;
    }
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((event.clientX - rect.left) / rect.width) * WORK_SIZE);
    const y = Math.floor(((event.clientY - rect.top) / rect.height) * WORK_SIZE);
    return {
      x: Math.max(0, Math.min(WORK_SIZE - 1, x)),
      y: Math.max(0, Math.min(WORK_SIZE - 1, y)),
    };
  };

  const runFloodFill = (startX, startY, fillHex) => {
    const canvas = paintCanvasRef.current;
    const mask = inkMaskRef.current;
    if (!canvas || !mask) {
      return;
    }
    if (mask[startY * WORK_SIZE + startX] === 1) {
      return;
    }

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const imgData = ctx.getImageData(0, 0, WORK_SIZE, WORK_SIZE);
    const pixels = imgData.data;
    const [fr, fg, fb, fa] = hexToRgba(fillHex);

    const startIdx = (startY * WORK_SIZE + startX) * 4;
    const tr = pixels[startIdx];
    const tg = pixels[startIdx + 1];
    const tb = pixels[startIdx + 2];

    if (Math.abs(tr - fr) < 4 && Math.abs(tg - fg) < 4 && Math.abs(tb - fb) < 4) {
      return;
    }

    pushSnapshot();

    const visited = new Uint8Array(WORK_SIZE * WORK_SIZE);
    const stack = new Int32Array(WORK_SIZE * WORK_SIZE);
    let sp = 0;
    stack[sp++] = startY * WORK_SIZE + startX;
    visited[startY * WORK_SIZE + startX] = 1;

    while (sp > 0) {
      const idx = stack[--sp];
      const p = idx * 4;
      pixels[p] = fr;
      pixels[p + 1] = fg;
      pixels[p + 2] = fb;
      pixels[p + 3] = fa;

      const x = idx % WORK_SIZE;
      const y = (idx - x) / WORK_SIZE;

      if (x > 0) {
        const n = idx - 1;
        if (!visited[n] && !mask[n]) {
          visited[n] = 1;
          stack[sp++] = n;
        }
      }
      if (x < WORK_SIZE - 1) {
        const n = idx + 1;
        if (!visited[n] && !mask[n]) {
          visited[n] = 1;
          stack[sp++] = n;
        }
      }
      if (y > 0) {
        const n = idx - WORK_SIZE;
        if (!visited[n] && !mask[n]) {
          visited[n] = 1;
          stack[sp++] = n;
        }
      }
      if (y < WORK_SIZE - 1) {
        const n = idx + WORK_SIZE;
        if (!visited[n] && !mask[n]) {
          visited[n] = 1;
          stack[sp++] = n;
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
    saveArtworkToStorage(activeSheet.id);
  };

  const updateCursorFromEvent = (event) => {
    if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') {
      setCursorState((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    const canvas = paintCanvasRef.current;
    if (!canvas) {
      return;
    }
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return;
    }
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
      setCursorState((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    setCursorState({
      visible: true,
      x,
      y,
      scale: rect.width / WORK_SIZE,
    });
  };

  const hideCursor = () => {
    setCursorState((prev) => (prev.visible ? { ...prev, visible: false } : prev));
  };

  const handlePointerDown = (event) => {
    if (!sheetReady || !activeSheet) {
      return;
    }
    if (event.pointerType === 'touch') {
      hideCursor();
    } else {
      updateCursorFromEvent(event);
    }
    setClearArmed(false);
    setStatusMessage('');
    const pt = getCanvasPoint(event);
    if (!pt) {
      return;
    }

    if (tool === 'fill') {
      runFloodFill(pt.x, pt.y, color);
      return;
    }

    pushSnapshot();
    drawingRef.current = true;
    lastPointRef.current = pt;
    event.currentTarget.setPointerCapture?.(event.pointerId);

    const ctx = paintCanvasRef.current.getContext('2d');
    ctx.fillStyle = tool === 'eraser' ? '#FFFFFF' : color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, brushSize / 2, 0, Math.PI * 2);
    ctx.fill();
  };

  const handlePointerMove = (event) => {
    updateCursorFromEvent(event);
    if (!drawingRef.current || !lastPointRef.current) {
      return;
    }
    const pt = getCanvasPoint(event);
    if (!pt) {
      return;
    }
    const ctx = paintCanvasRef.current.getContext('2d');
    ctx.strokeStyle = tool === 'eraser' ? '#FFFFFF' : color;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPointRef.current = pt;
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) {
      return;
    }
    drawingRef.current = false;
    lastPointRef.current = null;
    if (activeSheet) {
      saveArtworkToStorage(activeSheet.id);
    }
  };

  const handlePointerLeaveOrCancel = () => {
    hideCursor();
    handlePointerUp();
  };

  const handleUndo = () => {
    const prev = undoStackRef.current.pop();
    if (!prev || !paintCanvasRef.current) {
      return;
    }
    const ctx = paintCanvasRef.current.getContext('2d', { willReadFrequently: true });
    redoStackRef.current.push(ctx.getImageData(0, 0, WORK_SIZE, WORK_SIZE));
    ctx.putImageData(prev, 0, 0);
    setHistoryLen(undoStackRef.current.length);
    setRedoLen(redoStackRef.current.length);
  };

  const handleRedo = () => {
    const next = redoStackRef.current.pop();
    if (!next || !paintCanvasRef.current) {
      return;
    }
    const ctx = paintCanvasRef.current.getContext('2d', { willReadFrequently: true });
    undoStackRef.current.push(ctx.getImageData(0, 0, WORK_SIZE, WORK_SIZE));
    ctx.putImageData(next, 0, 0);
    setHistoryLen(undoStackRef.current.length);
    setRedoLen(redoStackRef.current.length);
  };

  const handleClear = () => {
    if (!clearArmed) {
      setClearArmed(true);
      return;
    }
    pushSnapshot();
    const ctx = paintCanvasRef.current.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, WORK_SIZE, WORK_SIZE);
    setClearArmed(false);
    setStatusMessage('Fresh page ready!');
  };

  const handleSavePicture = () => {
    if (!activeSheet || !paintCanvasRef.current || !inkCanvasRef.current) {
      return;
    }
    saveArtworkToStorage(activeSheet.id);

    if (isNativeApp()) {
      setStatusMessage('Saved safely in your Coloring Studio gallery!');
      return;
    }

    const out = document.createElement('canvas');
    out.width = WORK_SIZE;
    out.height = WORK_SIZE;
    const octx = out.getContext('2d');
    octx.fillStyle = '#FFFFFF';
    octx.fillRect(0, 0, WORK_SIZE, WORK_SIZE);
    octx.drawImage(paintCanvasRef.current, 0, 0);
    octx.globalCompositeOperation = 'multiply';
    octx.drawImage(inkCanvasRef.current, 0, 0);

    const link = document.createElement('a');
    link.download = `${activeSheet.id}.png`;
    link.href = out.toDataURL('image/png');
    link.click();
    setStatusMessage('Picture saved!');
  };

  if (!activeSheet) {
    return (
      <div className="space-y-5">
        <div>
          <span className="storybook-badge bg-dusklight px-3 py-1 text-xs text-bark">
            Coloring Studio • 6 Storybook Pages
          </span>
          <h2 className="mt-2 font-story text-2xl font-bold text-bark sm:text-3xl">
            Pick a Drawing to Color
          </h2>
          <p className="mt-1 text-sm font-semibold text-barksoft">
            Use Tap-to-Fill or the soft brush. Crisp thin outlines stay safe on top!
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {COLORING_SHEETS.map((sheet) => {
            const done = progress.completedIds.includes(sheet.id);
            const preview = progress.previews?.[sheet.id];
            return (
              <button
                key={sheet.id}
                type="button"
                onClick={() => setActiveSheetId(sheet.id)}
                className={`storybook-card flex flex-col gap-3 rounded-3xl p-4 text-left transition hover:-translate-y-0.5 ${
                  done ? 'bg-amberglow/55' : 'bg-parchment'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <img
                    src={preview || resolveAssetUrl(sheet.iconPath)}
                    alt={sheet.title}
                    className="h-20 w-20 shrink-0 rounded-2xl border-2 border-bark bg-white object-cover"
                    loading="lazy"
                  />
                  <div className="min-w-0 flex-1">
                    {done ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-bark/25 bg-olivelight px-2.5 py-0.5 text-[11px] font-extrabold text-bark">
                        <CheckCircle2 className="h-3.5 w-3.5 text-olive" aria-hidden="true" />
                        Saved Artwork
                      </span>
                    ) : (
                      <span className="inline-flex rounded-full border border-bark/20 bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-barksoft">
                        Ready to Color
                      </span>
                    )}
                    <h3 className="mt-1 font-story text-lg font-bold leading-snug text-bark">
                      {sheet.title}
                    </h3>
                    <p className="text-xs font-bold text-dusk">{sheet.scripture}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveSheetId(null)}
            className="storybook-btn inline-flex items-center gap-1.5 rounded-2xl bg-limestone px-3.5 py-2 text-xs font-extrabold text-bark hover:bg-sanddark"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Gallery
          </button>
          <div>
            <h2 className="font-story text-xl font-bold leading-tight text-bark">
              {activeSheet.title}
            </h2>
            <p className="text-xs font-bold text-dusk">{activeSheet.scripture}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSavePicture}
          className="storybook-btn inline-flex items-center gap-1.5 rounded-2xl bg-olive px-4 py-2 text-xs font-extrabold text-parchment hover:bg-[#5B6E4A]"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Save Picture
        </button>
      </div>

      {statusMessage ? (
        <p className="rounded-xl border-2 border-olive/40 bg-olivelight px-3.5 py-2 text-center text-xs font-extrabold text-bark">
          {statusMessage}
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        {/* Dual-layer Canvas (Bottom Paint + Top Multiply Ink Mask) */}
        <div
          className="relative mx-auto aspect-square w-full max-w-[600px] overflow-hidden rounded-3xl border-[3px] border-bark bg-white shadow-storybook"
          style={{ touchAction: 'none' }}
        >
          <canvas
            ref={paintCanvasRef}
            width={WORK_SIZE}
            height={WORK_SIZE}
            onPointerEnter={updateCursorFromEvent}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerLeaveOrCancel}
            onPointerLeave={handlePointerLeaveOrCancel}
            className={`h-full w-full ${
              cursorState.visible && sheetReady
                ? 'cursor-none'
                : tool === 'fill'
                  ? 'cursor-pointer'
                  : 'cursor-crosshair'
            }`}
            style={{ touchAction: 'none' }}
          />
          <canvas
            ref={inkCanvasRef}
            width={WORK_SIZE}
            height={WORK_SIZE}
            className="pointer-events-none absolute inset-0 h-full w-full"
            style={{ mixBlendMode: 'multiply' }}
            aria-hidden="true"
          />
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
                  className="drop-shadow-[0_1px_2px_rgba(43,29,20,0.28)] transition-transform duration-100 motion-reduce:transition-none"
                  style={{ transform: 'translate(-4px, -28px)' }}
                >
                  {/* Pouring paint droplet anchored at hotspot (4, 28) */}
                  <path
                    d="M4 28 C1.6 25.1 1.8 21.8 4 19.2 C6.2 21.8 6.4 25.1 4 28 Z"
                    fill={color}
                    stroke="#2B1D14"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                  {/* Tilted storybook paint bucket */}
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
                    <ellipse cx="0" cy="-6" rx="5.6" ry="1.8" fill={color} stroke="#2B1D14" strokeWidth="1.4" />
                  </g>
                </svg>
              ) : tool === 'eraser' ? (
                <div
                  className="rounded-full transition-[width,height] duration-100 motion-reduce:transition-none"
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
                  className="relative flex items-center justify-center rounded-full transition-[width,height,background-color] duration-100 motion-reduce:transition-none"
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
          {!sheetReady ? (
            <div className="absolute inset-0 flex items-center justify-center bg-parchment/85 text-sm font-extrabold text-bark">
              Preparing crisp coloring sheet…
            </div>
          ) : null}
        </div>

        {/* Tools & Palette Panel */}
        <div className="space-y-4 rounded-3xl border-2 border-bark bg-parchment p-4">
          <div className="space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-barksoft">Tools</p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setTool('fill')}
                className={`storybook-btn flex flex-col items-center gap-1 rounded-2xl py-2.5 text-[11px] font-extrabold ${
                  tool === 'fill' ? 'bg-amberlamp text-bark' : 'bg-white text-barksoft'
                }`}
              >
                <PaintBucket className="h-5 w-5" aria-hidden="true" />
                Fill
              </button>
              <button
                type="button"
                onClick={() => setTool('brush')}
                className={`storybook-btn flex flex-col items-center gap-1 rounded-2xl py-2.5 text-[11px] font-extrabold ${
                  tool === 'brush' ? 'bg-amberlamp text-bark' : 'bg-white text-barksoft'
                }`}
              >
                <Paintbrush className="h-5 w-5" aria-hidden="true" />
                Brush
              </button>
              <button
                type="button"
                onClick={() => setTool('eraser')}
                className={`storybook-btn flex flex-col items-center gap-1 rounded-2xl py-2.5 text-[11px] font-extrabold ${
                  tool === 'eraser' ? 'bg-amberlamp text-bark' : 'bg-white text-barksoft'
                }`}
              >
                <Eraser className="h-5 w-5" aria-hidden="true" />
                Eraser
              </button>
            </div>
          </div>

          {tool !== 'fill' ? (
            <div className="space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-barksoft">
                {tool === 'eraser' ? 'Eraser Size' : 'Brush Size'}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {BRUSH_SIZES.map((b) => (
                  <button
                    key={b.label}
                    type="button"
                    onClick={() => setBrushSize(b.px)}
                    className={`rounded-xl border-2 py-2 text-xs font-extrabold ${
                      brushSize === b.px
                        ? 'border-bark bg-dusk text-parchment'
                        : 'border-bark/25 bg-white text-bark'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-barksoft">
              Storybook Colors
            </p>
            <div className="grid grid-cols-4 gap-2">
              {STORYBOOK_PALETTE.map((swatch) => {
                const selected = color === swatch.hex && tool !== 'eraser';
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    title={swatch.name}
                    aria-label={swatch.name}
                    onClick={() => {
                      setColor(swatch.hex);
                      if (tool === 'eraser') {
                        setTool('brush');
                      }
                    }}
                    className={`h-11 w-full rounded-xl border-2 transition ${
                      selected
                        ? 'scale-105 border-bark ring-2 ring-amberlamp'
                        : 'border-bark/35 hover:scale-105'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  />
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 border-t-2 border-sanddark pt-3">
            <button
              type="button"
              disabled={historyLen === 0}
              onClick={handleUndo}
              className="storybook-btn inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-limestone px-3 py-2 text-xs font-extrabold text-bark disabled:opacity-45"
            >
              <Undo2 className="h-4 w-4" aria-hidden="true" />
              Undo
            </button>
            <button
              type="button"
              disabled={redoLen === 0}
              onClick={handleRedo}
              className="storybook-btn inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-limestone px-3 py-2 text-xs font-extrabold text-bark disabled:opacity-45"
            >
              <Redo2 className="h-4 w-4" aria-hidden="true" />
              Redo
            </button>
            <button
              type="button"
              onClick={handleClear}
              className={`storybook-btn inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold ${
                clearArmed ? 'bg-amberlamp text-bark' : 'bg-white text-barksoft'
              }`}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              {clearArmed ? 'Tap Again to Clear Page' : 'Clear Page'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
