import { useI18n } from '@/hooks/useI18n';

export default function LampLogo({ className = 'h-12 w-12', decorative = false, ...props }) {
  const { t } = useI18n();

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center rounded-2xl border border-[#D8CBB4] bg-amberglow shadow-[0_2px_6px_rgba(43,29,20,0.08)] ${className}`.trim()}
      aria-hidden={decorative || undefined}
      {...props}
    >
      <svg
        viewBox="0 0 64 64"
        className="h-3/4 w-3/4"
        role={decorative ? undefined : 'img'}
        aria-label={decorative ? undefined : t('common.lamp_logo.aria_label')}
      >
        <circle cx="44" cy="20" r="13" fill="#FFF3D1" className="lamp-halo" />
        <circle cx="44" cy="20" r="8" fill="#FFE08A" />
        <path
          d="M44 10 C48 16, 49 21, 44 25 C39 21, 40 16, 44 10 Z"
          fill="#E09F3E"
          stroke="#2B1D14"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M14 36 C14 29, 25 27, 35 30 L47 27 C49 27, 50 30, 48 33 L42 40 C37 45, 22 46, 16 40 Z"
          fill="#C97E42"
          stroke="#2B1D14"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M16 34 C10 32, 10 40, 16 39"
          fill="none"
          stroke="#2B1D14"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path d="M23 44 L36 44" stroke="#2B1D14" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}
