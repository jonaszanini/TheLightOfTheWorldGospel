export default function InputError({ message, className = '', ...props }) {
    return message ? (
        <p
            {...props}
            className={`text-sm font-semibold text-coral ${className}`.trim()}
        >
            {message}
        </p>
    ) : null;
}
