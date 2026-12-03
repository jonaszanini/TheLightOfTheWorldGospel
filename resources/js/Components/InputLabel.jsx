export default function InputLabel({
    value,
    className = '',
    children,
    ...props
}) {
    return (
        <label
            {...props}
            className={`storybook-form-label ${className}`.trim()}
        >
            {value ? value : children}
        </label>
    );
}
