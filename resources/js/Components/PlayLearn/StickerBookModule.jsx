import { resolveAssetUrl } from '@shared/platform-bridge.js';
import {
  isStickerIdUnlocked,
  PLAY_LEARN_PROGRESS_KEYS,
  readStickerBoardState,
  SCENE_BACKGROUNDS,
  STICKER_ITEMS,
  writeJsonStorage,
} from '@shared/play-learn-catalog.js';
import {
  ArrowDown,
  ArrowUp,
  Award,
  CheckCircle2,
  LayoutGrid,
  Lock,
  Minus,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const SCALE_PRESETS = [
  { id: 'sm', label: 'Small', px: 76 },
  { id: 'md', label: 'Medium', px: 108 },
  { id: 'lg', label: 'Big', px: 144 },
];

const SCROLLBAR_STYLES = `
.lotw-sticker-scroll {
  scrollbar-width: thin;
  scrollbar-color: rgba(43, 29, 20, 0.3) transparent;
}
.lotw-sticker-scroll::-webkit-scrollbar {
  width: 8px;
}
.lotw-sticker-scroll::-webkit-scrollbar-track {
  background: transparent;
  margin: 14px 0;
}
.lotw-sticker-scroll::-webkit-scrollbar-thumb {
  background-color: rgba(43, 29, 20, 0.28);
  border-radius: 9999px;
}
.lotw-sticker-scroll::-webkit-scrollbar-thumb:hover {
  background-color: rgba(43, 29, 20, 0.45);
}
`;

export default function StickerBookModule({ unlockedIds = [], inModal = false, onClose }) {
  const [board, setBoard] = useState(() => readStickerBoardState());
  const [activeSubTab, setActiveSubTab] = useState('stickers'); // 'stickers' | 'board'
  const [selectedUid, setSelectedUid] = useState(null);
  const [clearArmed, setClearArmed] = useState(false);
  const [addedToast, setAddedToast] = useState('');

  const boardRef = useRef(null);
  const dragRef = useRef(null);
  const scrollBodyRef = useRef(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
        toastTimerRef.current = null;
      }
    };
  }, []);

  const unlockedStickers = STICKER_ITEMS.filter((item) => isStickerIdUnlocked(item, unlockedIds));
  const unlockedCount = unlockedStickers.length;
  const activeBg = SCENE_BACKGROUNDS.find((bg) => bg.id === board.backgroundId) || SCENE_BACKGROUNDS[0];

  const saveBoard = (nextBoard) => {
    setBoard(nextBoard);
    writeJsonStorage(PLAY_LEARN_PROGRESS_KEYS.STICKER_BOARD, nextBoard);
  };

  const switchSubTab = (tab) => {
    setActiveSubTab(tab);
    setClearArmed(false);
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  };

  const addStickerToBoard = (stickerItem) => {
    const uid = `${stickerItem.id}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const nextItem = {
      uid,
      stickerId: stickerItem.id,
      x: 0.25 + Math.random() * 0.5,
      y: 0.3 + Math.random() * 0.45,
      scale: 'md',
    };
    const nextBoard = {
      ...board,
      items: [...board.items, nextItem],
    };
    saveBoard(nextBoard);
    setSelectedUid(uid);
    setClearArmed(false);
    setAddedToast(`Added "${stickerItem.title}" to your Scene Board!`);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setAddedToast('');
      toastTimerRef.current = null;
    }, 2600);
    switchSubTab('board');
  };

  const updateItem = (uid, patch) => {
    const nextBoard = {
      ...board,
      items: board.items.map((item) => (item.uid === uid ? { ...item, ...patch } : item)),
    };
    saveBoard(nextBoard);
  };

  const reorderItem = (uid, dir) => {
    const idx = board.items.findIndex((item) => item.uid === uid);
    if (idx === -1) {
      return;
    }
    const target = idx + dir;
    if (target < 0 || target >= board.items.length) {
      return;
    }
    const copy = [...board.items];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    saveBoard({ ...board, items: copy });
  };

  const removeItem = (uid) => {
    saveBoard({ ...board, items: board.items.filter((item) => item.uid !== uid) });
    if (selectedUid === uid) {
      setSelectedUid(null);
    }
  };

  const handleStickerPointerDown = (event, item) => {
    event.stopPropagation();
    setSelectedUid(item.uid);
    setClearArmed(false);
    event.currentTarget.setPointerCapture?.(event.pointerId);
    dragRef.current = { uid: item.uid };
  };

  const handleBoardPointerMove = (event) => {
    if (!dragRef.current || !boardRef.current) {
      return;
    }
    const rect = boardRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return;
    }
    const nx = Math.max(0.08, Math.min(0.92, (event.clientX - rect.left) / rect.width));
    const ny = Math.max(0.1, Math.min(0.9, (event.clientY - rect.top) / rect.height));
    setBoard((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.uid === dragRef.current.uid ? { ...item, x: nx, y: ny } : item,
      ),
    }));
  };

  const handleBoardPointerUp = () => {
    if (!dragRef.current) {
      return;
    }
    dragRef.current = null;
    writeJsonStorage(PLAY_LEARN_PROGRESS_KEYS.STICKER_BOARD, board);
  };

  const selectedItem = board.items.find((item) => item.uid === selectedUid) || null;

  return (
    <div className={inModal ? 'flex min-h-0 flex-1 flex-col overflow-hidden' : 'space-y-5'}>
      <style>{SCROLLBAR_STYLES}</style>

      {/* Pinned Header + Two-Tab Switcher */}
      <div
        className={
          inModal
            ? 'shrink-0 space-y-4 border-b-2 border-sanddark bg-parchment/85 px-5 pb-4 pt-5 sm:px-7 sm:pt-6'
            : 'space-y-4'
        }
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <span className="storybook-badge bg-amberglow px-3 py-1 text-xs text-bark">
              Sticker Album &amp; Scene Board
            </span>
            <h2
              id={inModal ? 'sticker-book-title' : undefined}
              className="mt-2 font-story text-2xl font-bold text-bark sm:text-3xl"
            >
              My Sticker Book
            </h2>
            <p className="mt-0.5 text-sm font-semibold text-barksoft">
              Unlock all 12 Bible stickers by exploring activities and adventures, then arrange them on your scene board!
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-bark bg-olivelight px-3.5 py-2 text-xs font-extrabold text-bark sm:text-sm">
              <Award className="h-4 w-4 text-olive" aria-hidden="true" />
              {unlockedCount} / {STICKER_ITEMS.length}
            </span>
            {inModal && typeof onClose === 'function' ? (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Sticker Book"
                className="storybook-btn inline-flex h-10 w-10 items-center justify-center rounded-xl bg-limestone text-bark hover:bg-amberglow"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>

        {/* Two-Tab Switcher */}
        <div
          role="tablist"
          aria-label="Sticker Book views"
          className="grid grid-cols-2 gap-2.5 sm:inline-flex"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeSubTab === 'stickers'}
            onClick={() => switchSubTab('stickers')}
            className={`storybook-btn inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold sm:text-sm ${
              activeSubTab === 'stickers'
                ? 'bg-amberlamp text-bark'
                : 'bg-white text-bark hover:bg-limestone'
            }`}
          >
            <LayoutGrid className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>My Stickers</span>
            <span className="rounded-full border border-bark/30 bg-parchment px-2 py-0.5 text-[11px] font-extrabold text-bark">
              {unlockedCount}/{STICKER_ITEMS.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeSubTab === 'board'}
            onClick={() => switchSubTab('board')}
            className={`storybook-btn inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold sm:text-sm ${
              activeSubTab === 'board'
                ? 'bg-amberlamp text-bark'
                : 'bg-white text-bark hover:bg-limestone'
            }`}
          >
            <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Scene Board</span>
            <span className="rounded-full border border-bark/30 bg-parchment px-2 py-0.5 text-[11px] font-extrabold text-bark">
              {board.items.length}
            </span>
          </button>
        </div>
      </div>

      {/* Scrollable Inner Body */}
      <div
        ref={scrollBodyRef}
        className={
          inModal
            ? 'lotw-sticker-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 pr-4 sm:px-7 sm:py-6 sm:pr-5'
            : 'space-y-5'
        }
      >
        {activeSubTab === 'stickers' ? (
          <div role="tabpanel" aria-label="My Stickers" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {STICKER_ITEMS.map((sticker) => {
              const unlocked = isStickerIdUnlocked(sticker, unlockedIds);
              return (
                <div
                  key={sticker.id}
                  data-testid={`sticker-card-${sticker.id}`}
                  className={`flex flex-col items-center gap-2 rounded-2xl border-2 p-3 text-center transition ${
                    unlocked
                      ? 'border-bark bg-parchment shadow-storybook-soft'
                      : 'border-bark/25 bg-limestone/70'
                  }`}
                >
                  <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-white/60 p-1">
                    <img
                      src={resolveAssetUrl(sticker.iconPath)}
                      alt={sticker.title}
                      className={`h-full w-full object-contain ${
                        unlocked ? '' : 'opacity-25 grayscale contrast-75'
                      }`}
                      loading="lazy"
                    />
                    {unlocked ? (
                      <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-olive text-white">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      </span>
                    ) : (
                      <span className="absolute inset-0 flex items-center justify-center">
                        <Lock className="h-6 w-6 text-barksoft/80" aria-hidden="true" />
                      </span>
                    )}
                  </div>
                  <h3 className="font-story text-sm font-bold leading-snug text-bark">
                    {sticker.title}
                  </h3>
                  {unlocked ? (
                    <button
                      type="button"
                      onClick={() => addStickerToBoard(sticker)}
                      className="storybook-btn mt-auto inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-amberlamp px-3 py-1.5 text-[11px] font-extrabold text-bark hover:bg-amberdeep"
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                      Add to Scene
                    </button>
                  ) : (
                    <p className="mt-auto text-[11px] font-semibold leading-snug text-barksoft">
                      {sticker.hint}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div
            role="tabpanel"
            aria-label="Scene Board"
            className="space-y-4 rounded-3xl border-[2.5px] border-bark bg-parchment p-4 sm:p-5"
          >
            {addedToast ? (
              <div className="rounded-2xl border-2 border-olive/50 bg-olivelight px-4 py-2 text-center text-xs font-extrabold text-bark sm:text-sm">
                {addedToast} Drag it anywhere on your scene!
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-story text-xl font-bold text-bark">My Sticker Scene Board</h3>
                <p className="text-xs font-semibold text-barksoft">
                  Drag unlocked stickers anywhere on the background. Everything saves automatically!
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {SCENE_BACKGROUNDS.map((bg) => (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => saveBoard({ ...board, backgroundId: bg.id })}
                    className={`rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold ${
                      board.backgroundId === bg.id
                        ? 'border-bark bg-dusk text-parchment'
                        : 'border-bark/25 bg-white text-bark'
                    }`}
                  >
                    {bg.label}
                  </button>
                ))}
              </div>
            </div>

            <div
              ref={boardRef}
              onPointerDown={() => setSelectedUid(null)}
              onPointerMove={handleBoardPointerMove}
              onPointerUp={handleBoardPointerUp}
              onPointerCancel={handleBoardPointerUp}
              className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border-2 border-bark"
              style={{ background: activeBg.style, touchAction: 'none' }}
            >
              {board.items.length === 0 ? (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
                  <p className="text-sm font-extrabold text-bark/80">
                    No stickers placed yet! Pick an unlocked sticker to decorate this scene.
                  </p>
                  <button
                    type="button"
                    onClick={() => switchSubTab('stickers')}
                    className="storybook-btn inline-flex items-center gap-1.5 rounded-2xl bg-amberlamp px-4 py-2 text-xs font-extrabold text-bark hover:bg-amberdeep"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Choose Stickers
                  </button>
                </div>
              ) : null}

              {board.items.map((item) => {
                const meta = STICKER_ITEMS.find((s) => s.id === item.stickerId);
                if (!meta) {
                  return null;
                }
                const scaleObj = SCALE_PRESETS.find((s) => s.id === item.scale) || SCALE_PRESETS[1];
                const isSelected = selectedUid === item.uid;
                return (
                  <button
                    key={item.uid}
                    type="button"
                    onPointerDown={(e) => handleStickerPointerDown(e, item)}
                    aria-label={`Move ${meta.title}`}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-grab select-none rounded-2xl p-1 active:cursor-grabbing ${
                      isSelected ? 'ring-2 ring-amberlamp ring-offset-1' : ''
                    }`}
                    style={{
                      left: `${item.x * 100}%`,
                      top: `${item.y * 100}%`,
                      width: scaleObj.px,
                      height: scaleObj.px,
                      touchAction: 'none',
                    }}
                  >
                    <img
                      src={resolveAssetUrl(meta.stickerPath)}
                      alt={meta.title}
                      draggable={false}
                      className="h-full w-full select-none object-contain"
                    />
                  </button>
                );
              })}
            </div>

            {/* Selected Sticker Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              {selectedItem ? (
                <div className="flex flex-wrap items-center gap-2">
                  {SCALE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => updateItem(selectedItem.uid, { scale: preset.id })}
                      className={`rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold ${
                        selectedItem.scale === preset.id
                          ? 'border-bark bg-amberlamp text-bark'
                          : 'border-bark/25 bg-white text-bark'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => reorderItem(selectedItem.uid, 1)}
                    className="rounded-xl border-2 border-bark/25 bg-white p-1.5 text-bark"
                    title="Bring forward"
                    aria-label="Bring forward"
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => reorderItem(selectedItem.uid, -1)}
                    className="rounded-xl border-2 border-bark/25 bg-white p-1.5 text-bark"
                    title="Send back"
                    aria-label="Send back"
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(selectedItem.uid)}
                    className="inline-flex items-center gap-1 rounded-xl border-2 border-bark/25 bg-white px-2.5 py-1.5 text-xs font-extrabold text-bark"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    Remove
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => switchSubTab('stickers')}
                  className="storybook-btn inline-flex items-center gap-1 rounded-xl bg-limestone px-3 py-1.5 text-xs font-extrabold text-bark hover:bg-amberglow"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add More Stickers
                </button>
              )}

              {board.items.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    if (!clearArmed) {
                      setClearArmed(true);
                      return;
                    }
                    saveBoard({ ...board, items: [] });
                    setSelectedUid(null);
                    setClearArmed(false);
                  }}
                  className={`inline-flex items-center gap-1 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold ${
                    clearArmed ? 'border-bark bg-amberlamp text-bark' : 'border-bark/25 bg-white text-barksoft'
                  }`}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {clearArmed ? 'Tap Again to Clear' : 'Clear Scene'}
                </button>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
