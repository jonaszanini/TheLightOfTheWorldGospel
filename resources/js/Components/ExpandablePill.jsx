import { useRef, useState } from 'react';

export default function ExpandablePill({
  children,
  className = '',
  tooltipText = '',
  tooltipPosition = 'top',
  allowWrap = false,
}) {
  const pillRef = useRef(null);
  const [showTooltip, setShowTooltip] = useState(false);

  const checkAndShow = () => {
    const el = pillRef.current;
    if (el && el.scrollWidth > el.clientWidth + 1) {
      setShowTooltip(true);
    }
  };

  const hide = () => setShowTooltip(false);

  const positionClass =
    tooltipPosition === 'bottom'
      ? 'top-full mt-2'
      : 'bottom-full mb-2';

  const arrowClass =
    tooltipPosition === 'bottom'
      ? 'bottom-full left-4 -mb-1 border-l border-t'
      : 'top-full left-4 -mt-1 border-b border-r';

  const fullContent = tooltipText || children;

  return (
    <span
      className="relative inline-flex max-w-full align-bottom"
      onMouseEnter={checkAndShow}
      onMouseLeave={hide}
      onFocus={checkAndShow}
      onBlur={hide}
    >
      <span
        ref={pillRef}
        className={`block max-w-full rounded-full ${
          allowWrap ? 'whitespace-normal text-center sm:whitespace-nowrap' : 'truncate'
        } ${className}`.trim()}
      >
        {children}
      </span>

      {showTooltip ? (
        <span
          role="tooltip"
          className={`pointer-events-none absolute left-0 z-40 w-max max-w-[260px] whitespace-normal rounded-2xl border border-[#E3D7C3] bg-amberglow px-3.5 py-2 text-left text-xs font-bold normal-case leading-snug tracking-normal text-bark shadow-[0_6px_18px_rgba(43,29,20,0.10)] sm:max-w-[300px] ${positionClass}`}
        >
          {fullContent}
          <span
            aria-hidden="true"
            className={`absolute h-2.5 w-2.5 rotate-45 border-[#E3D7C3] bg-amberglow ${arrowClass}`}
          />
        </span>
      ) : null}
    </span>
  );
}
