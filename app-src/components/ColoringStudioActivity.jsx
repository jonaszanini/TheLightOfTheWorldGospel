import { useCallback, useEffect, useRef, useState } from 'react';
import { Award, Eraser, RotateCcw, Sparkles, Undo2 } from 'lucide-react';
import { COLORING_TEMPLATES } from '../data/offlineCatalog.js';
import { unlockSticker } from '../lib/stickerBook.js';

const PALETTE = [
  { name: 'Amber Lamp', hex: '#E09F3E' },
  { name: 'Warm Sun', hex: '#FFD166' },
  { name: 'Olive Meadow', hex: '#6B8058' },
  { name: 'Soft Sage', hex: '#9BB387' },
  { name: 'Galilee Blue', hex: '#5D8AA8' },
  { name: 'Twilight Dusk', hex: '#355570' },
  { name: 'Clay Terracotta', hex: '#C97E42' },
  { name: 'Soft Rose', hex: '#D98A8C' },
  { name: 'Plum Royal', hex: '#8C5368' },
  { name: 'Warm Bark', hex: '#5A4638' },
  { name: 'Cream Paper', hex: '#FAF5EA' },
];

const BRUSH_SIZES = [
  { label: 'Fine', size: 8 },
  { label: 'Medium', size: 16 },
  { label: 'Wide', size: 28 },
];

