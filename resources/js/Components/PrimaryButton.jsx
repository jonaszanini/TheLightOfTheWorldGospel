export default function PrimaryButton({
    className = '',
    disabled,
    children,
    ...props
}) {
    return (
        <button
            {...props}
            className={`storybook-btn inline-flex items-center justify-center rounded-xl bg-amberlamp px-5 py-2.5 text-sm font-extrabold text-bark hover:bg-amberdeep disabled:opacity-50 ${className}`.trim()}
            disabled={disabled}
        >
            {children}
        </button>
    );
}
