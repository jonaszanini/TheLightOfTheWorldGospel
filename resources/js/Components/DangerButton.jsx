export default function DangerButton({
    className = '',
    disabled,
    children,
    ...props
}) {
    return (
        <button
            {...props}
            className={`storybook-btn inline-flex items-center justify-center rounded-xl bg-coral px-5 py-2.5 text-sm font-extrabold text-parchment hover:bg-coralLight disabled:opacity-50 ${className}`.trim()}
            disabled={disabled}
        >
            {children}
        </button>
    );
}
