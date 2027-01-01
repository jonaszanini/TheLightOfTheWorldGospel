import { Link } from '@inertiajs/react';

export default function NavLink({
    active = false,
    className = '',
    children,
    ...props
}) {
    return (
        <Link
            {...props}
            className={`inline-flex items-center rounded-xl px-3.5 py-2 text-sm font-extrabold leading-5 transition focus:outline-none ${
                active
                    ? 'border border-[#E3D7C3] bg-dusk text-parchment shadow-[0_2px_0_rgba(43,29,20,0.08)]'
                    : 'border-2 border-transparent text-bark hover:bg-limestone'
            } ${className}`.trim()}
        >
            {children}
        </Link>
    );
}
