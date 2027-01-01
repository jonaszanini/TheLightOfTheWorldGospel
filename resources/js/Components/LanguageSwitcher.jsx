import { useI18n } from '@/hooks/useI18n';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';

export default function LanguageSwitcher({ variant = 'header', className = '' }) {
  const { locale, supportedLocales, t, switchLocale } = useI18n();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const menuId = useId();

  const currentMeta =
    supportedLocales.find((item) => item.code === locale) || supportedLocales[0];

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    const onPointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  const handleSelect = (code) => {
    setOpen(false);
    if (code === locale) {
      return;
    }
    switchLocale(code);
  };

  if (variant === 'drawer') {
    return (
      <div className={`space-y-2 border-t border-[#E3D7C3] pt-3 ${className}`}>
        <div className="flex items-center gap-2 px-3 text-xs font-extrabold uppercase tracking-wide text-barksoft">
          <Globe className="h-4 w-4 text-dusk" aria-hidden="true" />
          <span>{t('common.language.label')}</span>
        </div>
        <div className="grid grid-cols-1 gap-1.5" role="group" aria-label={t('common.language.choose')}>
          {supportedLocales.map((item) => {
            const active = item.code === locale;
            return (
              <button
                key={item.code}
                type="button"
                aria-current={active ? 'true' : undefined}
                onClick={() => handleSelect(item.code)}
                className={`flex min-h-[44px] w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-extrabold transition ${
                  active
                    ? 'border border-[#C98A2E] bg-amberlamp text-bark shadow-[0_2px_0_#B87B22]'
                    : 'border border-[#DDD0BA] bg-[#FFFDF9] text-bark hover:bg-parchment'
                }`}
              >
                <span>{item.native}</span>
                {active ? <Check className="h-4 w-4 shrink-0" aria-hidden="true" /> : null}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const isFooter = variant === 'footer';
  const isHeader = variant === 'header';

  return (
    <div ref={containerRef} className={`relative inline-flex ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={t('common.language.current', { language: currentMeta.native })}
        title={t('common.language.current', { language: currentMeta.native })}
        className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition focus:outline-none focus-visible:ring-2 focus-visible:ring-amberlamp ${
          isHeader ? 'gap-0.5 px-2 py-2' : 'gap-1.5 px-2.5 py-2'
        } text-xs font-extrabold ${
          isFooter
            ? 'border border-parchment/25 bg-parchment/10 text-parchment hover:bg-parchment/20'
            : 'border border-[#D8CBB4] bg-[#FFFDF9] text-bark shadow-[0_2px_0_rgba(43,29,20,0.08)] hover:bg-limestone'
        }`}
      >
        <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
        {isHeader ? null : <span>{currentMeta.short}</span>}
        <ChevronDown
          className={`shrink-0 transition-transform ${isHeader ? 'h-3 w-3' : 'h-3.5 w-3.5'} ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          id={menuId}
          role="menu"
          aria-label={t('common.language.choose')}
          className={`absolute z-50 min-w-[188px] rounded-2xl border border-[#E3D7C3] bg-[#FFFDF9] p-1.5 text-bark shadow-[0_12px_32px_rgba(43,29,20,0.16)] ${
            isFooter ? 'bottom-full left-0 mb-2' : 'right-0 top-full mt-2'
          }`}
        >
          {supportedLocales.map((item) => {
            const active = item.code === locale;
            return (
              <button
                key={item.code}
                type="button"
                role="menuitem"
                aria-current={active ? 'true' : undefined}
                onClick={() => handleSelect(item.code)}
                className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm font-extrabold transition ${
                  active
                    ? 'bg-amberglow text-bark'
                    : 'text-bark hover:bg-parchment'
                }`}
              >
                <span className="whitespace-nowrap">{item.native}</span>
                {active ? <Check className="h-4 w-4 shrink-0 text-[#B87B22]" aria-hidden="true" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
