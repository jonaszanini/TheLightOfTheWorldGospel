import { Link } from '@inertiajs/react';

const variants = {
  gold: 'bg-gold text-ink hover:bg-goldLight',
  sky: 'bg-sky text-ink hover:bg-aqua',
  coral: 'bg-coral text-white hover:bg-coralLight',
  white: 'bg-white text-ink hover:bg-linen',
  starry: 'bg-starryLight text-cream hover:bg-sky hover:text-ink',
};

export default function StorybookButton({
  href,
  external = false,
  variant = 'gold',
  className = '',
  children,
  type = 'button',
  disabled = false,
  ...props
}) {
  const classes = `storybook-btn px-5 py-2.5 text-base ${variants[variant] ?? variants.gold} ${className} ${
    disabled ? 'pointer-events-none opacity-60' : ''
  }`.trim();

  if (href && external) {
    return (
      <a href={href} className={classes} rel="noopener noreferrer" target="_blank" {...props}>
        {children}
      </a>
    );
  }

  if (href) {
    return (
      <Link href={href} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} disabled={disabled} {...props}>
      {children}
    </button>
  );
}