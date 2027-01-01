export default function Checkbox({ className = '', ...props }) {
    return (
        <input
            {...props}
            type="checkbox"
            className={`h-4 w-4 rounded border border-[#E3D7C3] text-olive accent-olive shadow-none focus:ring-2 focus:ring-amberlamp ${className}`.trim()}
        />
    );
}
