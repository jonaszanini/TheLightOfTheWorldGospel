import LampLogo from '@/Components/LampLogo';

export default function ArtSlot({ name = 'hero', className = '' }) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border-2 border-ink bg-gradient-to-br from-linen via-cream to-goldLight ${className}`}
      data-art-slot={name}
      aria-hidden="true"
    >
      <svg
        className="absolute right-4 top-4 h-6 w-6 text-gold opacity-80"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M12 1L14.8 8.5L22.5 9.2L16.5 14.2L18.5 22L12 17.8L5.5 22L7.5 14.2L1.5 9.2L9.2 8.5L12 1Z" />
      </svg>
      <svg
        className="absolute bottom-8 left-6 h-5 w-5 text-aqua opacity-70"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M12 1L14.8 8.5L22.5 9.2L16.5 14.2L18.5 22L12 17.8L5.5 22L7.5 14.2L1.5 9.2L9.2 8.5L12 1Z" />
      </svg>
      <div className="flex min-h-[12rem] items-center justify-center p-6 sm:min-h-[14rem]">
        <div className="rounded-2xl border-2 border-ink bg-starry p-3 shadow-[0_3px_0_#2B1D14]">
          <LampLogo className="h-14 w-14" decorative />
        </div>
      </div>
    </div>
  );
}