export default function StorybookCard({
  as: Component = 'div',
  className = '',
  children,
  hover = false,
  variant = 'default',
  ...props
}) {
  const hoverClass =
    hover && variant !== 'form'
      ? 'hover:-translate-y-0.5 hover:shadow-[0_7px_0_#2B1D14]'
      : '';
  const baseClass =
    variant === 'form'
      ? 'storybook-form-card'
      : variant === 'soft'
        ? 'storybook-card-soft rounded-2xl bg-parchment'
        : 'storybook-card rounded-3xl';

  return (
    <Component className={`${baseClass} ${hoverClass} ${className}`.trim()} {...props}>
      {children}
    </Component>
  );
}
