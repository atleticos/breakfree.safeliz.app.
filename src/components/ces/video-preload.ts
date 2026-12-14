import { fastVideo } from './movekit-media';
import { safeVideoUrl } from './workout-history-model';

export type Preloadable = { videoUrl?: string | undefined };

/**
 * Videos worth buffering right now: the one on screen plus the next `ahead` different ones.
 * Exercise clips are several megabytes each, so the guided player must never wait on a
 * download that could have started while the member was still reading the list or resting.
 */
export function preloadQueue<T extends Preloadable>(exercises: T[], index: number, ahead = 2): string[] {
  const urls: string[] = [];
  const limit = ahead + 1;
  for (let i = Math.max(0, Math.trunc(index)); i < exercises.length && urls.length < limit; i++) {
    const url = fastVideo(safeVideoUrl(exercises[i]?.videoUrl));
    if (url && !urls.includes(url)) urls.push(url);
  }
  return urls;
}
