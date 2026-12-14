import media from './movekit-media.json';

// Light copies (about 150 KB instead of 3 MB) and tiny first-frame posters of the MoveKit clips,
// keyed by clip name. Unknown clips keep their original address.
const ids = media as Record<string, string[]>;
const HOSTED = '/__l5e/assets-v1/';
const slugOf = (url: string | undefined) => /^https:\/\/pub-1a5b660826b4468a89d09fcf740e66b9\.r2\.dev\/([a-z0-9-]+)\.(?:mp4|png)$/.exec(url ?? '')?.[1];

/** Fastest address for an exercise clip. */
export function fastVideo(url: string): string;
export function fastVideo(url: string | undefined): string | undefined;
export function fastVideo(url: string | undefined) {
  const slug = slugOf(url); const id = slug ? ids[slug]?.[0] : undefined;
  return slug && id ? `${HOSTED}${id}/${slug}.mp4` : url;
}
/** Small still image shown instantly while the clip loads. */
export function videoPoster(url: string | undefined): string | undefined {
  const slug = slugOf(url); const id = slug ? ids[slug]?.[1] : undefined;
  return slug && id ? `${HOSTED}${id}/${slug}.webp` : undefined;
}
