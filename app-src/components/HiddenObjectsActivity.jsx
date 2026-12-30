import { useState } from 'react';
import { Award, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { HIDDEN_OBJECT_SCENES } from '../data/offlineCatalog.js';
import { unlockSticker } from '../lib/stickerBook.js';

function SceneArtwork({ sceneId }) {
  if (sceneId === 'bethlehem-night') {
    return (
      <>
        <defs>
          <linearGradient id="hoNightSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E3145" />
            <stop offset="65%" stopColor="#355570" />
            <stop offset="100%" stopColor="#6D8496" />
          </linearGradient>
        </defs>
        <rect width="520" height="330" fill="url(#hoNightSky)" />
        <circle cx="80" cy="48" r="2" fill="#FFF3D1" />
        <circle cx="150" cy="36" r="1.8" fill="#FFF3D1" />
        <circle cx="240" cy="54" r="2.2" fill="#FFF3D1" />
        <circle cx="310" cy="32" r="1.6" fill="#FFF3D1" />
        <circle cx="470" cy="60" r="2" fill="#FFF3D1" />
        {/* Calm distant lake */}
        <rect x="0" y="196" width="520" height="44" fill="#466987" />
        {/* Bethlehem hills */}
        <path d="M0 198 Q120 142 250 192 Q380 140 520 184 L520 330 L0 330 Z" fill="#5D7350" stroke="#2B1D14" strokeWidth="2.5" />
        <path d="M0 242 Q170 212 340 250 Q440 226 520 244 L520 330 L0 330 Z" fill="#6B8058" stroke="#2B1D14" strokeWidth="2.5" />
        {/* Little Bethlehem village silhouettes */}
        <rect x="330" y="162" width="44" height="34" rx="4" fill="#F2E6D0" stroke="#2B1D14" strokeWidth="2.2" />
        <rect x="344" y="172" width="12" height="14" rx="2" fill="#E09F3E" />
        <rect x="382" y="154" width="38" height="42" rx="4" fill="#E5D3B3" stroke="#2B1D14" strokeWidth="2.2" />
        <rect x="394" y="168" width="12" height="14" rx="2" fill="#FFF3D1" />
      </>
    );
  }

  return (
    <>
      <defs>
        <linearGradient id="hoMeadowSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#DCE7F0" />
          <stop offset="100%" stopColor="#FAF5EA" />
        </linearGradient>
      </defs>
      <rect width="520" height="330" fill="url(#hoMeadowSky)" />
      <circle cx="445" cy="68" r="38" fill="#FFF3D1" opacity="0.85" />
      <ellipse cx="112" cy="64" rx="46" ry="18" fill="#FFFFFF" opacity="0.9" />
      <ellipse cx="290" cy="58" rx="38" ry="15" fill="#FFFFFF" opacity="0.85" />
      {/* Rolling Judean hills */}
      <path d="M0 198 Q145 128 290 190 Q415 138 520 182 L520 330 L0 330 Z" fill="#9BB387" stroke="#2B1D14" strokeWidth="2.5" />
      <path d="M0 238 Q165 194 330 242 Q435 206 520 236 L520 330 L0 330 Z" fill="#7D996B" stroke="#2B1D14" strokeWidth="2.5" />
      {/* Winding sandy trail */}
      <path d="M36 300 Q150 250 265 282 Q380 314 488 260" fill="none" stroke="#E5D3B3" strokeWidth="30" strokeLinecap="round" />
      {/* Wooden sheepfold */}
      <g transform="translate(36, 174)">
        <rect x="0" y="24" width="10" height="54" rx="3" fill="#8C5832" stroke="#2B1D14" strokeWidth="2.2" />
        <rect x="44" y="24" width="10" height="54" rx="3" fill="#8C5832" stroke="#2B1D14" strokeWidth="2.2" />
        <rect x="86" y="24" width="10" height="54" rx="3" fill="#8C5832" stroke="#2B1D14" strokeWidth="2.2" />
        <rect x="-2" y="34" width="102" height="8" rx="3" fill="#B6763E" stroke="#2B1D14" strokeWidth="2" />
        <rect x="-2" y="54" width="102" height="8" rx="3" fill="#B6763E" stroke="#2B1D14" strokeWidth="2" />
      </g>
      {/* Olive tree */}
      <g transform="translate(398, 122)">
        <rect x="22" y="48" width="14" height="44" rx="4" fill="#6F4729" stroke="#2B1D14" strokeWidth="2.4" />
        <circle cx="29" cy="34" r="32" fill="#6B8058" stroke="#2B1D14" strokeWidth="2.4" />
        <circle cx="17" cy="28" r="15" fill="#8AA678" opacity="0.85" />
      </g>
    </>
  );
}

export default function HiddenObjectsActivity({ onStickerEarned }) {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [foundIds, setFoundIds] = useState([]);
  const [justFound, setJustFound] = useState(null);
  const [stickerRewarded, setStickerRewarded] = useState(false);

  const scene = HIDDEN_OBJECT_SCENES[sceneIndex];
  const allFound = foundIds.length === scene.items.length;

  const switchScene = (idx) => {
    setSceneIndex(idx);
    setFoundIds([]);
    setJustFound(null);
  };

  const handleSpotItem = (item) => {
    if (foundIds.includes(item.id)) {
      return;
    }
    const nextFound = [...foundIds, item.id];
    setFoundIds(nextFound);
    setJustFound(item.label);

    if (nextFound.length === scene.items.length) {
      unlockSticker('hidden-objects', { title: 'Gentle Explorer' });
      setStickerRewarded(true);
      if (typeof onStickerEarned === 'function') {
        onStickerEarned('hidden-objects');
      }
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="storybook-badge bg-olivelight px-3 py-1 text-xs text-bark">
            Seek &amp; Find • {scene.scripture}
          </span>
          <h2 className="mt-2 font-story text-2xl font-bold text-bark">{scene.title}</h2>
          <p className="text-sm font-semibold text-barksoft">{scene.prompt}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {HIDDEN_OBJECT_SCENES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => switchScene(idx)}
              className={`storybook-btn rounded-xl px-3.5 py-2 text-xs font-extrabold ${
                idx === sceneIndex ? 'bg-amberlamp text-bark' : 'bg-parchment text-bark hover:bg-limestone'
              }`}
            >
              Scene {idx + 1}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setFoundIds([]);
              setJustFound(null);
            }}
            className="storybook-btn inline-flex items-center gap-1.5 rounded-xl bg-limestone px-3.5 py-2 text-xs font-extrabold text-bark hover:bg-sanddark"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      {/* Checklist pills */}
      <div className="flex flex-wrap gap-2">
        {scene.items.map((item) => {
          const isFound = foundIds.includes(item.id);
          return (
            <span
              key={item.id}
              className={`inline-flex items-center gap-1.5 rounded-full border-2 border-bark px-3 py-1 text-xs font-extrabold transition ${
                isFound ? 'bg-olivelight text-bark line-through opacity-85' : 'bg-parchment text-bark'
              }`}
            >
              <span aria-hidden="true">{item.emoji}</span>
              <span>{item.label}</span>
              {isFound ? <CheckCircle2 className="h-3.5 w-3.5 text-olive" aria-hidden="true" /> : null}
            </span>
          );
        })}
      </div>

      {/* Interactive SVG Storybook Canvas */}
      <div className="overflow-hidden rounded-3xl border-[2.5px] border-bark bg-limestone shadow-storybook">
        <svg
          viewBox="0 0 520 330"
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Interactive hidden objects scene: ${scene.title}`}
        >
          <SceneArtwork sceneId={scene.id} />

          {scene.items.map((item) => {
            const isFound = foundIds.includes(item.id);
            return (
              <g
                key={item.id}
                role="button"
                tabIndex={0}
                aria-label={isFound ? `${item.label} found` : `Find ${item.label}`}
                onClick={() => handleSpotItem(item)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSpotItem(item);
                  }
                }}
                style={{ cursor: isFound ? 'default' : 'pointer' }}
              >
                {isFound ? (
                  <circle
                    cx={item.x}
                    cy={item.y}
                    r={item.r}
                    fill="#FFF3D1"
                    fillOpacity="0.65"
                    stroke="#E09F3E"
                    strokeWidth="3.5"
                  />
                ) : (
                  <circle
                    cx={item.x}
                    cy={item.y}
                    r={item.r}
                    fill="#FFFFFF"
                    fillOpacity="0.01"
                  />
                )}
                <text
                  x={item.x}
                  y={item.y + 8}
                  textAnchor="middle"
                  fontSize={isFound ? '26' : '22'}
                  opacity={isFound ? '1' : '0.84'}
                >
                  {item.emoji}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Status / Celebration banner */}
      {allFound ? (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-bark bg-olivelight p-4">
          <div className="flex items-start gap-3">
            <Award className="mt-0.5 h-6 w-6 shrink-0 text-olive" aria-hidden="true" />
            <div>
              <p className="font-story text-lg font-bold text-bark">
                Wonderful Eyes! You Found All {scene.items.length} Treasures!
              </p>
              <p className="text-xs font-bold text-barksoft">
                {stickerRewarded
                  ? 'The “Gentle Explorer” sticker is now glowing in your Sticker Album!'
                  : 'Try Scene 2 or play again anytime.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => switchScene((sceneIndex + 1) % HIDDEN_OBJECT_SCENES.length)}
            className="storybook-btn rounded-xl bg-amberlamp px-4 py-2.5 text-xs font-extrabold text-bark hover:bg-amberdeep"
          >
            Next Scene →
          </button>
        </div>
      ) : justFound ? (
        <div className="flex items-center gap-2 rounded-2xl border-2 border-bark bg-amberglow/80 px-4 py-3 text-sm font-extrabold text-bark">
          <Sparkles className="h-4 w-4 text-amberdeep" aria-hidden="true" />
          <span>
            You spotted the <strong>{justFound}</strong>! ({foundIds.length} of {scene.items.length} found)
          </span>
        </div>
      ) : null}
    </div>
  );
}
