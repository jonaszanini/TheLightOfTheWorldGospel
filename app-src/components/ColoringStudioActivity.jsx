import ColoringStudioModule from '@playlearn/ColoringStudioModule.jsx';
import { unlockSticker } from '../lib/stickerBook.js';

export default function ColoringStudioActivity({ onStickerEarned }) {
  return (
    <ColoringStudioModule
      unlockSticker={unlockSticker}
      onProgressChanged={() => {
        if (typeof onStickerEarned === 'function') {
          onStickerEarned();
        }
      }}
    />
  );
}
