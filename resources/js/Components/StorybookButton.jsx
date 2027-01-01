import { Link } from '@inertiajs/react';

const variants = {
  amber: 'bg-amberlamp hover:bg-amberdeep text-bark',
  parchment: 'bg-parchment hover:bg-amberglow text-bark',
  limestone: 'bg-limestone hover:bg-sanddark text-bark',
  olive: 'bg-olivedeep hover:bg-[#3F4F33] text-parchment',
  dusk: 'bg-dusk hover:bg-duskdeep text-parchment',
  danger: 'bg-coral hover:bg-coralLight text-parchment',
  // Harmonized legacy aliases
  gold: 'bg-amberlamp hover:bg-amberdeep text-bark',
  sky: 'bg-dusk hover:bg-duskdeep text-parchment',
  coral: 'bg-coral hover:bg-coralLight text-parchment',
  white: 'bg-parchment hover:bg-amberglow text-bark',
  meadow: 'bg-olivedeep hover:bg-[#3F4F33] text-parchment',
  starry: 'bg-dusk hover:bg-duskdeep text-parchment',
};

export default function StorybookButton({
  href,
  external = false,
  variant = 'amber',
  className = '',
  children,
  type = 'button',
  disabled = false,
  ...props
}) {
  const classes =
    `storybook-btn inline-flex items-center justify-center rounded-2xl px-5 py-2.5 text-sm font-extrabold sm:text-base ${
      variants[variant] ?? variants.amber
    } ${disabled ? 'pointer-events-none opacity-60' : ''} ${className}`.trim();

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
