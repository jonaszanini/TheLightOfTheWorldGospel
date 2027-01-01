import HiddenObjectsModule from '@playlearn/HiddenObjectsModule.jsx';
import { useAppI18n } from '../lib/i18n.jsx';
import { unlockSticker } from '../lib/stickerBook.js';

export default function HiddenObjectsActivity({ onStickerEarned, onOpenStickerBook }) {
  const { locale, t } = useAppI18n();
  return (
    <HiddenObjectsModule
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
