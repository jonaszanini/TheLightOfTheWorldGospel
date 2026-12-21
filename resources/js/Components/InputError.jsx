export default function InputError({ message, className = '', ...props }) {
    return message ? (
        <p
            {...props}
            className={`text-xs font-extrabold text-coral ${className}`.trim()}
        >
            {message}
        </p>
    ) : null;
}
