export default function StorybookCard({ as: Component = 'div', className = '', children, hover = false, ...props }) {
  const hoverClass = hover ? 'transition hover:-translate-y-0.5 hover:shadow-[0_9px_0_#2B1D14]' : '';

  return (
    <Component className={`storybook-card ${hoverClass} ${className}`.trim()} {...props}>
      {children}
    </Component>
  );
}