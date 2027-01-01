import { useI18n } from '@/hooks/useI18n';

export function HeroJudeaScene() {
  const { t } = useI18n();

  return (
    <svg
      viewBox="0 0 640 430"
      className="block h-auto w-full"
      role="img"
      aria-label={t('common.scenes.hero_aria')}
    >
      <defs>
        <linearGradient id="duskSkyHero" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#243B4F" />
          <stop offset="55%" stopColor="#355570" />
          <stop offset="100%" stopColor="#E7B97A" />
        </linearGradient>
        <radialGradient id="lampGlowHero" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF3D1" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#E09F3E" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#E09F3E" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="640" height="430" fill="url(#duskSkyHero)" />

      <g fill="#FFF3D1">
        <circle cx="90" cy="62" r="3" />
        <circle cx="165" cy="44" r="2.2" />
        <circle cx="265" cy="78" r="2.8" />
        <circle cx="480" cy="54" r="2.5" />
        <circle cx="555" cy="88" r="3" />
        <circle cx="410" cy="105" r="2" />
        <path d="M340 42 L344 54 L356 58 L344 62 L340 74 L336 62 L324 58 L336 54 Z" fill="#FFF3D1" />
      </g>

      <path d="M128 96 A24 24 0 1 0 154 126 A19 19 0 1 1 128 96 Z" fill="#FFF3D1" stroke="#2B1D14" strokeWidth="2" />

      <path d="M0 245 Q150 190 310 235 T640 220 L640 430 L0 430 Z" fill="#5D7453" stroke="#2B1D14" strokeWidth="3" />

      <g fill="#F2E6D0" stroke="#2B1D14" strokeWidth="2.5">
        <rect x="430" y="192" width="46" height="36" rx="4" />
        <path d="M438 192 A15 12 0 0 1 468 192 Z" fill="#E5D3B3" />
        <rect x="484" y="200" width="54" height="32" rx="4" />
        <rect x="448" y="206" width="10" height="14" rx="5" fill="#E09F3E" />
        <rect x="506" y="210" width="10" height="13" rx="5" fill="#E09F3E" />
      </g>

      <path d="M0 285 Q220 240 430 288 T640 280 L640 430 L0 430 Z" fill="#6B8058" stroke="#2B1D14" strokeWidth="3" />

      <g stroke="#2B1D14" strokeWidth="3" strokeLinejoin="round">
        <path d="M98 320 C98 288, 86 270, 78 255 M98 295 C112 278, 122 268, 130 256" fill="none" strokeWidth="6" strokeLinecap="round" />
        <ellipse cx="75" cy="245" rx="34" ry="22" fill="#7F966A" />
        <ellipse cx="122" cy="248" rx="32" ry="20" fill="#6B8058" />
        <ellipse cx="98" cy="230" rx="36" ry="22" fill="#8CA376" />
      </g>

      <rect x="0" y="335" width="640" height="95" fill="#E5D3B3" stroke="#2B1D14" strokeWidth="3" />
      <line x1="0" y1="350" x2="640" y2="350" stroke="#C8B496" strokeWidth="2.5" />

      <g transform="translate(88, 344)">
        <rect x="12" y="10" width="145" height="44" rx="6" fill="#FAF5EA" stroke="#2B1D14" strokeWidth="2.5" />
        <rect x="2" y="5" width="16" height="54" rx="7" fill="#D5B588" stroke="#2B1D14" strokeWidth="2.5" />
        <rect x="150" y="5" width="16" height="54" rx="7" fill="#D5B588" stroke="#2B1D14" strokeWidth="2.5" />
        <line x1="34" y1="25" x2="132" y2="25" stroke="#8C735B" strokeWidth="3" strokeLinecap="round" />
        <line x1="34" y1="38" x2="112" y2="38" stroke="#8C735B" strokeWidth="3" strokeLinecap="round" />
      </g>

      <circle cx="430" cy="285" r="105" fill="url(#lampGlowHero)" className="lamp-halo" />

      <g transform="translate(315, 255)">
        <path d="M116 14 C126 28, 128 42, 116 52 C104 42, 106 28, 116 14 Z" fill="#FFF3D1" stroke="#2B1D14" strokeWidth="2.8" strokeLinejoin="round" />
        <path d="M116 24 C121 32, 122 41, 116 47 C110 41, 111 32, 116 24 Z" fill="#E09F3E" />
        <path d="M26 76 C26 55, 56 50, 86 58 L118 50 C125 50, 128 59, 122 67 L105 88 C90 100, 48 102, 32 88 Z" fill="#C97E42" stroke="#2B1D14" strokeWidth="3" strokeLinejoin="round" />
        <path d="M44 73 Q72 68 98 73" fill="none" stroke="#FAF5EA" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="4 6" />
        <path d="M30 70 C14 64, 14 88, 31 85" fill="none" stroke="#2B1D14" strokeWidth="3.5" strokeLinecap="round" />
        <rect x="52" y="96" width="42" height="8" rx="4" fill="#A9642E" stroke="#2B1D14" strokeWidth="2.8" />
      </g>

      <g transform="translate(480, 362)" stroke="#2B1D14" strokeWidth="2.2">
        <path d="M0 24 Q45 12 95 20" fill="none" strokeWidth="2.8" strokeLinecap="round" />
        <ellipse cx="26" cy="12" rx="11" ry="5.5" transform="rotate(-20 26 12)" fill="#6B8058" />
        <ellipse cx="52" cy="24" rx="11" ry="5.5" transform="rotate(18 52 24)" fill="#7F966A" />
        <ellipse cx="76" cy="11" rx="11" ry="5.5" transform="rotate(-15 76 11)" fill="#6B8058" />
      </g>
    </svg>
  );
}

