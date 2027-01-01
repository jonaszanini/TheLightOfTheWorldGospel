import FamilyQuizModule from '@playlearn/FamilyQuizModule.jsx';
import { useAppI18n } from '../lib/i18n.jsx';
import { unlockSticker } from '../lib/stickerBook.js';

export default function FamilyQuizActivity({ onStickerEarned, onOpenStickerBook }) {
  const { locale, t } = useAppI18n();
  return (
    <FamilyQuizModule
      locale={locale}
      t={t}
      unlockSticker={unlockSticker}
      onProgressChanged={() => {
        if (typeof onStickerEarned === 'function') {
          onStickerEarned();
        }
      }}
      onOpenStickerBook={onOpenStickerBook}
    />
  );
}
