import { useI18n } from '@/hooks/useI18n';

export default function DraftPreviewBanner() {
  const { t } = useI18n();

  return (
    <div
      className="storybook-card mb-6 rounded-2xl border-bark bg-amberglow p-4 text-center font-story text-base font-bold text-bark sm:text-lg"
      role="status"
    >
      {t('common.draft_banner.message')}
    </div>
  );
}
