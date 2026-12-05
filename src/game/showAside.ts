import type { GameCtx } from './context';
import { showCaption } from './showCaption';

// A side remark — the rescue cloud, tired wings, air running low, a tutorial
// hint. It must never talk over a friend's plea: the plea IS the level's
// task, and the wished-for thing appears only once it has been heard to the
// end. While a friend is still asking, the remark is simply skipped (its
// picture and sound already say enough).
export function showAside(gc: GameCtx, text: string, dur = 3): void {
  if (!gc.pleaDone && gc.friends.some((f) => f.asked)) return;
  showCaption(gc, text, dur);
}
