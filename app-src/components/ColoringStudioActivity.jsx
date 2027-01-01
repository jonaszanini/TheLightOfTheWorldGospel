import ColoringStudioModule from '@playlearn/ColoringStudioModule.jsx';
import { useAppI18n } from '../lib/i18n.jsx';
import { unlockSticker } from '../lib/stickerBook.js';

export default function ColoringStudioActivity({ onStickerEarned }) {
  const { locale, t } = useAppI18n();
  return (
    <ColoringStudioModule
      locale={locale}
      t={t}
      unlockSticker={unlockSticker}
      onProgressChanged={() => {
        if (typeof onStickerEarned === 'function') {
          onStickerEarned();
        }
      }}
    />
  );
}
