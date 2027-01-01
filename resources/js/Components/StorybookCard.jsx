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
      ? 'storybook-card-interactive'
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
