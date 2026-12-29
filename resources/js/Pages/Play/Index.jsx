import WhoAmIQuiz from '@/Components/WhoAmIQuiz';
import SiteLayout from '@/Layouts/SiteLayout';
import { readStickerBook, STICKER_CATALOG } from '@/lib/stickerBook';
import { Head, Link } from '@inertiajs/react';
import { Award, CheckCircle2, Compass, Lock, Palette, Play, Search, Sparkles, X } from 'lucide-react';
import { useEffect, useState } from 'react';

const TABS = [
  { id: 'hidden-objects', label: 'Hidden Objects', Icon: Search },
  { id: 'coloring-studio', label: 'Coloring Studio', Icon: Palette },
  { id: 'family-quiz', label: 'Family Quiz', Icon: Sparkles },
  { id: 'adventures', label: 'Adventures', Icon: Compass },
];

function StickerIcon({ type, unlocked }) {
  const stroke = unlocked ? '#2B1D14' : '#8A7868';
  const fill = unlocked ? '#FAF5EA' : '#E7DFD2';

  if (type === 'sheep') {
    return (
      <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden="true">
        <circle cx="25" cy="30" r="12" fill={fill} stroke={stroke} strokeWidth="3" />
        <circle cx="38" cy="25" r="11" fill={fill} stroke={stroke} strokeWidth="3" />
        <circle cx="42" cy="37" r="10.5" fill={fill} stroke={stroke} strokeWidth="3" />
        <circle cx="27" cy="38" r="10" fill={fill} stroke={stroke} strokeWidth="3" />
        <circle cx="33" cy="33" r="10" fill={fill} />
        <ellipse cx="16" cy="33" rx="7" ry="8" fill={unlocked ? '#4A3525' : '#A89888'} stroke={stroke} strokeWidth="2.8" />
        <circle cx="14" cy="31" r="1.6" fill={unlocked ? '#FAF5EA' : '#D6CCC0'} />
        <path d="M25 46 L25 53 M37 46 L37 53" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (type === 'search') {
    return (
      <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden="true">
        <circle cx="28" cy="28" r="15" fill={unlocked ? '#E6EEDF' : '#E7DFD2'} stroke={stroke} strokeWidth="3.2" />
        <circle cx="28" cy="28" r="9" fill={unlocked ? '#FAF5EA' : '#F2ECE3'} stroke={stroke} strokeWidth="2" />
        <path d="M39 39 L52 52" stroke={unlocked ? '#C68324' : '#8A7868'} strokeWidth="6" strokeLinecap="round" />
        <circle cx="28" cy="28" r="3" fill={unlocked ? '#E09F3E' : '#B8AAA0'} />
      </svg>
    );
  }

  if (type === 'palette') {
    return (
      <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden="true">
        <path
          d="M32 10 C18 10 8 20 8 33 C8 46 18 54 30 54 C36 54 39 50 39 46 C39 43 37 41 37 39 C37 36 40 34 43 34 C51 34 56 29 56 22 C56 15 45 10 32 10 Z"
          fill={unlocked ? '#DCE7F0' : '#E7DFD2'}
          stroke={stroke}
          strokeWidth="3"
        />
        <circle cx="22" cy="26" r="3.5" fill={unlocked ? '#E09F3E' : '#B8AAA0'} stroke={stroke} strokeWidth="1.5" />
        <circle cx="32" cy="20" r="3.5" fill={unlocked ? '#6B8058' : '#B8AAA0'} stroke={stroke} strokeWidth="1.5" />
        <circle cx="44" cy="22" r="3.5" fill={unlocked ? '#C97E42' : '#B8AAA0'} stroke={stroke} strokeWidth="1.5" />
        <circle cx="19" cy="39" r="3.5" fill={unlocked ? '#355570' : '#B8AAA0'} stroke={stroke} strokeWidth="1.5" />
      </svg>
    );
  }

  if (type === 'boat') {
    return (
      <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden="true">
        <path
          d="M12 39 L52 39 L45 50 L19 50 Z"
          fill={unlocked ? '#B6763E' : '#C8BEB2'}
          stroke={stroke}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <line x1="31" y1="39" x2="31" y2="14" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
        <path
          d="M32 16 Q46 22 44 35 L32 35 Z"
          fill={unlocked ? '#FFF3D1' : '#E7DFD2'}
          stroke={stroke}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <circle cx="17" cy="31" r="3.5" fill={unlocked ? '#E09F3E' : '#B8AAA0'} stroke={stroke} strokeWidth="1.8" />
        <path d="M8 52 Q20 48 32 52 T56 52" fill="none" stroke={unlocked ? '#5D8AA8' : '#A89888'} strokeWidth="2.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (type === 'lantern') {
    return (
      <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden="true">
        <circle cx="32" cy="35" r="18" fill={unlocked ? '#FFF3D1' : 'none'} opacity="0.85" />
        <path d="M26 16 Q32 8 38 16" fill="none" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
        <rect x="20" y="18" width="24" height="5" rx="2.5" fill={unlocked ? '#8C5832' : '#B8AAA0'} stroke={stroke} strokeWidth="2.5" />
        <rect x="22" y="23" width="20" height="24" rx="5" fill={unlocked ? '#E09F3E' : '#E7DFD2'} stroke={stroke} strokeWidth="3" />
        <path d="M32 29 Q36 35 32 41 Q28 35 32 29 Z" fill={unlocked ? '#FFF3D1' : '#C8BEB2'} stroke={stroke} strokeWidth="1.6" />
        <rect x="19" y="47" width="26" height="5" rx="2.5" fill={unlocked ? '#8C5832' : '#B8AAA0'} stroke={stroke} strokeWidth="2.5" />
      </svg>
    );
  }

  if (type === 'wave') {
    return (
      <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden="true">
        <path
          d="M8 38 Q18 20 30 30 Q36 16 48 26 Q54 32 56 38 Q56 49 44 49 L20 49 Q8 49 8 38 Z"
          fill={unlocked ? '#355570' : '#C8BEB2'}
          stroke={stroke}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M16 34 Q24 27 32 33 Q40 27 48 33"
          fill="none"
          stroke={unlocked ? '#FAF5EA' : '#E7DFD2'}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle cx="48" cy="16" r="4" fill={unlocked ? '#E09F3E' : '#B8AAA0'} stroke={stroke} strokeWidth="1.8" />
        <path d="M12 43 Q22 39 32 43 T52 43" fill="none" stroke={unlocked ? '#90B8D4' : '#A89888'} strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }

  if (type === 'dove') {
    return (
      <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden="true">
        <path
          d="M10 38 Q22 34 26 24 Q20 14 28 12 Q36 12 38 22 Q48 16 54 20 Q46 30 42 36 Q42 46 30 46 Q20 46 16 40 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path d="M36 22 Q40 26 35 30" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        <path d="M49 21 L56 18" stroke={unlocked ? '#6B8058' : '#8A7868'} strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="43" cy="24" r="1.6" fill={stroke} />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden="true">
      <rect x="14" y="10" width="36" height="44" rx="5" fill={unlocked ? '#B6763E' : '#C8BEB2'} stroke={stroke} strokeWidth="3" />
      <rect x="20" y="16" width="24" height="32" rx="3" fill={unlocked ? '#463529' : '#96887B'} stroke={stroke} strokeWidth="2" />
      <path d="M25 27 H39 M25 34 H35 M25 41 H38" stroke={unlocked ? '#FFF3D1' : '#DFD7CD'} strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

function BoatOfPeaceIllustration() {
  return (
    <svg
      viewBox="0 0 520 340"
      className="h-auto w-full rounded-2xl border-2 border-bark bg-[#F4D06F]"
      role="img"
      aria-label="Warm storybook illustration of a wooden boat with a cream sail and glowing bow lantern gliding calmly across a golden sunset Sea of Galilee"
    >
      <defs>
        <linearGradient id="bopHubSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F7DC88" />
          <stop offset="55%" stopColor="#F0B954" />
          <stop offset="100%" stopColor="#E09F3E" />
        </linearGradient>
        <linearGradient id="bopHubWater" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5D8AA8" />
          <stop offset="100%" stopColor="#355570" />
        </linearGradient>
      </defs>

      {/* Sunset sky */}
      <rect width="520" height="205" fill="url(#bopHubSky)" />
      <circle cx="388" cy="126" r="56" fill="#FFF3D1" opacity="0.45" />
      <circle cx="388" cy="126" r="34" fill="#FFF3D1" />

      {/* Soft clouds */}
      <g fill="#FAF5EA" opacity="0.88">
        <ellipse cx="106" cy="70" rx="46" ry="16" />
        <ellipse cx="136" cy="62" rx="28" ry="14" />
        <ellipse cx="290" cy="62" rx="34" ry="13" />
      </g>

      {/* White dove gliding */}
      <path
        d="M196 92 Q206 82 214 90 Q222 82 232 92"
        fill="none"
        stroke="#FAF5EA"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Rolling Galilean hills */}
      <path d="M0 176 Q120 120 265 166 Q390 128 520 164 L520 206 L0 206 Z" fill="#8B9D6D" stroke="#2B1D14" strokeWidth="2.5" />
      <path d="M0 188 Q155 152 308 186 Q430 160 520 184 L520 208 L0 208 Z" fill="#6B8058" stroke="#2B1D14" strokeWidth="2.5" />

      {/* Calm sunset sea */}
      <rect y="198" width="520" height="142" fill="url(#bopHubWater)" />
      <line x1="0" y1="198" x2="520" y2="198" stroke="#2B1D14" strokeWidth="2.5" />

      {/* Sun reflection shimmer */}
      <g fill="#FFF3D1" opacity="0.55">
        <rect x="352" y="210" width="72" height="7" rx="3.5" />
        <rect x="364" y="226" width="52" height="6" rx="3" />
        <rect x="358" y="244" width="60" height="5" rx="2.5" />
        <rect x="372" y="264" width="38" height="5" rx="2.5" />
      </g>

      {/* Gentle rolling waves */}
      <path d="M0 242 Q64 230 128 242 T256 242 T384 242 T520 242" fill="none" stroke="#90B8D4" strokeWidth="4" strokeLinecap="round" opacity="0.65" />
      <path d="M0 286 Q72 272 144 286 T288 286 T432 286 T520 286" fill="none" stroke="#FAF5EA" strokeWidth="3.5" strokeLinecap="round" opacity="0.45" />
      <path d="M0 314 Q65 304 130 314 T260 314 T390 314 T520 314" fill="none" stroke="#90B8D4" strokeWidth="3.5" strokeLinecap="round" opacity="0.55" />

      {/* Golden Peace Wave ripple around boat */}
      <ellipse cx="212" cy="256" rx="112" ry="26" fill="none" stroke="#FFF3D1" strokeWidth="3.5" opacity="0.72" />
      <ellipse cx="212" cy="256" rx="146" ry="34" fill="none" stroke="#E09F3E" strokeWidth="2.5" opacity="0.55" />

      {/* Golden collectible stars ahead */}
      {[
        [338, 224, 1],
        [388, 208, 0.85],
        [438, 222, 1.05],
      ].map(([cx, cy, s], i) => (
        <g key={i} transform={`translate(${cx}, ${cy}) scale(${s})`}>
          <circle cx="0" cy="0" r="16" fill="#FFF3D1" opacity="0.45" />
          <path
            d="M0 -11 L3.2 -3.6 L11 -2.8 L5 2.6 L6.8 10.4 L0 6.4 L-6.8 10.4 L-5 2.6 L-11 -2.8 L-3.2 -3.6 Z"
            fill="#FFD166"
            stroke="#2B1D14"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
      ))}

      {/* Wooden Boat */}
      <g transform="translate(116, 126)">
        {/* Wake foam */}
        <path d="M18 128 Q-12 134 -44 126" fill="none" stroke="#FAF5EA" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
        {/* Mast & yard */}
        <line x1="90" y1="22" x2="90" y2="112" stroke="#2B1D14" strokeWidth="8" strokeLinecap="round" />
        <line x1="90" y1="22" x2="90" y2="112" stroke="#7A4C2A" strokeWidth="4" strokeLinecap="round" />
        {/* Billowing cream sail */}
        <path
          d="M93 26 Q152 52 146 98 L93 98 Z"
          fill="#FAF5EA"
          stroke="#2B1D14"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M94 50 Q128 62 128 96" fill="none" stroke="#E5D3B3" strokeWidth="3" />
        {/* Small flag */}
        <path d="M90 16 L68 23 L90 30 Z" fill="#E09F3E" stroke="#2B1D14" strokeWidth="2.2" strokeLinejoin="round" />

        {/* Little smiling sailor */}
        <circle cx="62" cy="84" r="10.5" fill="#F1C9A5" stroke="#2B1D14" strokeWidth="2.4" />
        <path d="M51 82 Q62 71 73 82" fill="#355570" stroke="#2B1D14" strokeWidth="2" />
        <circle cx="59" cy="84" r="1.5" fill="#2B1D14" />
        <circle cx="66" cy="84" r="1.5" fill="#2B1D14" />
        <path d="M59 88 Q62.5 91 66 88" fill="none" stroke="#2B1D14" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M49 104 Q62 94 75 104 Z" fill="#C97E42" stroke="#2B1D14" strokeWidth="2.4" />

        {/* Boat Hull */}
        <path
          d="M14 102 Q88 112 174 96 L152 134 Q90 144 30 134 Z"
          fill="#B6763E"
          stroke="#2B1D14"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M22 117 Q88 126 162 112" fill="none" stroke="#8C5832" strokeWidth="4" />

        {/* Warm glowing bow lantern */}
        <circle cx="174" cy="84" r="22" fill="#FFF3D1" opacity="0.65" />
        <rect x="167" y="76" width="14" height="16" rx="4" fill="#E09F3E" stroke="#2B1D14" strokeWidth="2.3" />
        <circle cx="174" cy="84" r="3" fill="#FFF3D1" />
      </g>
    </svg>
  );
}

function GoodShepherdIllustration() {
  return (
    <svg
      viewBox="0 0 520 340"
      className="h-auto w-full rounded-2xl border-2 border-bark bg-[#D7E8F2]"
      role="img"
      aria-label="Warm storybook illustration of the Good Shepherd standing on a sunny olive meadow beside gentle lost sheep and a wooden sheepfold"
    >
      {/* Calm sunlit sky */}
      <rect width="520" height="340" fill="#D7E8F2" />
      <circle cx="424" cy="70" r="42" fill="#FFF3D1" />
      <circle cx="424" cy="70" r="28" fill="#E09F3E" opacity="0.5" />

      {/* Soft clouds */}
      <g fill="#FAF5EA" opacity="0.92">
        <ellipse cx="110" cy="64" rx="44" ry="18" />
        <ellipse cx="136" cy="56" rx="28" ry="16" />
        <ellipse cx="300" cy="84" rx="38" ry="14" />
      </g>

      {/* Rolling hills */}
      <path d="M0 210 Q140 130 290 198 Q420 142 520 192 L520 340 L0 340 Z" fill="#9BB387" stroke="#2B1D14" strokeWidth="2.5" />
      <path d="M0 238 Q160 190 320 242 Q435 205 520 236 L520 340 L0 340 Z" fill="#7D996B" stroke="#2B1D14" strokeWidth="2.5" />

      {/* Winding golden path */}
      <path
        d="M52 292 Q155 245 250 278 Q350 310 470 256"
        fill="none"
        stroke="#CBB48E"
        strokeWidth="38"
        strokeLinecap="round"
      />
      <path
        d="M52 292 Q155 245 250 278 Q350 310 470 256"
        fill="none"
        stroke="#E5D3B3"
        strokeWidth="30"
        strokeLinecap="round"
      />

      {/* Wooden sheepfold pen on left */}
      <g transform="translate(26, 178)">
        <rect x="6" y="38" width="96" height="44" rx="6" fill="#C9A86A" opacity="0.4" />
        <rect x="0" y="24" width="12" height="58" rx="3" fill="#8C5832" stroke="#2B1D14" strokeWidth="2.5" />
        <rect x="44" y="24" width="12" height="58" rx="3" fill="#8C5832" stroke="#2B1D14" strokeWidth="2.5" />
        <rect x="88" y="24" width="12" height="58" rx="3" fill="#8C5832" stroke="#2B1D14" strokeWidth="2.5" />
        <rect x="-2" y="34" width="104" height="9" rx="3" fill="#A66D3E" stroke="#2B1D14" strokeWidth="2.2" />
        <rect x="-2" y="54" width="104" height="9" rx="3" fill="#A66D3E" stroke="#2B1D14" strokeWidth="2.2" />
        {/* Warm lantern */}
        <circle cx="94" cy="14" r="17" fill="#FFF3D1" opacity="0.85" />
        <rect x="87" y="6" width="14" height="16" rx="3" fill="#E09F3E" stroke="#2B1D14" strokeWidth="2.2" />
      </g>

      {/* Round olive trees */}
      <g transform="translate(392, 134)">
        <rect x="18" y="42" width="14" height="36" rx="4" fill="#6F4729" stroke="#2B1D14" strokeWidth="2.5" />
        <circle cx="25" cy="30" r="28" fill="#6B8058" stroke="#2B1D14" strokeWidth="2.5" />
        <circle cx="14" cy="24" r="14" fill="#8AA678" opacity="0.8" />
      </g>

      {/* Good Shepherd */}
      <g transform="translate(182, 152)">
        <ellipse cx="26" cy="116" rx="26" ry="7" fill="#2B1D14" opacity="0.2" />
        {/* Crook staff */}
        <path
          d="M52 114 L52 30 Q52 10 38 10 Q28 10 28 22"
          fill="none"
          stroke="#2B1D14"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M52 114 L52 30 Q52 10 38 10 Q28 10 28 22"
          fill="none"
          stroke="#8C5832"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        {/* Inner tunic & outer cloak */}
        <path d="M8 110 L14 54 Q26 46 38 54 L44 110 Z" fill="#FAF5EA" stroke="#2B1D14" strokeWidth="2.8" />
        <path d="M12 56 Q26 48 36 58 L30 108 L6 108 Z" fill="#355570" stroke="#2B1D14" strokeWidth="2.6" />
        <rect x="13" y="76" width="26" height="7" rx="3" fill="#E09F3E" stroke="#2B1D14" strokeWidth="2" />
        {/* Head & headscarf */}
        <circle cx="26" cy="36" r="15" fill="#F1C9A5" stroke="#2B1D14" strokeWidth="2.8" />
        <path d="M10 36 Q10 18 26 18 Q42 18 42 36 Q38 26 26 26 Q14 26 10 36 Z" fill="#FAF5EA" stroke="#2B1D14" strokeWidth="2.5" />
        <path d="M12 26 Q26 22 40 26" fill="none" stroke="#E09F3E" strokeWidth="4" strokeLinecap="round" />
        <circle cx="22" cy="37" r="1.8" fill="#2B1D14" />
        <circle cx="31" cy="37" r="1.8" fill="#2B1D14" />
        <path d="M22 43 Q26.5 47 31 43" fill="none" stroke="#2B1D14" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Two gentle fluffy sheep */}
      {[
        { x: 274, y: 244, scale: 1 },
        { x: 356, y: 252, scale: 0.88 },
      ].map((s, idx) => (
        <g key={idx} transform={`translate(${s.x}, ${s.y}) scale(${s.scale})`}>
          <ellipse cx="28" cy="40" rx="24" ry="6" fill="#2B1D14" opacity="0.18" />
          <line x1="16" y1="28" x2="16" y2="39" stroke="#4A3525" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="25" y1="29" x2="25" y2="39" stroke="#4A3525" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="36" y1="28" x2="36" y2="39" stroke="#4A3525" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="18" cy="18" r="12" fill="#FAF5EA" stroke="#2B1D14" strokeWidth="2.5" />
          <circle cx="31" cy="14" r="11" fill="#FAF5EA" stroke="#2B1D14" strokeWidth="2.5" />
          <circle cx="40" cy="21" r="10.5" fill="#FAF5EA" stroke="#2B1D14" strokeWidth="2.5" />
          <circle cx="28" cy="24" r="11" fill="#FAF5EA" stroke="#2B1D14" strokeWidth="2.5" />
          <circle cx="28" cy="19" r="11" fill="#FAF5EA" />
          <ellipse cx="8" cy="19" rx="7.5" ry="8.5" fill="#4A3525" stroke="#2B1D14" strokeWidth="2.5" />
          <circle cx="6" cy="17.5" r="1.6" fill="#FAF5EA" />
        </g>
      ))}

      {/* Wildflowers */}
      {[
        [142, 294, '#FFF3D1'],
        [244, 304, '#E09F3E'],
        [434, 296, '#FFF3D1'],
        [462, 244, '#F2E6D0'],
      ].map(([cx, cy, fill], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r="5.5" fill={fill} stroke="#2B1D14" strokeWidth="1.6" />
          <circle cx={cx} cy={cy} r="2" fill="#E09F3E" />
        </g>
      ))}
    </svg>
  );
}

export default function PlayIndex() {
  const [activeTab, setActiveTab] = useState('adventures');
  const [stickerBook, setStickerBook] = useState({ unlocked: [], stickers: {} });
  const [stickerModalOpen, setStickerModalOpen] = useState(false);

  const refreshStickers = () => {
    setStickerBook(readStickerBook());
  };

  useEffect(() => {
    refreshStickers();

    const onFocus = () => refreshStickers();
    const onStorage = () => refreshStickers();

    window.addEventListener('focus', onFocus);
    window.addEventListener('storage', onStorage);

    return () => {
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  useEffect(() => {
    if (!stickerModalOpen) {
      return undefined;
    }

    refreshStickers();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setStickerModalOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stickerModalOpen]);

  const unlockedCount = STICKER_CATALOG.filter((item) =>
    stickerBook.unlocked.includes(item.id),
  ).length;
  const shepherdRecord = stickerBook.stickers?.['good-shepherd'];
  const boatStickerIds = [
    'boat-sunset-sailor',
    'boat-lantern-keeper',
    'boat-brave-heart',
    'boat-peace-captain',
  ];
  const boatStickersEarned = boatStickerIds.filter((id) =>
    stickerBook.unlocked.includes(id),
  ).length;

  return (
    <SiteLayout>
      <Head title="Play & Learn Hub" />

      <div className="space-y-8">
        {/* Hero Header */}
        <section className="storybook-card rounded-3xl bg-limestone/80 p-6 sm:p-9">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="storybook-badge gap-1.5 bg-olivelight px-3 py-1 text-xs text-bark">
                  <span className="h-2 w-2 rounded-full bg-olive" aria-hidden="true" />
                  Kids Safe Mode
                </span>
                <span className="storybook-badge bg-amberglow px-3 py-1 text-xs text-bark">
                  Zero Ads
                </span>
                <span className="storybook-badge bg-dusklight px-3 py-1 text-xs text-bark">
                  Calm Pacing
                </span>
              </div>

              <h1 className="font-story text-3xl font-bold leading-tight text-bark sm:text-4xl lg:text-5xl">
                Play &amp; Learn Hub
              </h1>
              <p className="text-base font-semibold leading-relaxed text-barksoft sm:text-lg">
                Peaceful, low-stimulation Bible games, printable activities, and family quizzes designed for ages 3 to 8 — zero timers, zero ads, and plenty of gentle wonder.
              </p>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={() => {
                  refreshStickers();
                  setStickerModalOpen(true);
                }}
                className="storybook-btn inline-flex items-center gap-3 rounded-2xl bg-amberglow px-5 py-3.5 text-sm font-extrabold text-bark hover:bg-amberlamp sm:text-base"
              >
                <Award className="h-5 w-5 shrink-0 text-bark" aria-hidden="true" />
                <span>Sticker Book</span>
                <span className="inline-flex items-center rounded-full border-2 border-bark bg-parchment px-2.5 py-0.5 text-xs font-extrabold text-bark">
                  {unlockedCount} / {STICKER_CATALOG.length}
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* 4 Storybook Tabs */}
        <section className="space-y-6">
          <div
            role="tablist"
            aria-label="Play and Learn activities"
            className="grid grid-cols-2 gap-3 sm:grid-cols-4"
          >
            {TABS.map(({ id, label, Icon }) => {
              const isSelected = activeTab === id;
              return (
                <button
                  key={id}
                  id={`tab-${id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`panel-${id}`}
                  onClick={() => setActiveTab(id)}
                  className={`storybook-btn flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-extrabold transition-colors sm:text-base ${
                    isSelected
                      ? 'bg-amberlamp text-bark'
                      : 'bg-parchment text-bark hover:bg-limestone'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Panel 1: Hidden Objects */}
          {activeTab === 'hidden-objects' ? (
            <div
              id="panel-hidden-objects"
              role="tabpanel"
              aria-labelledby="tab-hidden-objects"
              className="storybook-card rounded-3xl bg-parchment p-6 sm:p-9"
            >
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <div className="rounded-2xl border-2 border-bark bg-olivelight p-6 text-center">
                    <svg
                      viewBox="0 0 280 200"
                      className="mx-auto h-auto w-full max-w-[260px]"
                      role="img"
                      aria-label="Calm storybook magnifying glass hovering over meadow flowers and tiny hidden treasures"
                    >
                      <rect x="8" y="8" width="264" height="184" rx="18" fill="#FAF5EA" stroke="#2B1D14" strokeWidth="3" />
                      <path d="M8 140 Q90 112 180 144 Q230 130 272 138 L272 174 Q272 192 254 192 L26 192 Q8 192 8 174 Z" fill="#8AA678" stroke="#2B1D14" strokeWidth="2.5" />
                      <circle cx="72" cy="148" r="7" fill="#FFF3D1" stroke="#2B1D14" strokeWidth="2" />
                      <circle cx="218" cy="154" r="6" fill="#E09F3E" stroke="#2B1D14" strokeWidth="2" />
                      <circle cx="136" cy="100" r="40" fill="#DCE7F0" fillOpacity="0.65" stroke="#2B1D14" strokeWidth="4" />
                      <circle cx="136" cy="100" r="10" fill="#E09F3E" stroke="#2B1D14" strokeWidth="2.2" />
                      <path d="M165 129 L204 168" stroke="#8C5832" strokeWidth="11" strokeLinecap="round" />
                      <path d="M165 129 L204 168" stroke="#2B1D14" strokeWidth="2.5" fill="none" />
                    </svg>
                  </div>
                </div>
                <div className="space-y-4 lg:col-span-7">
                  <span className="storybook-badge bg-olivelight px-3 py-1 text-xs text-bark">
                    Seek &amp; Find Printables
                  </span>
                  <h2 className="font-story text-2xl font-bold text-bark sm:text-3xl">
                    Quiet Hidden Objects Packs
                  </h2>
                  <p className="text-base font-semibold leading-relaxed text-barksoft">
                    Curl up at the kitchen table with our gentle seek-and-find activity sheets. Spot lanterns, olive branches, scrolls, and little lambs hidden inside peaceful Bible story scenes.
                  </p>
                  <div className="pt-1">
                    <Link
                      href={route('printables.index')}
                      className="storybook-btn inline-flex items-center gap-2 rounded-2xl bg-amberlamp px-6 py-3.5 text-sm font-extrabold text-bark hover:bg-amberdeep sm:text-base"
                    >
                      <Search className="h-4 w-4" aria-hidden="true" />
                      <span>Browse Printable Packs</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {/* Tab Panel 2: Coloring Studio */}
          {activeTab === 'coloring-studio' ? (
            <div
              id="panel-coloring-studio"
              role="tabpanel"
              aria-labelledby="tab-coloring-studio"
              className="storybook-card rounded-3xl bg-parchment p-6 sm:p-9"
            >
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <div className="rounded-2xl border-2 border-bark bg-dusklight p-6 text-center">
                    <svg
                      viewBox="0 0 280 200"
                      className="mx-auto h-auto w-full max-w-[260px]"
                      role="img"
                      aria-label="Storybook coloring page with warm crayons in olive, gold, and dusk blue"
                    >
                      <rect x="34" y="20" width="166" height="160" rx="12" fill="#FAF5EA" stroke="#2B1D14" strokeWidth="3" />
                      <circle cx="116" cy="82" r="34" fill="#FFF3D1" stroke="#2B1D14" strokeWidth="2.5" strokeDasharray="6 4" />
                      <path d="M58 148 Q116 112 174 148" fill="none" stroke="#6B8058" strokeWidth="4" strokeLinecap="round" />
                      <g transform="translate(198, 28) rotate(12)">
                        <rect width="18" height="122" rx="4" fill="#E09F3E" stroke="#2B1D14" strokeWidth="2.5" />
                        <polygon points="0,122 18,122 9,140" fill="#FAF5EA" stroke="#2B1D14" strokeWidth="2.5" />
                      </g>
                      <g transform="translate(226, 42) rotate(18)">
                        <rect width="18" height="110" rx="4" fill="#6B8058" stroke="#2B1D14" strokeWidth="2.5" />
                        <polygon points="0,110 18,110 9,126" fill="#FAF5EA" stroke="#2B1D14" strokeWidth="2.5" />
                      </g>
                    </svg>
                  </div>
                </div>
                <div className="space-y-4 lg:col-span-7">
                  <span className="storybook-badge bg-dusklight px-3 py-1 text-xs text-bark">
                    Screen-Free Quiet Time
                  </span>
                  <h2 className="font-story text-2xl font-bold text-bark sm:text-3xl">
                    Storybook Coloring Studio
                  </h2>
                  <p className="text-base font-semibold leading-relaxed text-barksoft">
                    Print crisp, gentle line-art pages from our episodes for calm afternoons, homeschool tables, and Sunday School classrooms. Color together while listening to God&rsquo;s Word!
                  </p>
                  <div className="pt-1">
                    <Link
                      href={route('printables.index')}
                      className="storybook-btn inline-flex items-center gap-2 rounded-2xl bg-amberlamp px-6 py-3.5 text-sm font-extrabold text-bark hover:bg-amberdeep sm:text-base"
                    >
                      <Palette className="h-4 w-4" aria-hidden="true" />
                      <span>Open Coloring Printables</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {/* Tab Panel 3: Family Quiz */}
          {activeTab === 'family-quiz' ? (
            <div
              id="panel-family-quiz"
              role="tabpanel"
              aria-labelledby="tab-family-quiz"
              className="storybook-card overflow-hidden rounded-3xl"
            >
              <WhoAmIQuiz id="play-family-quiz" />
            </div>
          ) : null}

          {/* Tab Panel 4: Adventures (Default Active) */}
          {activeTab === 'adventures' ? (
            <div
              id="panel-adventures"
              role="tabpanel"
              aria-labelledby="tab-adventures"
              className="space-y-6"
            >
              <div className="storybook-card rounded-3xl bg-parchment p-6 sm:p-9">
                <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                  <div className="lg:col-span-6">
                    <img
                      src="/assets/games/good-shepherd/cover.jpg"
                      alt="The Good Shepherd's Path — a young shepherd guiding three little lambs along a sunny path"
                      className="h-auto w-full rounded-2xl border-2 border-bark object-cover shadow-[0_3px_0_#2B1D14]"
                    />
                  </div>

                  <div className="space-y-4 lg:col-span-6">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="storybook-badge bg-amberglow px-3 py-1 text-xs text-bark">
                        Featured Interactive Game
                      </span>
                      {shepherdRecord ? (
                        <span className="storybook-badge gap-1 bg-olivelight px-3 py-1 text-xs text-bark">
                          <CheckCircle2 className="h-3.5 w-3.5 text-olive" aria-hidden="true" />
                          Sticker Earned
                        </span>
                      ) : null}
                    </div>

                    <h2 className="font-story text-3xl font-bold leading-tight text-bark sm:text-4xl">
                      The Good Shepherd&rsquo;s Path
                    </h2>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border-2 border-bark bg-olivelight px-3 py-1 text-xs font-extrabold text-bark">
                        Zero Timers
                      </span>
                      <span className="rounded-full border-2 border-bark bg-dusklight px-3 py-1 text-xs font-extrabold text-bark">
                        Keyboard &amp; Touch
                      </span>
                      <span className="rounded-full border-2 border-bark bg-limestone px-3 py-1 text-xs font-extrabold text-bark">
                        20 Levels • 4 Chapters
                      </span>
                    </div>

                    <p className="text-base font-semibold leading-relaxed text-barksoft">
                      Walk gently across sunny meadows, wooden bridges, and starlit hills. Play the Shepherd&rsquo;s flute to hear every lost little lamb reply, then guide them safely home to the sheepfold!
                    </p>

                    <blockquote className="rounded-2xl border-2 border-bark bg-amberglow/80 px-4 py-3 text-sm font-bold text-bark">
                      <span className="font-story italic">
                        &ldquo;He goes after the lost sheep until he finds it.&rdquo;
                      </span>{' '}
                      <span className="text-xs font-extrabold text-barksoft">
                        — Luke 15:4 (NIrV)
                      </span>
                    </blockquote>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <Link
                        href={route('play.good-shepherd')}
                        className="storybook-btn inline-flex items-center gap-2.5 rounded-2xl bg-amberlamp px-7 py-4 font-story text-lg font-bold text-bark hover:bg-amberdeep"
                      >
                        <Play className="h-5 w-5 fill-bark" aria-hidden="true" />
                        <span>Play Now</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          refreshStickers();
                          setStickerModalOpen(true);
                        }}
                        className="storybook-btn inline-flex items-center gap-2 rounded-2xl bg-limestone px-5 py-3.5 text-sm font-extrabold text-bark hover:bg-sanddark"
                      >
                        <Award className="h-4 w-4" aria-hidden="true" />
                        <span>View Stickers</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="storybook-card rounded-3xl bg-parchment p-6 sm:p-9">
                <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                  <div className="lg:col-span-6">
                    <img
                      src="/assets/games/boat-of-peace/cover.jpg"
                      alt="The Boat of Peace — a joyful child sailing a wooden boat with a glowing lantern toward a sunny Galilean harbor"
                      className="h-auto w-full rounded-2xl border-2 border-bark object-cover shadow-[0_3px_0_#2B1D14]"
                    />
                  </div>

                  <div className="space-y-4 lg:col-span-6">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="storybook-badge bg-dusklight px-3 py-1 text-xs text-bark">
                        Calm Sailing Adventure
                      </span>
                      {boatStickersEarned > 0 ? (
                        <span className="storybook-badge gap-1 bg-olivelight px-3 py-1 text-xs text-bark">
                          <CheckCircle2 className="h-3.5 w-3.5 text-olive" aria-hidden="true" />
                          {boatStickersEarned} / {boatStickerIds.length} Stickers Earned
                        </span>
                      ) : null}
                    </div>

                    <h2 className="font-story text-3xl font-bold leading-tight text-bark sm:text-4xl">
                      The Boat of Peace
                    </h2>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border-2 border-bark bg-olivelight px-3 py-1 text-xs font-extrabold text-bark">
                        Zero Timers
                      </span>
                      <span className="rounded-full border-2 border-bark bg-dusklight px-3 py-1 text-xs font-extrabold text-bark">
                        3 Difficulty Modes
                      </span>
                      <span className="rounded-full border-2 border-bark bg-limestone px-3 py-1 text-xs font-extrabold text-bark">
                        20 Stages • 4 Chapters
                      </span>
                    </div>

                    <p className="text-base font-semibold leading-relaxed text-barksoft">
                      Steer your cozy wooden boat from golden afternoon through starlit waves to morning light on the shore. Gather glowing stars and send out a gentle Peace Wave to calm the sea!
                    </p>

                    <blockquote className="rounded-2xl border-2 border-bark bg-amberglow/80 px-4 py-3 text-sm font-bold text-bark">
                      <span className="font-story italic">
                        &ldquo;He said to the waves, &lsquo;Quiet! Be still!&rsquo; Then the wind died down. It was completely calm.&rdquo;
                      </span>{' '}
                      <span className="text-xs font-extrabold text-barksoft">
                        — Mark 4:39 (NIrV)
                      </span>
                    </blockquote>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <Link
                        href={route('play.boat-of-peace')}
                        className="storybook-btn inline-flex items-center gap-2.5 rounded-2xl bg-amberlamp px-7 py-4 font-story text-lg font-bold text-bark hover:bg-amberdeep"
                      >
                        <Play className="h-5 w-5 fill-bark" aria-hidden="true" />
                        <span>Play Now</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          refreshStickers();
                          setStickerModalOpen(true);
                        }}
                        className="storybook-btn inline-flex items-center gap-2 rounded-2xl bg-limestone px-5 py-3.5 text-sm font-extrabold text-bark hover:bg-sanddark"
                      >
                        <Award className="h-4 w-4" aria-hidden="true" />
                        <span>View Stickers</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </section>
      </div>

      {/* Sticker Book Modal */}
      {stickerModalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-bark/45 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sticker-book-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setStickerModalOpen(false);
            }
          }}
        >
          <div className="storybook-card relative max-h-[88dvh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-parchment p-6 sm:p-8">
            <button
              type="button"
              onClick={() => setStickerModalOpen(false)}
              aria-label="Close Sticker Book"
              className="storybook-btn absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-limestone text-bark hover:bg-amberglow"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="mb-6 pr-12">
              <span className="storybook-badge bg-amberglow px-3 py-1 text-xs text-bark">
                Saved on this device only • {unlockedCount} / {STICKER_CATALOG.length} Collected
              </span>
              <h2
                id="sticker-book-title"
                className="mt-3 font-story text-3xl font-bold text-bark"
              >
                My Sticker Book
              </h2>
              <p className="mt-1 text-sm font-semibold text-barksoft">
                Play calmly and collect joyful Bible storybook stickers — no account needed!
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {STICKER_CATALOG.map((sticker) => {
                const record = stickerBook.stickers?.[sticker.id];
                const isUnlocked = stickerBook.unlocked.includes(sticker.id);
                const levelsCompleted = Array.isArray(record?.levelsCompleted)
                  ? record.levelsCompleted
                  : [];

                return (
                  <div
                    key={sticker.id}
                    className={`rounded-2xl border-2 border-bark p-4 transition-colors ${
                      isUnlocked
                        ? 'bg-gradient-to-br from-amberglow to-[#F5CF7B] shadow-[0_3px_0_#2B1D14]'
                        : 'bg-limestone/70 opacity-85'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-bark ${
                          isUnlocked ? 'bg-parchment' : 'bg-parchment/60'
                        }`}
                      >
                        <StickerIcon type={sticker.icon} unlocked={isUnlocked} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          {isUnlocked ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
                          ) : (
                            <Lock className="h-3.5 w-3.5 shrink-0 text-barksoft" aria-hidden="true" />
                          )}
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-barksoft">
                            {isUnlocked ? 'Unlocked' : 'Locked'}
                          </span>
                        </div>
                        <h3 className="font-story text-lg font-bold text-bark">
                          {sticker.title}
                        </h3>
                        <p className="text-xs font-extrabold text-barksoft">
                          {sticker.subtitle}
                        </p>
                      </div>
                    </div>

                    <p className="mt-3 text-xs font-semibold leading-relaxed text-barksoft">
                      {sticker.description}
                    </p>

                    {isUnlocked && levelsCompleted.length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {levelsCompleted.map((levelNum) => (
                          <span
                            key={levelNum}
                            className="inline-flex items-center rounded-full border border-bark bg-parchment px-2.5 py-0.5 text-[11px] font-extrabold text-bark"
                          >
                            Level {levelNum} Complete
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setStickerModalOpen(false)}
                className="storybook-btn rounded-2xl bg-amberlamp px-6 py-2.5 text-sm font-extrabold text-bark hover:bg-amberdeep"
              >
                Back to Games
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </SiteLayout>
  );
}
