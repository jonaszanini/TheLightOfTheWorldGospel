export default function LampLogo({ className = 'w-10 h-10', ...props }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" {...props}>
      <circle cx="46" cy="18" r="11" fill="#FFEA9F" opacity="0.45" />
      <path
        d="M46 8 C51 15, 52 22, 46 25 C40 22, 41 15, 46 8 Z"
        fill="#FFD447"
        stroke="#2B1D14"
        strokeWidth="2.5"
      />
      <path d="M46 13 C48.5 17, 48.5 21, 46 23 C43.5 21, 43.5 17, 46 13 Z" fill="#FFFDF6" />
      <path
        d="M14 34 C14 26, 28 24, 48 28 L54 31 C52 38, 42 46, 26 46 C17 46, 14 40, 14 34 Z"
        fill="#F59E2D"
        stroke="#2B1D14"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <path d="M14 33 C8 31, 8 24, 15 26" fill="none" stroke="#F26B4E" strokeWidth="4" strokeLinecap="round" />
      <path d="M14 33 C8 31, 8 24, 15 26" fill="none" stroke="#2B1D14" strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="31" cy="30" rx="8" ry="3" fill="#F26B4E" stroke="#2B1D14" strokeWidth="2.2" />
      <path
        d="M21 46 L40 46 L37 51 L24 51 Z"
        fill="#F26B4E"
        stroke="#2B1D14"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}