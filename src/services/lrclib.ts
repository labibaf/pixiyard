import type { LrclibSearchResult, LyricLine, TrackInfo } from '../types/lyrics';

const LRCLIB_BASE = 'https://lrclib.net/api';

const LRC_TIME_RE = /\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/g;

export function parseLrc(lrc: string): LyricLine[] {
  const lines: LyricLine[] = [];

  for (const rawLine of lrc.split(/\r?\n/)) {
    const matches = [...rawLine.matchAll(LRC_TIME_RE)];
    if (matches.length === 0) continue;

    const text = rawLine.replace(LRC_TIME_RE, '').trim();
    if (!text) continue;

    for (const m of matches) {
      const min = Number(m[1]);
      const sec = Number(m[2]);
      const fracRaw = m[3] ?? '0';
      const ms = Number(fracRaw.padEnd(3, '0').slice(0, 3));
      const timeMs = (min * 60 + sec) * 1000 + ms;
      lines.push({ timeMs, text });
    }
  }

  return lines.sort((a, b) => a.timeMs - b.timeMs);
}

export function buildPlainFallbackLines(plain: string, durationSec: number): LyricLine[] {
  const cleanLines = plain
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (cleanLines.length === 0) return [];

  const totalMs = Math.max(30_000, (durationSec || 180) * 1000);
  const stepMs = totalMs / cleanLines.length;
  return cleanLines.map((text, idx) => ({
    timeMs: Math.round(idx * stepMs),
    text,
  }));
}

export function resultToTrackInfo(item: LrclibSearchResult): TrackInfo {
  const durationMs = Math.max(30_000, Math.round((item.duration || 180) * 1000));
  const syncedLines = item.syncedLyrics ? parseLrc(item.syncedLyrics) : [];

  if (syncedLines.length > 0) {
    return {
      id: `lrclib-${item.id}`,
      title: item.trackName,
      artist: item.artistName,
      durationMs,
      synced: true,
      lines: syncedLines,
    };
  }

  const plainLines = item.plainLyrics
    ? buildPlainFallbackLines(item.plainLyrics, item.duration)
    : [];

  return {
    id: `lrclib-${item.id}`,
    title: item.trackName,
    artist: item.artistName,
    durationMs,
    synced: false,
    lines: plainLines,
  };
}

export async function searchLyrics(
  query: string,
  signal?: AbortSignal
): Promise<LrclibSearchResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const url = `${LRCLIB_BASE}/search?q=${encodeURIComponent(trimmed)}`;
  const res = await fetch(url, {
    signal,
    headers: { Accept: 'application/json' },
  });

  if (!res.ok) {
    throw new Error(`LRCLIB error (${res.status})`);
  }

  const data = (await res.json()) as LrclibSearchResult[];
  return data
    .filter((item) => Boolean(item.syncedLyrics || item.plainLyrics))
    .sort((a, b) => Number(Boolean(b.syncedLyrics)) - Number(Boolean(a.syncedLyrics)))
    .slice(0, 12);
}

function scoreResult(item: LrclibSearchResult, durationSec?: number): number {
  const syncedScore = item.syncedLyrics ? 10_000 : 0;
  if (!durationSec || durationSec <= 0 || !item.duration) {
    return syncedScore;
  }
  const diff = Math.abs(item.duration - durationSec);
  return syncedScore - diff * 10;
}

function pickBestResult(
  items: LrclibSearchResult[],
  durationSec?: number
): LrclibSearchResult | null {
  const usable = items.filter((item) => Boolean(item.syncedLyrics || item.plainLyrics));
  if (usable.length === 0) return null;
  usable.sort((a, b) => scoreResult(b, durationSec) - scoreResult(a, durationSec));
  return usable[0];
}

export async function fetchLyricsForTrack(
  title: string,
  artist: string,
  durationSec?: number,
  signal?: AbortSignal
): Promise<TrackInfo | null> {
  const cleanTitle = title.trim();
  const cleanArtist = artist.trim();
  if (!cleanTitle) return null;

  let bestPlainCandidate: LrclibSearchResult | null = null;

  if (cleanArtist) {
    const params = new URLSearchParams({
      track_name: cleanTitle,
      artist_name: cleanArtist,
    });
    if (durationSec && durationSec > 0) {
      params.set('duration', String(Math.round(durationSec)));
    }

    try {
      const res = await fetch(`${LRCLIB_BASE}/get?${params.toString()}`, {
        signal,
        headers: { Accept: 'application/json' },
      });
      if (res.ok) {
        const item = (await res.json()) as LrclibSearchResult;
        if (item.syncedLyrics) {
          return resultToTrackInfo(item);
        }
        if (item.plainLyrics) {
          bestPlainCandidate = item;
        }
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
    }

    const withArtist = await searchLyrics(`${cleanTitle} ${cleanArtist}`, signal);
    const bestWithArtist = pickBestResult(withArtist, durationSec);
    if (bestWithArtist?.syncedLyrics) {
      return resultToTrackInfo(bestWithArtist);
    }
    if (bestWithArtist && !bestPlainCandidate) {
      bestPlainCandidate = bestWithArtist;
    }
  }

  // Title-only fallback handles YouTube uploads where channel name != real artist
  const titleOnly = await searchLyrics(cleanTitle, signal);
  const bestTitleOnly = pickBestResult(titleOnly, durationSec);
  if (bestTitleOnly?.syncedLyrics) {
    return resultToTrackInfo(bestTitleOnly);
  }

  const finalPick = bestPlainCandidate ?? bestTitleOnly;
  return finalPick ? resultToTrackInfo(finalPick) : null;
}
