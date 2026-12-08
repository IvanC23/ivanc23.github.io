// YouTube helpers for the videos on the site (project cards, Showreel section).

/**
 * Video id from the usual YouTube URL forms, or undefined:
 * youtube.com/watch?v=ID, youtu.be/ID, youtube.com/embed/ID, youtube.com/shorts/ID.
 */
export function youtubeId(url: string): string | undefined {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return undefined;
  }
  const host = parsed.hostname.replace(/^(www\.|m\.)/, '');
  let id: string | null | undefined;
  if (host === 'youtu.be') id = parsed.pathname.slice(1);
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    id = parsed.pathname === '/watch' ? parsed.searchParams.get('v') : parsed.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1];
  }
  return id && /^[\w-]{11}$/.test(id) ? id : undefined;
}

/** Thumbnail published by YouTube for every video (480x360). Downloaded and optimized at build time. */
export const youtubeThumbnail = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

/**
 * HD thumbnail (1280x720) for videos shown large. YouTube publishes it only for videos uploaded in HD:
 * checked at build time, falls back to the 480x360 one when missing or when the check fails.
 */
export async function youtubeThumbnailHd(id: string): Promise<string> {
  const hd = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
  try {
    const response = await fetch(hd, { method: 'HEAD' });
    if (response.ok) return hd;
  } catch {
    // Offline build or network error: use the standard thumbnail.
  }
  return youtubeThumbnail(id);
}

/** Privacy-enhanced player: YouTube sets no cookies until the visitor plays the video. */
export const youtubeEmbed = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
