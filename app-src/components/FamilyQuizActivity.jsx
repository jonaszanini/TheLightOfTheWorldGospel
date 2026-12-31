import FamilyQuizModule from '@playlearn/FamilyQuizModule.jsx';
import { unlockSticker } from '../lib/stickerBook.js';

export default function FamilyQuizActivity({ onStickerEarned, onOpenStickerBook }) {
  return (
    <FamilyQuizModule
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
