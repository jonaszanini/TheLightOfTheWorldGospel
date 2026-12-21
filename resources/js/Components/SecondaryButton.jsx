export default function SecondaryButton({
    type = 'button',
    className = '',
    disabled,
    children,
    ...props
}) {
    return (
        <button
            {...props}
            type={type}
            className={`storybook-btn inline-flex items-center justify-center rounded-xl bg-limestone px-5 py-2.5 text-sm font-extrabold text-bark hover:bg-sanddark disabled:opacity-50 ${className}`.trim()}
            disabled={disabled}
        >
            {children}
        </button>
    );
}
