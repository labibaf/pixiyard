import type { YouTubeSearchResult } from '../types/lyrics';

export const DEFAULT_YOUTUBE_API_KEY =
  (import.meta.env.VITE_YOUTUBE_API_KEY as string | undefined)?.trim() ?? '';

export interface YTPlayerInstance {
  loadVideoById: (videoId: string) => void;
  loadPlaylist: (opts: { list: string; listType?: 'playlist'; index?: number }) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  nextVideo: () => void;
  previousVideo: () => void;
  setShuffle: (shufflePlaylist: boolean) => void;
  setLoop: (loopPlaylists: boolean) => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  getPlaylistIndex: () => number;
  getPlaylist: () => string[] | null;
  getVideoData: () => { video_id?: string; title?: string; author?: string };
  destroy: () => void;
}

export interface YouTubeSource {
  kind: 'video' | 'playlist';
  videoId?: string;
  playlistId?: string;
  startIndex?: number;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement | string,
    options: {
      videoId?: string;
      width?: number | string;
      height?: number | string;
      playerVars?: Record<string, number | string>;
      events?: {
        onReady?: (ev: { target: YTPlayerInstance }) => void;
        onStateChange?: (ev: { target: YTPlayerInstance; data: number }) => void;
        onError?: (ev: { target: YTPlayerInstance; data: number }) => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState?: {
    UNSTARTED: number;
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
    CUED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTNamespace> | null = null;

export function loadYouTubeIframeApi(): Promise<YTNamespace> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window tidak tersedia'));
  }
  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) {
    return ytApiPromise;
  }

  ytApiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevReady?.();
      if (window.YT?.Player) {
        resolve(window.YT);
      } else {
        reject(new Error('YouTube IFrame API gagal dimuat'));
      }
    };

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => {
        ytApiPromise = null;
        reject(new Error('Gagal memuat script YouTube IFrame API'));
      };
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
}

const VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const PLAYLIST_ID_RE = /^[A-Za-z0-9_-]{10,}$/;

export function parseYouTubeSource(input: string): YouTubeSource | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (VIDEO_ID_RE.test(trimmed)) return { kind: 'video', videoId: trimmed };

  try {
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const url = new URL(normalized);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();

    const listParam = url.searchParams.get('list');
    const validList = listParam && PLAYLIST_ID_RE.test(listParam) ? listParam : undefined;

    if (host === 'youtu.be') {
      const seg = url.pathname.split('/').filter(Boolean)[0];
      const vid = seg && VIDEO_ID_RE.test(seg) ? seg : undefined;
      if (validList) return { kind: 'playlist', playlistId: validList, videoId: vid };
      return vid ? { kind: 'video', videoId: vid } : null;
    }

    if (
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'music.youtube.com' ||
      host === 'youtube-nocookie.com'
    ) {
      const vParam = url.searchParams.get('v');
      let vid = vParam && VIDEO_ID_RE.test(vParam) ? vParam : undefined;

      if (!vid) {
        const parts = url.pathname.split('/').filter(Boolean);
        if (
          (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') &&
          parts[1] &&
          VIDEO_ID_RE.test(parts[1])
        ) {
          vid = parts[1];
        }
      }

      if (validList) {
        return { kind: 'playlist', playlistId: validList, videoId: vid };
      }
      if (vid) {
        return { kind: 'video', videoId: vid };
      }
    }
  } catch {
    return null;
  }

  return null;
}

function stripYouTubeNoise(text: string): string {
  return text
    .replace(
      /\s*[[(](official\s*(music\s*)?video|official\s*(lyrics?\s*)?(video|audio)|video\s*lirik|lirik(\s*lagu)?|lyric\s*video|lyrics?|mv|hd|4k|audio|visualizer|live(\s*session)?|acoustic|prod\.?[^)\]]*|(feat|ft)\.?\s+[^)\]]+)[\])]/gi,
      ''
    )
    .replace(/\s+(feat|ft)\.?\s+.*$/i, '')
    .replace(/\s*\|\s*.*$/, '')
    .replace(/\s+#\S+/g, '')
    .trim();
}

export function cleanYouTubeMetadata(
  rawTitle: string,
  rawAuthor: string
): { title: string; artist: string } {
  const cleanAuthor = rawAuthor
    .replace(/\s*-\s*Topic$/i, '')
    .replace(/VEVO$/i, '')
    .trim();

  const cleanedTitle = stripYouTubeNoise(rawTitle);

  // If title is "Artist - Song Name", split cleanly
  const dashSplit = cleanedTitle.split(/\s+[-–]\s+/);
  if (dashSplit.length >= 2) {
    const possibleArtist = stripYouTubeNoise(dashSplit[0]);
    const possibleTitle = stripYouTubeNoise(dashSplit.slice(1).join(' - '));
    if (possibleArtist && possibleTitle) {
      return { title: possibleTitle, artist: possibleArtist };
    }
  }

  return {
    title: cleanedTitle || rawTitle.trim() || 'YouTube Track',
    artist: cleanAuthor,
  };
}

export async function searchYouTubeWithApiKey(
  query: string,
  apiKey: string,
  signal?: AbortSignal
): Promise<YouTubeSearchResult[]> {
  const cleanQuery = query.trim();
  const cleanKey = apiKey.trim();
  if (!cleanQuery || !cleanKey) return [];

  const params = new URLSearchParams({
    part: 'snippet',
    type: 'video',
    videoCategoryId: '10', // Music category
    maxResults: '8',
    q: cleanQuery,
    key: cleanKey,
  });

  const res = await fetch(`https://www.googleapis.com/youtube/v3/search?${params.toString()}`, {
    signal,
  });

  if (!res.ok) {
    if (res.status === 400 || res.status === 403) {
      throw new Error('YouTube API Key tidak valid atau kuota harian habis.');
    }
    throw new Error(`YouTube search error (${res.status})`);
  }

  const json = (await res.json()) as {
    items?: {
      id?: { videoId?: string };
      snippet?: { title?: string; channelTitle?: string };
    }[];
  };

  return (json.items ?? [])
    .filter((item) => Boolean(item.id?.videoId && item.snippet?.title))
    .map((item) => ({
      videoId: item.id!.videoId!,
      title: item.snippet!.title!,
      channelTitle: item.snippet!.channelTitle ?? 'YouTube',
    }));
}
