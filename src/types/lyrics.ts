export interface LyricLine {
  timeMs: number;
  text: string;
}

export interface TrackInfo {
  id: string;
  title: string;
  artist: string;
  durationMs: number;
  synced: boolean;
  lines: LyricLine[];
}

export interface LrclibSearchResult {
  id: number;
  trackName: string;
  artistName: string;
  albumName: string;
  duration: number;
  plainLyrics: string | null;
  syncedLyrics: string | null;
}

export type BillboardSourceMode = 'manual' | 'youtube';

export interface YouTubeSearchResult {
  videoId: string;
  title: string;
  channelTitle: string;
}

export interface BillboardDisplayLine {
  index: number;
  text: string;
  role: 'prev' | 'current' | 'next';
}

export interface BillboardLiveSnapshot {
  visible: boolean;
  mode: BillboardSourceMode;
  track: TrackInfo | null;
  isPlaying: boolean;
  progressMs: number;
  currentIndex: number;
  currentLine: string;
  nextLine: string;
  displayLines: BillboardDisplayLine[];
}
