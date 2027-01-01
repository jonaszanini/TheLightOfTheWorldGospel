import { useI18n } from '@/hooks/useI18n';
import { Link } from '@inertiajs/react';
import { useEffect } from 'react';

export default function InfoPolicyModal({
  type,
  onClose,
  onOpenGate,
}) {
  const { t } = useI18n();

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

  let title = t('common.info_modal.default_title');
  let body = null;

  if (type === 'sample') {
    title = t('common.info_modal.sample_title');
    body = (
      <>
        <div className="rounded-2xl border border-[#E3D7C3] bg-amberglow/60 p-4 text-bark">
          <p className="font-story text-base font-bold">{t('common.info_modal.sample_intro')}</p>
          <ul className="mt-2 space-y-1.5 text-xs font-bold sm:text-sm">
            <li>🖍️ {t('common.info_modal.sample_item_1')}</li>
            <li>🔍 {t('common.info_modal.sample_item_2')}</li>
            <li>🌙 {t('common.info_modal.sample_item_3')}</li>
          </ul>
        </div>
        <p className="text-xs text-barksoft">
          {t('common.info_modal.sample_note')}
        </p>
        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="storybook-btn rounded-xl bg-limestone px-4 py-2.5 text-xs font-extrabold text-bark hover:bg-sanddark"
          >
            {t('common.info_modal.close_btn')}
          </button>
          <Link
            href={route('printables.index')}
            onClick={onClose}
            className="storybook-btn rounded-xl bg-olivedeep px-4 py-2.5 text-xs font-extrabold text-parchment hover:bg-[#3F4F33]"
          >
            {t('common.info_modal.browse_printables')}
          </Link>
          <button
            type="button"
            onClick={() => {
              onClose();
              if (onOpenGate) {
                onOpenGate(
                  t('common.info_modal.sample_gate_title'),
                  t('common.info_modal.sample_gate_desc'),
                );
              }
            }}
            className="storybook-btn rounded-xl bg-amberlamp px-5 py-2.5 text-xs font-extrabold text-bark hover:bg-amberdeep"
          >
            {t('common.info_modal.unlock_pdf')}
          </button>
        </div>
      </>
    );
  } else if (type === 'privacy') {
    title = t('common.info_modal.privacy_title');
    body = (
      <>
        <p>
          <strong>{t('common.info_modal.privacy_lead')}</strong>{' '}
          {t('common.info_modal.privacy_p1')}
        </p>
        <p>{t('common.info_modal.privacy_p2')}</p>
        <div className="flex justify-end gap-3 pt-3">
          <Link
            href={route('privacy')}
            onClick={onClose}
            className="storybook-btn rounded-xl bg-limestone px-4 py-2.5 text-xs font-extrabold text-bark"
          >
            {t('common.info_modal.read_full_privacy')}
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="storybook-btn rounded-xl bg-amberlamp px-5 py-2.5 text-xs font-extrabold text-bark"
          >
            {t('common.info_modal.got_it')}
          </button>
        </div>
      </>
    );
  } else if (type === 'terms') {
    title = t('common.info_modal.terms_title');
    body = (
      <>
        <p>
          <strong>{t('common.info_modal.terms_family_label')}</strong>{' '}
          {t('common.info_modal.terms_family_body')}
        </p>
        <p>
          <strong>{t('common.info_modal.terms_ministry_label')}</strong>{' '}
          {t('common.info_modal.terms_ministry_body')}
        </p>
        <div className="flex justify-end gap-3 pt-3">
          <Link
            href={route('terms')}
            onClick={onClose}
            className="storybook-btn rounded-xl bg-limestone px-4 py-2.5 text-xs font-extrabold text-bark"
          >
            {t('common.info_modal.read_full_terms')}
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="storybook-btn rounded-xl bg-amberlamp px-5 py-2.5 text-xs font-extrabold text-bark"
          >
            {t('common.info_modal.got_it')}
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
        <div className="flex items-center justify-between border-b border-[#E3D7C3] bg-limestone px-6 py-4">
          <h3 className="font-story text-xl font-bold text-bark">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.info_modal.close_aria')}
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