function TemplateLineOverlay({ templateId }) {
  if (templateId === 'boat-peace') {
    return (
      <svg viewBox="0 0 640 420" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
        <circle cx="520" cy="84" r="44" fill="none" stroke="#2B1D14" strokeWidth="4" />
        <path d="M20 270 Q160 245 320 270 T620 270" fill="none" stroke="#2B1D14" strokeWidth="4" strokeLinecap="round" />
        <path d="M20 330 Q180 305 340 330 T620 330" fill="none" stroke="#2B1D14" strokeWidth="3.5" strokeLinecap="round" />
        {/* Boat hull */}
        <path d="M160 250 Q320 270 480 240 L440 315 Q320 335 200 315 Z" fill="none" stroke="#2B1D14" strokeWidth="5" strokeLinejoin="round" />
        {/* Mast & sail */}
        <line x1="316" y1="90" x2="316" y2="255" stroke="#2B1D14" strokeWidth="5" strokeLinecap="round" />
        <path d="M320 100 Q450 155 435 235 L320 235 Z" fill="none" stroke="#2B1D14" strokeWidth="4.5" strokeLinejoin="round" />
        {/* Bow lantern */}
        <rect x="466" y="205" width="24" height="30" rx="6" fill="none" stroke="#2B1D14" strokeWidth="4" />
      </svg>
    );
  }

  if (templateId === 'bethlehem-star') {
    return (
      <svg viewBox="0 0 640 420" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
        {/* Big 8-point Star of Bethlehem */}
        <path
          d="M320 34 L340 112 L408 76 L362 134 L444 148 L362 164 L402 222 L338 184 L320 264 L302 184 L238 222 L278 164 L196 148 L278 134 L232 76 L300 112 Z"
          fill="none"
          stroke="#2B1D14"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        <circle cx="320" cy="148" r="24" fill="none" stroke="#2B1D14" strokeWidth="3.5" />
        {/* Hills & Bethlehem village */}
        <path d="M0 320 Q180 260 360 310 Q490 270 640 305" fill="none" stroke="#2B1D14" strokeWidth="4.5" />
        <rect x="255" y="295" width="130" height="82" rx="8" fill="none" stroke="#2B1D14" strokeWidth="4.5" />
        <path d="M235 305 L320 250 L405 305" fill="none" stroke="#2B1D14" strokeWidth="4.5" strokeLinejoin="round" />
        <rect x="300" y="330" width="40" height="46" rx="18" fill="none" stroke="#2B1D14" strokeWidth="4" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 640 420" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
      {/* Sun & hills */}
      <circle cx="536" cy="78" r="40" fill="none" stroke="#2B1D14" strokeWidth="4" />
      <path d="M0 310 Q190 248 380 305 Q510 264 640 296" fill="none" stroke="#2B1D14" strokeWidth="4.5" />
      {/* Fluffy sheep */}
      <circle cx="270" cy="222" r="56" fill="none" stroke="#2B1D14" strokeWidth="4.5" />
      <circle cx="348" cy="196" r="52" fill="none" stroke="#2B1D14" strokeWidth="4.5" />
      <circle cx="408" cy="242" r="48" fill="none" stroke="#2B1D14" strokeWidth="4.5" />
      <circle cx="326" cy="268" r="50" fill="none" stroke="#2B1D14" strokeWidth="4.5" />
      {/* Sheep face */}
      <ellipse cx="204" cy="236" rx="40" ry="48" fill="none" stroke="#2B1D14" strokeWidth="4.5" />
      <ellipse cx="166" cy="218" rx="18" ry="10" transform="rotate(-24 166 218)" fill="none" stroke="#2B1D14" strokeWidth="4" />
      <circle cx="192" cy="226" r="5" fill="#2B1D14" />
      <circle cx="216" cy="226" r="5" fill="#2B1D14" />
      <path d="M194 252 Q204 262 214 252" fill="none" stroke="#2B1D14" strokeWidth="3.8" strokeLinecap="round" />
      {/* Legs */}
      <line x1="274" y1="306" x2="274" y2="366" stroke="#2B1D14" strokeWidth="9" strokeLinecap="round" />
      <line x1="364" y1="304" x2="364" y2="366" stroke="#2B1D14" strokeWidth="9" strokeLinecap="round" />
      {/* Flower */}
      <circle cx="122" cy="336" r="14" fill="none" stroke="#2B1D14" strokeWidth="3.5" />
      <line x1="122" y1="350" x2="122" y2="386" stroke="#2B1D14" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export default function ColoringStudioActivity({ onStickerEarned }) {
  const [templateId, setTemplateId] = useState(COLORING_TEMPLATES[0].id);
  const [color, setColor] = useState(PALETTE[0].hex);
  const [brushSize, setBrushSize] = useState(BRUSH_SIZES[1].size);
  const [strokes, setStrokes] = useState([]);
  const [savedBanner, setSavedBanner] = useState(false);

  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const currentStrokeRef = useRef(null);

  const activeTemplate = COLORING_TEMPLATES.find((t) => t.id === templateId) || COLORING_TEMPLATES[0];

  const redrawCanvas = useCallback((strokeList) => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (const stroke of strokeList) {
      if (!stroke.points.length) {
        continue;
      }
      ctx.beginPath();
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.size;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i += 1) {
        ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
      }
      if (stroke.points.length === 1) {
        ctx.lineTo(stroke.points[0].x + 0.1, stroke.points[0].y + 0.1);
      }
      ctx.stroke();
    }
  }, []);

  useEffect(() => {
    redrawCanvas(strokes);
  }, [strokes, redrawCanvas]);

  const getCanvasPoint = (event) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (event) => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    event.preventDefault();
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable.
    }
    isDrawingRef.current = true;
    const pt = getCanvasPoint(event);
    const stroke = { color, size: brushSize, points: [pt] };
    currentStrokeRef.current = stroke;
    setSavedBanner(false);
    setStrokes((prev) => [...prev, stroke]);
  };

  const handlePointerMove = (event) => {
    if (!isDrawingRef.current || !currentStrokeRef.current) {
      return;
    }
    event.preventDefault();
    const pt = getCanvasPoint(event);
    currentStrokeRef.current.points.push(pt);
    redrawCanvas([...strokes.slice(0, -1), currentStrokeRef.current]);
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) {
      return;
    }
    isDrawingRef.current = false;
    if (currentStrokeRef.current) {
      const finished = currentStrokeRef.current;
      currentStrokeRef.current = null;
      setStrokes((prev) => [...prev.slice(0, -1), finished]);
    }
  };

  const handleUndo = () => {
    setStrokes((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setStrokes([]);
    setSavedBanner(false);
  };

  const handleCelebrateArtwork = () => {
    unlockSticker('coloring-studio', { title: 'Coloring Artist' });
    setSavedBanner(true);
    if (typeof onStickerEarned === 'function') {
      onStickerEarned('coloring-studio');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="storybook-badge bg-dusklight px-3 py-1 text-xs text-bark">
            Calm Canvas • {activeTemplate.scripture}
          </span>
          <h2 className="mt-2 font-story text-2xl font-bold text-bark">
            Storybook Coloring Studio
          </h2>
          <p className="text-sm font-semibold text-barksoft">{activeTemplate.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {COLORING_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => {
                setTemplateId(tpl.id);
                setStrokes([]);
                setSavedBanner(false);
              }}
              className={`storybook-btn rounded-xl px-3 py-2 text-xs font-extrabold ${
                tpl.id === templateId ? 'bg-amberlamp text-bark' : 'bg-parchment text-bark hover:bg-limestone'
              }`}
            >
              {tpl.title}
            </button>
          ))}
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-bark bg-limestone p-3.5">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Color palette">
          {PALETTE.map((swatch) => (
            <button
              key={swatch.hex}
              type="button"
              aria-label={`Select color ${swatch.name}`}
              onClick={() => setColor(swatch.hex)}
              className={`h-8 w-8 rounded-full border-2 border-bark transition ${
                color === swatch.hex ? 'scale-110 ring-2 ring-amberlamp ring-offset-2 ring-offset-limestone' : ''
              }`}
              style={{ backgroundColor: swatch.hex }}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {BRUSH_SIZES.map((b) => (
            <button
              key={b.label}
              type="button"
              onClick={() => setBrushSize(b.size)}
              className={`rounded-xl border-2 border-bark px-2.5 py-1.5 text-xs font-extrabold ${
                brushSize === b.size ? 'bg-amberlamp text-bark' : 'bg-parchment text-bark'
              }`}
            >
              {b.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setColor('#FFFFFF')}
            className={`inline-flex items-center gap-1 rounded-xl border-2 border-bark px-2.5 py-1.5 text-xs font-extrabold ${
              color === '#FFFFFF' ? 'bg-dusk text-parchment' : 'bg-parchment text-bark'
            }`}
          >
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            Erase
          </button>
          <button
            type="button"
            onClick={handleUndo}
            disabled={strokes.length === 0}
            className="inline-flex items-center gap-1 rounded-xl border-2 border-bark bg-parchment px-2.5 py-1.5 text-xs font-extrabold text-bark disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
            Undo
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1 rounded-xl border-2 border-bark bg-parchment px-2.5 py-1.5 text-xs font-extrabold text-bark"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </button>
        </div>
      </div>

      {/* Paintable HTML5 Canvas + Crisp Storybook Line Art */}
      <div className="relative overflow-hidden rounded-3xl border-[2.5px] border-bark bg-white shadow-storybook">
        <canvas
          ref={canvasRef}
          width={640}
          height={420}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{ touchAction: 'none' }}
          className="block aspect-[640/420] w-full cursor-crosshair"
        />
        <TemplateLineOverlay templateId={templateId} />
      </div>

      {/* Finish & Earn Sticker */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-bold text-barksoft">
          Tip: Use your finger or mouse to paint inside the gentle storybook outlines.
        </p>
        <button
          type="button"
          onClick={handleCelebrateArtwork}
          className="storybook-btn inline-flex items-center gap-2 rounded-2xl bg-amberlamp px-5 py-3 text-sm font-extrabold text-bark hover:bg-amberdeep"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Finish Artwork &amp; Claim Sticker
        </button>
      </div>

      {savedBanner ? (
        <div className="flex items-center gap-3 rounded-2xl border-2 border-bark bg-olivelight p-4">
          <Award className="h-6 w-6 shrink-0 text-olive" aria-hidden="true" />
          <div>
            <p className="font-story text-base font-bold text-bark">
              Beautiful Storybook Artwork!
            </p>
            <p className="text-xs font-bold text-barksoft">
              You earned the “Coloring Artist” sticker in your Sticker Album!
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
