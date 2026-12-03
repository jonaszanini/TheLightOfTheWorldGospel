const LOGO_BADGE_SRC = '/images/logo-badge.svg';
const LOGO_ACCESSIBLE_NAME = 'The Light of the World, The Gospel Animated';

export default function LampLogo({ className = 'w-10 h-10', decorative = false, ...props }) {
  if (decorative) {
    return (
      <img
        src={LOGO_BADGE_SRC}
        alt=""
        width={64}
        height={64}
        className={className}
        aria-hidden="true"
        decoding="async"
        {...props}
      />
    );
  }

  return (
    <img
      src={LOGO_BADGE_SRC}
      alt={LOGO_ACCESSIBLE_NAME}
      width={64}
      height={64}
      className={className}
      decoding="async"
      {...props}
    />
  );
}