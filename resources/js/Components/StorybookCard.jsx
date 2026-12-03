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
      ? 'transition hover:-translate-y-0.5 hover:shadow-[0_9px_0_#2B1D14]'
      : '';
  const baseClass = variant === 'form' ? 'storybook-form-card' : 'storybook-card';

  return (
    <Component className={`${baseClass} ${hoverClass} ${className}`.trim()} {...props}>
      {children}
    </Component>
  );
}