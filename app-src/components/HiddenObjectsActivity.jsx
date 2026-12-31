import HiddenObjectsModule from '@playlearn/HiddenObjectsModule.jsx';
import { unlockSticker } from '../lib/stickerBook.js';

export default function HiddenObjectsActivity({ onStickerEarned, onOpenStickerBook }) {
  return (
    <HiddenObjectsModule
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
