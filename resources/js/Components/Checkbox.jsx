export default function Checkbox({ className = '', ...props }) {
    return (
        <input
            {...props}
            type="checkbox"
            className={`h-4 w-4 rounded border-2 border-bark text-olive accent-olive shadow-none focus:ring-2 focus:ring-amberlamp ${className}`.trim()}
        />
    );
}
