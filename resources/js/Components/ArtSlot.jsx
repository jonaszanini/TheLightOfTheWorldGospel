import LampLogo from '@/Components/LampLogo';

export default function ArtSlot({ name = 'hero', className = '' }) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-[#E3D7C3] bg-gradient-to-br from-duskdeep via-dusk to-olive/80 ${className}`}
      data-art-slot={name}
      aria-hidden="true"
    >
      <svg
        className="absolute right-6 top-5 h-5 w-5 text-amberglow opacity-90"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M12 1L14.8 8.5L22.5 9.2L16.5 14.2L18.5 22L12 17.8L5.5 22L7.5 14.2L1.5 9.2L9.2 8.5L12 1Z" />
      </svg>
      <svg
        className="absolute bottom-8 left-8 h-4 w-4 text-amberglow/80"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M12 1L14.8 8.5L22.5 9.2L16.5 14.2L18.5 22L12 17.8L5.5 22L7.5 14.2L1.5 9.2L9.2 8.5L12 1Z" />
      </svg>
      <div className="flex h-full min-h-[11rem] items-center justify-center p-6">
        <LampLogo className="h-16 w-16" decorative />
      </div>
    </div>
  );
}
