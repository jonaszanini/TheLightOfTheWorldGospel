import { Link } from '@inertiajs/react';
import { useEffect } from 'react';

export default function InfoPolicyModal({
  type,
  onClose,
  onOpenGate,
}) {
  useEffect(() => {
    if (!type) {
      return undefined;
    }

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [type, onClose]);

  if (!type) {
    return null;
  }

  let title = 'Sample Calm Pack Preview';
  let body = null;

  if (type === 'sample') {
    title = 'Free Sample Calm Pack (Ages 3–8)';
    body = (
      <>
        <div className="rounded-2xl border-2 border-bark bg-amberglow/60 p-4 text-bark">
          <p className="font-story text-base font-bold">Inside Your Free Luke 1 &amp; Creation Calm Pack (PDF):</p>
          <ul className="mt-2 space-y-1.5 text-xs font-bold sm:text-sm">
            <li>🖍️ 1× Thick-Line Coloring Sheet: “Zechariah’s Wooden Writing Tablet” (Luke 1:63 NIrV)</li>
            <li>🔍 1× Judea Hidden-Object Scene: “Find 5 Glowing Clay Oil Lamps in Nazareth”</li>
            <li>🌙 2× Cut-Out Bedtime Prayer Cards for peaceful sleep</li>
          </ul>
        </div>
        <p className="text-xs text-barksoft">
          To honour US COPPA &amp; Canadian PIPEDA family safety guidelines, a quick adult check unlocks the PDF download.
        </p>
        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="storybook-btn rounded-xl bg-limestone px-4 py-2.5 text-xs font-extrabold text-bark hover:bg-sanddark"
          >
            Close
          </button>
          <Link
            href={route('printables.index')}
            onClick={onClose}
            className="storybook-btn rounded-xl bg-olive px-4 py-2.5 text-xs font-extrabold text-parchment hover:bg-[#5B6E4A]"
          >
            Browse Printables
          </Link>
          <button
            type="button"
            onClick={() => {
              onClose();
              if (onOpenGate) {
                onOpenGate(
                  'Download Free Sample Calm Pack (PDF)',
                  'Solve this quick adult check to unlock your free printable PDF pack.',
                );
              }
            }}
            className="storybook-btn rounded-xl bg-amberlamp px-5 py-2.5 text-xs font-extrabold text-bark hover:bg-amberdeep"
          >
            Unlock Free PDF via Adult Gate →
          </button>
        </div>
      </>
    );
  } else if (type === 'privacy') {
    title = 'COPPA & PIPEDA Family Privacy Commitment';
    body = (
      <>
        <p>
          <strong>Zero Child Data Collection:</strong> The Light of the World, The Gospel Animated complies strictly with the Children’s Online Privacy Protection Act (COPPA — US) and the Personal Information Protection and Electronic Documents Act (PIPEDA — Canada).
        </p>
        <p>
          Children ages 3 to 8 never create accounts, submit names, or interact with third-party behavioral advertising trackers. Video playback utilizes privacy-enhanced non-cookie containers, and all billing or email communication sits behind our Verified Adult Parental Gate.
        </p>
        <div className="flex justify-end gap-3 pt-3">
          <Link
            href={route('privacy')}
            onClick={onClose}
            className="storybook-btn rounded-xl bg-limestone px-4 py-2.5 text-xs font-extrabold text-bark"
          >
            Read Full Privacy Policy
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="storybook-btn rounded-xl bg-amberlamp px-5 py-2.5 text-xs font-extrabold text-bark"
          >
            Got It
          </button>
        </div>
      </>
    );
  } else if (type === 'terms') {
    title = 'Membership & Ministry Projection Terms';
    body = (
      <>
        <p>
          <strong>Family Calm Membership (CAD$ 7.99/mo or CAD$ 69.00/yr):</strong> Grants personal household streaming and home printing rights for immediate family members.
        </p>
        <p>
          <strong>Homeschool &amp; Ministry Pass (CAD$ 14.99/mo or CAD$ 129.00/yr):</strong> Includes public classroom, Christian school, co-op, and Sunday School projection rights plus multi-student photocopiable NIrV activity sheets.
        </p>
        <div className="flex justify-end gap-3 pt-3">
          <Link
            href={route('terms')}
            onClick={onClose}
            className="storybook-btn rounded-xl bg-limestone px-4 py-2.5 text-xs font-extrabold text-bark"
          >
            Read Full Terms
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="storybook-btn rounded-xl bg-amberlamp px-5 py-2.5 text-xs font-extrabold text-bark"
          >
            Got It
          </button>
        </div>
      </>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-bark/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="storybook-card my-auto w-full max-w-xl overflow-hidden rounded-3xl bg-parchment">
        <div className="flex items-center justify-between border-b-2 border-bark bg-limestone px-6 py-4">
          <h3 className="font-story text-xl font-bold text-bark">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="storybook-btn rounded-xl bg-parchment px-3 py-1 text-sm font-extrabold text-bark"
          >
            ✕
          </button>
        </div>
        <div className="space-y-4 p-6 text-sm font-semibold leading-relaxed text-barksoft">
          {body}
        </div>
      </div>
    </div>
  );
}
