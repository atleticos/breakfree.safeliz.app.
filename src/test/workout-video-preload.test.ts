import { describe, it, expect } from 'vitest';
import { preloadQueue } from '@/components/ces/video-preload';
import { exerciseThumb } from '@/components/ces/exercise-catalog';

const clip = (slug: string) => `https://pub-1a5b660826b4468a89d09fcf740e66b9.r2.dev/${slug}.mp4`;

describe('guided player video buffering', () => {
  const playlist = [
    { name: 'A', videoUrl: clip('a') },
    { name: 'B', videoUrl: clip('b') },
    { name: 'C', videoUrl: clip('c') },
    { name: 'D', videoUrl: clip('d') },
  ];

  it('buffers the clip on screen plus the next two, in order', () => {
    expect(preloadQueue(playlist, 1, 2)).toEqual([clip('b'), clip('c'), clip('d')]);
  });

  it('asks for only the first clip while the member is still in the lobby', () => {
    expect(preloadQueue(playlist, 0, 0)).toEqual([clip('a')]);
  });

  it('skips exercises without a video and never repeats one', () => {
    const mixed = [
      { name: 'A', videoUrl: clip('a') },
      { name: 'No video' },
      { name: 'Insecure', videoUrl: 'http://evil.example/x.mp4' },
      { name: 'B', videoUrl: clip('b') },
      { name: 'Again', videoUrl: clip('a') },
    ];
    expect(preloadQueue(mixed, 0, 3)).toEqual([clip('a'), clip('b')]);
  });

  it('stops at the last exercise instead of running past the list', () => {
    expect(preloadQueue(playlist, 3, 2)).toEqual([clip('d')]);
    expect(preloadQueue(playlist, 99, 2)).toEqual([]);
    expect(preloadQueue(playlist, -4, 2)).toEqual([clip('a'), clip('b'), clip('c')]);
    expect(preloadQueue([], 0, 2)).toEqual([]);
  });
});

describe('exercise thumbnails', () => {
  it('never fetches the 4 MB MoveKit poster for a thumbnail', () => {
    for (const [name, url] of [['Escaladores', clip('mountain-climber')], ['Flexiones', clip('push-up')], ['Plancha', clip('front-plank')]] as const) {
      const thumb = exerciseThumb(name, url);
      expect(thumb).not.toMatch(/r2\.dev/);
      expect(thumb).toMatch(/\.(jpg|jpeg|png|webp)$/);
    }
  });

  it('picks the photo of the muscle group the clip belongs to', () => {
    expect(exerciseThumb('Escaladores', clip('mountain-climber'))).toMatch(/cardio/);
    expect(exerciseThumb('Flexiones', clip('push-up'))).toMatch(/chest/);
    expect(exerciseThumb('Plancha', clip('front-plank'))).toMatch(/core/);
  });
});
