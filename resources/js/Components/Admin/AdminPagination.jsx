import { Link } from '@inertiajs/react';

export default function AdminPagination({ links = [] }) {
  if (!Array.isArray(links) || links.length <= 3) {
    return null;
  }

  return (
    <nav aria-label="Pagination" className="mt-6 flex flex-wrap items-center justify-center gap-2">
      {links.map((link, index) => {
        const cleanLabel = String(link.label ?? '')
          .replace('&laquo;', '←')
          .replace('&raquo;', '→');

        if (!link.url) {
          return (
            <span
              key={index}
              className="rounded-xl border-2 border-bark/20 bg-limestone/60 px-3.5 py-2 text-xs font-extrabold text-barksoft/60"
            >
              {cleanLabel}
            </span>
          );
        }

        return (
          <Link
            key={index}
            href={link.url}
            className={`storybook-btn rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
              link.active
                ? 'bg-dusk text-parchment'
                : 'bg-parchment text-bark hover:bg-limestone'
            }`}
          >
            {cleanLabel}
          </Link>
        );
      })}
    </nav>
  );
}