export default function EpisodeSceneSvg({ sceneKey, className = 'h-full w-full object-cover' }) {
  const { t } = useI18n();

  switch (sceneKey) {
    case 'god-rested':
      return (
        <svg viewBox="0 0 360 200" className={className} aria-hidden="true">
          <rect width="360" height="200" fill="#355570" />
          <circle cx="280" cy="54" r="24" fill="#FFF3D1" />
          <circle cx="72" cy="46" r="2.5" fill="#FFF3D1" />
          <circle cx="140" cy="36" r="2" fill="#FFF3D1" />
          <circle cx="204" cy="60" r="2.5" fill="#FFF3D1" />
          <path d="M0 135 Q95 95 190 130 T360 122 L360 200 L0 200 Z" fill="#6B8058" stroke="#2B1D14" strokeWidth="2.5" />
          <path d="M0 162 Q140 138 360 165 L360 200 L0 200 Z" fill="#E5D3B3" stroke="#2B1D14" strokeWidth="2.5" />
          <ellipse cx="95" cy="122" rx="28" ry="18" fill="#8CA376" stroke="#2B1D14" strokeWidth="2.5" />
          <line x1="95" y1="140" x2="95" y2="156" stroke="#2B1D14" strokeWidth="4" />
        </svg>
      );
    case 'zechariah-silent':
      return (
        <svg viewBox="0 0 360 200" className={className} aria-hidden="true">
          <rect width="360" height="200" fill="#F2E6D0" />
          <rect x="30" y="20" width="300" height="160" rx="14" fill="#E5D3B3" stroke="#2B1D14" strokeWidth="2.5" />
          <circle cx="240" cy="85" r="46" fill="#FFF3D1" />
          <rect x="148" y="108" width="52" height="58" rx="4" fill="#E09F3E" stroke="#2B1D14" strokeWidth="2.5" />
          <path d="M174 102 C166 86, 184 74, 174 56" fill="none" stroke="#FAF5EA" strokeWidth="4" strokeLinecap="round" />
          <circle cx="102" cy="96" r="15" fill="#D5A882" stroke="#2B1D14" strokeWidth="2.5" />
          <path d="M80 166 C80 128, 124 128, 124 166 Z" fill="#FAF5EA" stroke="#2B1D14" strokeWidth="2.5" />
        </svg>
      );
    case 'angel-visited-mary':
      return (
        <svg viewBox="0 0 360 200" className={className} aria-hidden="true">
          <rect width="360" height="200" fill="#FAF5EA" />
          <path d="M210 175 L210 75 A52 52 0 0 1 314 75 L314 175 Z" fill="#6B8058" stroke="#2B1D14" strokeWidth="2.5" />
          <circle cx="115" cy="92" r="52" fill="#FFF3D1" stroke="#E09F3E" strokeWidth="2" strokeDasharray="5 5" />
          <path d="M115 58 L121 76 L139 82 L121 88 L115 106 L109 88 L91 82 L109 76 Z" fill="#E09F3E" stroke="#2B1D14" strokeWidth="2" />
          <ellipse cx="262" cy="148" rx="18" ry="24" fill="#C97E42" stroke="#2B1D14" strokeWidth="2.5" />
        </svg>
      );
    case 'baby-jumped-for-joy':
      return (
        <svg viewBox="0 0 360 200" className={className} aria-hidden="true">
          <rect width="360" height="200" fill="#E6EEDF" />
          <circle cx="64" cy="52" r="24" fill="#FFF3D1" stroke="#E09F3E" strokeWidth="2.5" />
          <path d="M0 140 Q100 92 210 132 T360 118 L360 200 L0 200 Z" fill="#6B8058" stroke="#2B1D14" strokeWidth="2.5" />
          <rect x="206" y="76" width="110" height="84" rx="8" fill="#FAF5EA" stroke="#2B1D14" strokeWidth="2.5" />
          <path d="M244 160 L244 114 A18 18 0 0 1 280 114 L280 160 Z" fill="#E09F3E" stroke="#2B1D14" strokeWidth="2.5" />
        </svg>
      );
    case 'zechariah-voice-back':
      return (
        <svg viewBox="0 0 360 200" className={className} aria-hidden="true">
          <rect width="360" height="200" fill="#FFF3D1" />
          <rect x="108" y="34" width="144" height="132" rx="12" fill="#B6763E" stroke="#2B1D14" strokeWidth="2.8" />
          <rect x="122" y="48" width="116" height="104" rx="6" fill="#463529" stroke="#2B1D14" strokeWidth="2.2" />
          <text x="180" y="108" textAnchor="middle" fill="#FFF3D1" fontFamily="Fraunces, Georgia, serif" fontWeight="bold" fontSize="22">
            {t('common.scenes.john_word')}
          </text>
        </svg>
      );
    case 'josephs-dream':
      return (
        <svg viewBox="0 0 360 200" className={className} aria-hidden="true">
          <rect width="360" height="200" fill="#243B4F" />
          <path d="M68 46 A18 18 0 1 0 90 68 A14 14 0 1 1 68 46 Z" fill="#FFF3D1" />
          <circle cx="190" cy="48" r="2.5" fill="#FFF3D1" />
          <circle cx="275" cy="60" r="3" fill="#FFF3D1" />
          <ellipse cx="220" cy="108" rx="78" ry="44" fill="#FFF3D1" fillOpacity="0.22" />
          <rect x="40" y="142" width="120" height="14" rx="4" fill="#C97E42" stroke="#2B1D14" strokeWidth="2.5" />
          <line x1="58" y1="156" x2="58" y2="185" stroke="#2B1D14" strokeWidth="4" />
          <line x1="142" y1="156" x2="142" y2="185" stroke="#2B1D14" strokeWidth="4" />
        </svg>
      );
    case 'family-quiz-luke1':
      return (
        <svg viewBox="0 0 360 200" className={className} aria-hidden="true">
          <rect width="360" height="200" fill="#E09F3E" />
          <rect x="28" y="24" width="304" height="152" rx="18" fill="#FAF5EA" stroke="#2B1D14" strokeWidth="3" />
          <circle cx="110" cy="100" r="34" fill="#FFF3D1" stroke="#2B1D14" strokeWidth="2.5" />
          <text x="110" y="112" textAnchor="middle" fill="#2B1D14" fontFamily="Fraunces, Georgia, serif" fontWeight="bold" fontSize="34">
            ?
          </text>
          <line x1="168" y1="82" x2="292" y2="82" stroke="#6B8058" strokeWidth="6" strokeLinecap="round" />
          <line x1="168" y1="104" x2="270" y2="104" stroke="#E09F3E" strokeWidth="6" strokeLinecap="round" />
          <line x1="168" y1="126" x2="246" y2="126" stroke="#355570" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 360 200" className={className} aria-hidden="true">
          <rect width="360" height="200" fill="#355570" />
          <circle cx="180" cy="92" r="46" fill="#FFF3D1" fillOpacity="0.2" />
          <path d="M0 142 Q110 100 220 138 T360 124 L360 200 L0 200 Z" fill="#6B8058" stroke="#2B1D14" strokeWidth="2.5" />
          <path d="M180 62 C185 72, 186 80, 180 86 C174 80, 175 72, 180 62 Z" fill="#E09F3E" stroke="#2B1D14" strokeWidth="2" />
        </svg>
      );
  }
}
