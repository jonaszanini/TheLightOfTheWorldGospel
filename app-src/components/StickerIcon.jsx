export default function StickerIcon({ type, unlocked, className = 'h-14 w-14' }) {
  const stroke = unlocked ? '#2B1D14' : '#8A7868';
  const fill = unlocked ? '#FAF5EA' : '#E7DFD2';

  if (type === 'sheep') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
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
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <circle cx="28" cy="28" r="15" fill={unlocked ? '#E6EEDF' : '#E7DFD2'} stroke={stroke} strokeWidth="3.2" />
        <circle cx="28" cy="28" r="9" fill={unlocked ? '#FAF5EA' : '#F2ECE3'} stroke={stroke} strokeWidth="2" />
        <path d="M39 39 L52 52" stroke={unlocked ? '#C68324' : '#8A7868'} strokeWidth="6" strokeLinecap="round" />
        <circle cx="28" cy="28" r="3" fill={unlocked ? '#E09F3E' : '#B8AAA0'} />
      </svg>
    );
  }

  if (type === 'palette') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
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
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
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
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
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
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <path
          d="M8 38 Q18 20 30 30 Q36 16 48 26 Q54 32 56 38 Q56 49 44 49 L20 49 Q8 49 8 38 Z"
          fill={unlocked ? '#355570' : '#C8BEB2'}
          stroke={stroke}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M16 34 Q24 27 32 33 Q40 27 48 33" fill="none" stroke={unlocked ? '#FAF5EA' : '#E7DFD2'} strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="48" cy="16" r="4" fill={unlocked ? '#E09F3E' : '#B8AAA0'} stroke={stroke} strokeWidth="1.8" />
        <path d="M12 43 Q22 39 32 43 T52 43" fill="none" stroke={unlocked ? '#90B8D4' : '#A89888'} strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }

  if (type === 'dove') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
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

  if (type === 'palm') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <ellipse cx="32" cy="52" rx="18" ry="5" fill={unlocked ? '#E09F3E' : '#C8BEB2'} stroke={stroke} strokeWidth="2.4" />
        <path d="M31 50 Q29 36 33 24" fill="none" stroke={unlocked ? '#8D5524' : '#A89888'} strokeWidth="6" strokeLinecap="round" />
        <path d="M31 50 Q29 36 33 24" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
        <path d="M33 24 Q22 14 11 22" fill="none" stroke={unlocked ? '#6B8058' : '#9B8F83'} strokeWidth="5.5" strokeLinecap="round" />
        <path d="M33 24 Q24 24 14 34" fill="none" stroke={unlocked ? '#4F6342' : '#A89888'} strokeWidth="4.8" strokeLinecap="round" />
        <path d="M33 24 Q42 12 53 20" fill="none" stroke={unlocked ? '#6B8058' : '#9B8F83'} strokeWidth="5.5" strokeLinecap="round" />
        <path d="M33 24 Q44 24 52 33" fill="none" stroke={unlocked ? '#4F6342' : '#A89888'} strokeWidth="4.8" strokeLinecap="round" />
        <circle cx="33" cy="24" r="3" fill={unlocked ? '#C86D51' : '#B8AAA0'} stroke={stroke} strokeWidth="1.6" />
        <circle cx="46" cy="12" r="4" fill={unlocked ? '#FFD166' : '#E7DFD2'} stroke={stroke} strokeWidth="1.6" />
      </svg>
    );
  }

  if (type === 'canyon') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <rect x="8" y="10" width="48" height="44" rx="10" fill={unlocked ? '#355570' : '#DFD7CD'} stroke={stroke} strokeWidth="2.8" />
        <circle cx="45" cy="20" r="3.5" fill={unlocked ? '#FFD166' : '#FAF5EA'} />
        <circle cx="20" cy="19" r="1.8" fill={unlocked ? '#FFF3D1' : '#FAF5EA'} />
        <path d="M8 46 L16 26 H28 L34 38 L42 29 H50 L56 46 Z" fill={unlocked ? '#C86D51' : '#B8AAA0'} stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M10 47 H54" stroke={unlocked ? '#D6986A' : '#C8BEB2'} strokeWidth="4" strokeLinecap="round" />
        <path d="M26 52 Q32 41 38 52" fill={unlocked ? '#1E3145' : '#9B8F83'} stroke={stroke} strokeWidth="2" />
      </svg>
    );
  }

  if (type === 'olive') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <path d="M16 48 Q30 34 48 16" fill="none" stroke={unlocked ? '#6B8058' : '#8A7868'} strokeWidth="3.6" strokeLinecap="round" />
        <ellipse cx="24" cy="30" rx="8" ry="4.5" transform="rotate(-38 24 30)" fill={unlocked ? '#8AA678' : '#C8BEB2'} stroke={stroke} strokeWidth="2.2" />
        <ellipse cx="38" cy="19" rx="8" ry="4.5" transform="rotate(-24 38 19)" fill={unlocked ? '#8AA678' : '#C8BEB2'} stroke={stroke} strokeWidth="2.2" />
        <ellipse cx="42" cy="34" rx="8" ry="4.5" transform="rotate(28 42 34)" fill={unlocked ? '#6B8058' : '#B8AAA0'} stroke={stroke} strokeWidth="2.2" />
        <ellipse cx="28" cy="43" rx="7.5" ry="4.2" transform="rotate(20 28 43)" fill={unlocked ? '#6B8058' : '#B8AAA0'} stroke={stroke} strokeWidth="2.2" />
        <circle cx="32" cy="31" r="4.8" fill={unlocked ? '#8C5368' : '#A89888'} stroke={stroke} strokeWidth="2" />
        <circle cx="36" cy="39" r="4.2" fill={unlocked ? '#4F6342' : '#9B8F83'} stroke={stroke} strokeWidth="2" />
      </svg>
    );
  }

  if (type === 'star') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <circle cx="32" cy="32" r="22" fill={unlocked ? '#FFF3D1' : 'none'} opacity="0.85" />
        <path
          d="M32 6 L37 24 L54 19 L41 32 L58 32 L41 34 L50 49 L35 40 L32 58 L29 40 L14 49 L23 34 L6 32 L23 32 L10 19 L27 24 Z"
          fill={unlocked ? '#FFD166' : '#E7DFD2'}
          stroke={stroke}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="32" r="6" fill={unlocked ? '#FFF3D1' : '#FAF5EA'} stroke={stroke} strokeWidth="2" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="14" y="10" width="36" height="44" rx="5" fill={unlocked ? '#B6763E' : '#C8BEB2'} stroke={stroke} strokeWidth="3" />
      <rect x="20" y="16" width="24" height="32" rx="3" fill={unlocked ? '#463529' : '#96887B'} stroke={stroke} strokeWidth="2" />
      <path d="M25 27 H39 M25 34 H35 M25 41 H38" stroke={unlocked ? '#FFF3D1' : '#DFD7CD'} strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}
