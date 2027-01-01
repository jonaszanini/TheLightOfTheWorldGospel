import { Link } from '@inertiajs/react';

export default function ResponsiveNavLink({
    active = false,
    className = '',
    children,
    ...props
}) {
    return (
        <Link
            {...props}
            className={`flex w-full items-center rounded-xl border-2 px-4 py-2.5 text-start text-sm font-extrabold transition focus:outline-none ${
                active
                    ? 'border-bark bg-dusk text-parchment shadow-[0_2px_0_rgba(43,29,20,0.08)]'
                    : 'border-transparent text-bark hover:bg-parchment'
            } ${className}`.trim()}
        >
            {children}
        </Link>
    );
}
