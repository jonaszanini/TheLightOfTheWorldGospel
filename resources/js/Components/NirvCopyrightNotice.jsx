import { useI18n } from '@/hooks/useI18n';

export default function NirvCopyrightNotice({ className = '' }) {
  const { locale, t } = useI18n();
  const isEnglish = locale === 'en';

  return (
    <p className={`text-xs font-semibold leading-relaxed text-barksoft ${className}`.trim()}>
      {isEnglish ? t('legal.nirv.en_notice') : t('legal.nirv.paraphrase_notice')}
    </p>
  );
}
