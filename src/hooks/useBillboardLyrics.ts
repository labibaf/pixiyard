import { useCallback, useEffect, useRef, useState } from 'react';
import type { YouTubePlayerControls } from '../components/YouTubeAudioHost';
import { fetchLyricsForTrack, parseLrc, resultToTrackInfo } from '../services/lrclib';
import {
  cleanYouTubeMetadata,
  DEFAULT_YOUTUBE_API_KEY,
  parseYouTubeSource,
  searchYouTubeWithApiKey,
  type YouTubeSource,
} from '../services/youtube';
import type {
  BillboardDisplayLine,
  BillboardLiveSnapshot,
  BillboardSourceMode,
  LrclibSearchResult,
  TrackInfo,
  YouTubeSearchResult,
} from '../types/lyrics';

const BILLBOARD_PREFS_KEY = 'pixiyard_billboard_v1';

interface BillboardPrefs {
  visible: boolean;
  customYouTubeKey: string;
}

function loadPrefs(): BillboardPrefs {
  if (typeof window === 'undefined') {
    return { visible: true, customYouTubeKey: '' };
  }
  try {
    const raw = window.localStorage.getItem(BILLBOARD_PREFS_KEY);
    if (!raw) return { visible: true, customYouTubeKey: '' };
    const parsed = JSON.parse(raw) as Partial<BillboardPrefs>;
    return {
      visible: parsed.visible ?? true,
      customYouTubeKey: typeof parsed.customYouTubeKey === 'string' ? parsed.customYouTubeKey : '',
    };
  } catch {
    return { visible: true, customYouTubeKey: '' };
  }
}

interface PlaybackAnchor {
  visible: boolean;
  mode: BillboardSourceMode;
  track: TrackInfo | null;
  isPlaying: boolean;
  baseProgressMs: number;
  baseTimeMs: number;
}

function computeProgressMs(anchor: PlaybackAnchor): number {
  const raw = anchor.isPlaying
    ? anchor.baseProgressMs + (performance.now() - anchor.baseTimeMs)
    : anchor.baseProgressMs;

  if (!anchor.track) return Math.max(0, raw);

  if (anchor.mode === 'manual' && anchor.isPlaying && anchor.track.durationMs > 0) {
    return raw % anchor.track.durationMs;
  }

  return Math.max(0, Math.min(anchor.track.durationMs, raw));
}

function resolveSnapshot(anchor: PlaybackAnchor): BillboardLiveSnapshot {
  const progressMs = computeProgressMs(anchor);
  const track = anchor.track;

  if (!track) {
    return {
      visible: anchor.visible,
      mode: anchor.mode,
      track: null,
      isPlaying: false,
      progressMs: 0,
      currentIndex: -1,
      currentLine: '♪ Hening dulu... belum ada lagu ♪',
      nextLine: 'Pet lagi santai nungguin playlist pilihanmu',
      displayLines: [
        { index: 0, text: '♪ Hening dulu... belum ada lagu ♪', role: 'current' },
        { index: 1, text: 'Pet lagi santai nungguin playlist pilihanmu', role: 'next' },
        { index: 2, text: 'Ketuk layar ini kapan saja buat muter musik', role: 'next' },
      ],
    };
  }

  if (track.lines.length === 0) {
    return {
      visible: anchor.visible,
      mode: anchor.mode,
      track,
      isPlaying: anchor.isPlaying,
      progressMs,
      currentIndex: -1,
      currentLine: `♪ ${track.title} - ${track.artist} ♪`,
      nextLine: 'Nikmati dulu alunan musiknya...',
      displayLines: [
        { index: 0, text: `♪ ${track.title} ♪`, role: 'current' },
        { index: 1, text: track.artist, role: 'next' },
        { index: 2, text: 'Nikmati dulu alunan musiknya tanpa lirik', role: 'next' },
      ],
    };
  }

  let currentIndex = -1;
  for (let i = 0; i < track.lines.length; i++) {
    if (track.lines[i].timeMs <= progressMs) {
      currentIndex = i;
    } else {
      break;
    }
  }

  if (currentIndex < 0) {
    const upcoming = track.lines.slice(0, 3).map((line, idx) => ({
      index: idx,
      text: line.text,
      role: 'next' as const,
    }));
    return {
      visible: anchor.visible,
      mode: anchor.mode,
      track,
      isPlaying: anchor.isPlaying,
      progressMs,
      currentIndex: -1,
      currentLine: `♪ ${track.title} ♪`,
      nextLine: track.lines[0].text,
      displayLines: [{ index: -1, text: `♪ ${track.title} ♪`, role: 'current' }, ...upcoming],
    };
  }

  const windowSize = 4;
  const start = Math.max(0, Math.min(currentIndex - 1, track.lines.length - windowSize));
  const end = Math.min(track.lines.length, start + windowSize);
  const displayLines: BillboardDisplayLine[] = [];
  for (let i = start; i < end; i++) {
    displayLines.push({
      index: i,
      text: track.lines[i].text,
      role: i < currentIndex ? 'prev' : i === currentIndex ? 'current' : 'next',
    });
  }

  return {
    visible: anchor.visible,
    mode: anchor.mode,
    track,
    isPlaying: anchor.isPlaying,
    progressMs,
    currentIndex,
    currentLine: track.lines[currentIndex].text,
    nextLine: track.lines[currentIndex + 1]?.text ?? '♪ ... ♪',
    displayLines,
  };
}

export function useBillboardLyrics(dialogOpen: boolean) {
  const [prefs, setPrefs] = useState<BillboardPrefs>(loadPrefs);
  const [mode, setMode] = useState<BillboardSourceMode>('manual');
  const [ytSource, setYtSource] = useState<YouTubeSource | null>(null);
  const [ytPlaylistInfo, setYtPlaylistInfo] = useState<{ index: number; total: number } | null>(
    null
  );
  const [ytShuffle, setYtShuffle] = useState<boolean>(false);
  const [ytError, setYtError] = useState<string>('');
  const [track, setTrack] = useState<TrackInfo | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [uiProgressMs, setUiProgressMs] = useState<number>(0);

  const anchorRef = useRef<PlaybackAnchor>({
    visible: prefs.visible,
    mode: 'manual',
    track: null,
    isPlaying: false,
    baseProgressMs: 0,
    baseTimeMs: 0,
  });

  const lyricsCacheRef = useRef<Map<string, TrackInfo>>(new Map());
  const activeYouTubeKeyRef = useRef<string>('');
  const ytControlsRef = useRef<YouTubePlayerControls | null>(null);
  const ytSourceRef = useRef<YouTubeSource | null>(null);
  const upNextQueueRef = useRef<YouTubeSearchResult[]>([]);
  const playedVideoIdsRef = useRef<Set<string>>(new Set());
  const autoMixPlaylistIdRef = useRef<string>('');
  const advancingRef = useRef<boolean>(false);
  const advanceAbortRef = useRef<AbortController | null>(null);

  const commitYouTubeSource = useCallback((next: YouTubeSource | null) => {
    ytSourceRef.current = next;
    setYtSource(next);
  }, []);

  useEffect(() => {
    return () => {
      advanceAbortRef.current?.abort();
    };
  }, []);

  const registerYouTubeControls = useCallback((controls: YouTubePlayerControls | null) => {
    ytControlsRef.current = controls;
  }, []);

  const updateAnchor = useCallback((patch: Partial<PlaybackAnchor>) => {
    anchorRef.current = {
      ...anchorRef.current,
      ...patch,
    };
  }, []);

  useEffect(() => {
    updateAnchor({ visible: prefs.visible });
    try {
      window.localStorage.setItem(BILLBOARD_PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage failures
    }
  }, [prefs, updateAnchor]);

  // Keep UI progress slider fresh only while dialog is open
  useEffect(() => {
    if (!dialogOpen) return;
    const syncUi = () => {
      setUiProgressMs(Math.round(computeProgressMs(anchorRef.current)));
    };
    syncUi();
    const id = window.setInterval(syncUi, 350);
    return () => window.clearInterval(id);
  }, [dialogOpen, track, isPlaying]);

  const effectiveYouTubeKey = prefs.customYouTubeKey.trim() || DEFAULT_YOUTUBE_API_KEY;

  const toggleVisible = useCallback(() => {
    setPrefs((prev) => ({ ...prev, visible: !prev.visible }));
  }, []);

  const setCustomYouTubeKey = useCallback((value: string) => {
    setPrefs((prev) => ({ ...prev, customYouTubeKey: value }));
  }, []);

  const selectSearchTrack = useCallback(
    (item: LrclibSearchResult) => {
      const nextTrack = resultToTrackInfo(item);
      advanceAbortRef.current?.abort();
      advancingRef.current = false;
      autoMixPlaylistIdRef.current = '';
      upNextQueueRef.current = [];
      commitYouTubeSource(null);
      setYtPlaylistInfo(null);
      setYtError('');
      setMode('manual');
      setTrack(nextTrack);
      setIsPlaying(true);
      setUiProgressMs(0);
      setPrefs((prev) => ({ ...prev, visible: true }));
      updateAnchor({
        visible: true,
        mode: 'manual',
        track: nextTrack,
        isPlaying: true,
        baseProgressMs: 0,
        baseTimeMs: performance.now(),
      });
    },
    [commitYouTubeSource, updateAnchor]
  );

  const attachLyricsToYouTube = useCallback(
    (item: LrclibSearchResult) => {
      if (!ytSource) return;
      const nextTrack = resultToTrackInfo(item);
      const currentId = anchorRef.current.track?.id ?? 'yt-current';
      const patched: TrackInfo = {
        ...nextTrack,
        id: currentId,
        durationMs: anchorRef.current.track?.durationMs || nextTrack.durationMs,
      };
      lyricsCacheRef.current.set(currentId, patched);
      setTrack(patched);
      updateAnchor({ track: patched });
    },
    [ytSource, updateAnchor]
  );

  const startParsedYouTubeSource = useCallback(
    (parsed: YouTubeSource, labelTitle?: string, labelArtist?: string) => {
      setYtError('');
      activeYouTubeKeyRef.current = '';
      autoMixPlaylistIdRef.current = '';
      if (parsed.videoId) {
        playedVideoIdsRef.current.add(parsed.videoId);
      }
      commitYouTubeSource(parsed);
      setYtPlaylistInfo(parsed.kind === 'playlist' ? { index: parsed.startIndex ?? 0, total: 0 } : null);
      setYtShuffle(false);
      setMode('youtube');
      setIsPlaying(true);
      setUiProgressMs(0);
      const loadingTrack: TrackInfo = {
        id: parsed.kind === 'playlist' ? `yt-pl-${parsed.playlistId}` : `yt-${parsed.videoId}`,
        title:
          labelTitle ||
          (parsed.kind === 'playlist' ? 'Memuat Playlist YouTube...' : 'Memuat YouTube...'),
        artist: labelArtist || 'YouTube Music',
        durationMs: 180_000,
        synced: false,
        lines: [{ timeMs: 0, text: '♪ Menyiapkan lagu & mencari lirik... ♪' }],
      };
      setTrack(loadingTrack);
      setPrefs((prev) => ({ ...prev, visible: true }));
      updateAnchor({
        visible: true,
        mode: 'youtube',
        track: loadingTrack,
        isPlaying: true,
        baseProgressMs: 0,
        baseTimeMs: performance.now(),
      });
    },
    [commitYouTubeSource, updateAnchor]
  );

  const playYouTubeInput = useCallback(
    (
      urlOrId: string,
      labelTitle?: string,
      labelArtist?: string,
      upNextList?: YouTubeSearchResult[]
    ): boolean => {
      const parsed = parseYouTubeSource(urlOrId);
      if (!parsed) {
        setYtError(
          'Link YouTube / YouTube Music tidak valid. Contoh link lagu atau playlist: https://music.youtube.com/playlist?list=...'
        );
        return false;
      }
      advanceAbortRef.current?.abort();
      advancingRef.current = false;
      upNextQueueRef.current = upNextList ? [...upNextList] : [];
      startParsedYouTubeSource(parsed, labelTitle, labelArtist);
      return true;
    },
    [startParsedYouTubeSource]
  );

  const stopYouTube = useCallback(() => {
    advanceAbortRef.current?.abort();
    advancingRef.current = false;
    autoMixPlaylistIdRef.current = '';
    upNextQueueRef.current = [];
    commitYouTubeSource(null);
    setYtPlaylistInfo(null);
    setYtShuffle(false);
    setYtError('');
    activeYouTubeKeyRef.current = '';
    setMode('manual');
    setIsPlaying(false);
    updateAnchor({ mode: 'manual', isPlaying: false });
  }, [commitYouTubeSource, updateAnchor]);

  const advanceSingleVideo = useCallback(async () => {
    const curSrc = ytSourceRef.current;
    if (!curSrc || curSrc.kind !== 'video' || advancingRef.current) return;

    // 1. Play next unplayed track from queued YouTube search results if present
    while (upNextQueueRef.current.length > 0) {
      const nextItem = upNextQueueRef.current.shift()!;
      if (!playedVideoIdsRef.current.has(nextItem.videoId)) {
        startParsedYouTubeSource(
          { kind: 'video', videoId: nextItem.videoId },
          nextItem.title,
          nextItem.channelTitle
        );
        return;
      }
    }

    const curVid = curSrc.videoId || activeYouTubeKeyRef.current.replace(/^yt-/, '');

    // 2. If a YouTube Data API key is set, look up a related unplayed song
    if (effectiveYouTubeKey) {
      const curTrack = anchorRef.current.track;
      const artist = curTrack?.artist && curTrack.artist !== 'YouTube Music' ? curTrack.artist : '';
      const q = artist || curTrack?.title || '';
      if (q) {
        advancingRef.current = true;
        advanceAbortRef.current?.abort();
        const controller = new AbortController();
        advanceAbortRef.current = controller;
        try {
          const found = await searchYouTubeWithApiKey(q, effectiveYouTubeKey, controller.signal);
          if (controller.signal.aborted || ytSourceRef.current?.kind !== 'video') return;
          const fresh = found.filter((item) => !playedVideoIdsRef.current.has(item.videoId));
          const pickNext = fresh[0] ?? found.find((item) => item.videoId !== curVid);
          if (pickNext) {
            upNextQueueRef.current = fresh.slice(1);
            startParsedYouTubeSource(
              { kind: 'video', videoId: pickNext.videoId },
              pickNext.title,
              pickNext.channelTitle
            );
            return;
          }
        } catch {
          // Fall through to built-in YouTube Mix
        } finally {
          advancingRef.current = false;
        }
      }
    }

    // 3. Fallback (no API key needed): transition into YouTube's built-in Radio Mix (RD<videoId>) at index 1
    if (!curVid || ytSourceRef.current?.kind !== 'video') return;
    const mixId = `RD${curVid}`;
    autoMixPlaylistIdRef.current = mixId;
    commitYouTubeSource({ kind: 'playlist', playlistId: mixId, startIndex: 1 });
    setYtPlaylistInfo({ index: 1, total: 0 });
    setIsPlaying(true);
  }, [commitYouTubeSource, effectiveYouTubeKey, startParsedYouTubeSource]);

  const handleYouTubeEnded = useCallback(() => {
    void advanceSingleVideo();
  }, [advanceSingleVideo]);

  const nextYouTubeTrack = useCallback(() => {
    if (ytSourceRef.current?.kind === 'video') {
      void advanceSingleVideo();
      return;
    }
    ytControlsRef.current?.nextTrack();
  }, [advanceSingleVideo]);

  const prevYouTubeTrack = useCallback(() => {
    ytControlsRef.current?.prevTrack();
  }, []);

  const toggleYouTubeShuffle = useCallback(() => {
    setYtShuffle((prev) => {
      const next = !prev;
      ytControlsRef.current?.setShuffle(next);
      return next;
    });
  }, []);

  const handleYouTubeMetadata = useCallback(
    async (videoId: string, rawTitle: string, rawAuthor: string, durationSec: number) => {
      if (!rawTitle.trim()) return;
      const cacheKey = `yt-${videoId}`;
      if (activeYouTubeKeyRef.current === cacheKey) return;
      activeYouTubeKeyRef.current = cacheKey;
      playedVideoIdsRef.current.add(videoId);
      if (autoMixPlaylistIdRef.current && videoId !== autoMixPlaylistIdRef.current.slice(2)) {
        autoMixPlaylistIdRef.current = '';
      }

      const { title, artist } = cleanYouTubeMetadata(rawTitle, rawAuthor);
      const displayArtist = artist || 'YouTube Music';
      const durationMs = Math.max(30_000, Math.round((durationSec || 180) * 1000));

      const cached = lyricsCacheRef.current.get(cacheKey);
      if (cached) {
        const merged = { ...cached, durationMs };
        setTrack(merged);
        updateAnchor({ track: merged });
        return;
      }

      const initialTrack: TrackInfo = {
        id: cacheKey,
        title,
        artist: displayArtist,
        durationMs,
        synced: false,
        lines: [{ timeMs: 0, text: '♪ Lagi nyari liriknya sebentar... ♪' }],
      };
      setTrack(initialTrack);
      updateAnchor({ track: initialTrack });

      try {
        const found = await fetchLyricsForTrack(title, artist, durationSec);
        if (activeYouTubeKeyRef.current !== cacheKey) return;
        const resolved: TrackInfo = found
          ? { ...found, id: cacheKey, durationMs }
          : { id: cacheKey, title, artist: displayArtist, durationMs, synced: false, lines: [] };
        lyricsCacheRef.current.set(cacheKey, resolved);
        setTrack(resolved);
        updateAnchor({ track: resolved });
      } catch {
        if (activeYouTubeKeyRef.current !== cacheKey) return;
        const empty: TrackInfo = {
          id: cacheKey,
          title,
          artist: displayArtist,
          durationMs,
          synced: false,
          lines: [],
        };
        setTrack(empty);
        updateAnchor({ track: empty });
      }
    },
    [updateAnchor]
  );

  const handleYouTubeProgressSync = useCallback(
    (
      currentSec: number,
      durationSec: number,
      playing: boolean,
      playlistIndex: number,
      playlistTotal: number
    ) => {
      if (anchorRef.current.mode !== 'youtube') return;
      const ms = Math.max(0, Math.round(currentSec * 1000));
      setIsPlaying(playing);
      if (playlistTotal > 0) {
        setYtPlaylistInfo((prev) =>
          prev && prev.index === playlistIndex && prev.total === playlistTotal
            ? prev
            : { index: playlistIndex, total: playlistTotal }
        );
      }
      if (durationSec > 0 && anchorRef.current.track) {
        const nextDur = Math.round(durationSec * 1000);
        if (Math.abs(anchorRef.current.track.durationMs - nextDur) > 1500) {
          const updated = { ...anchorRef.current.track, durationMs: nextDur };
          setTrack(updated);
          updateAnchor({ track: updated });
        }
      }
      updateAnchor({
        isPlaying: playing,
        baseProgressMs: ms,
        baseTimeMs: performance.now(),
      });
    },
    [updateAnchor]
  );

  const handleYouTubeError = useCallback(
    (code: number) => {
      if (
        autoMixPlaylistIdRef.current &&
        ytSourceRef.current?.playlistId === autoMixPlaylistIdRef.current
      ) {
        autoMixPlaylistIdRef.current = '';
        commitYouTubeSource(null);
        setYtPlaylistInfo(null);
        setMode('manual');
        setIsPlaying(false);
        updateAnchor({ mode: 'manual', isPlaying: false });
        setYtError(
          'Video ini tidak punya Mix otomatis di YouTube. Tempel link lagu/playlist lain untuk lanjut.'
        );
        return;
      }
      setIsPlaying(false);
      updateAnchor({ isPlaying: false });
      if (code === 101 || code === 150) {
        setYtError(
          'Video ini memblokir pemutaran di luar YouTube (embed disabled). Coba link atau versi lyric video lain.'
        );
      } else {
        setYtError(`Pemutar YouTube error (kode ${code}). Cek link atau coba video lain.`);
      }
    },
    [commitYouTubeSource, updateAnchor]
  );

  const applyCustomLrc = useCallback(
    (title: string, artist: string, rawText: string) => {
      const parsed = parseLrc(rawText);
      const cleanTitle = title.trim() || 'Lagu Kustom';
      const cleanArtist = artist.trim() || 'Playlist Pribadi';
      const durationMs =
        parsed.length > 0 ? Math.max(45_000, parsed[parsed.length - 1].timeMs + 8_000) : 120_000;

      const lines =
        parsed.length > 0
          ? parsed
          : rawText
              .split(/\r?\n/)
              .map((s) => s.trim())
              .filter(Boolean)
              .map((text, idx, arr) => ({
                timeMs: Math.round((idx / Math.max(1, arr.length)) * durationMs),
                text,
              }));

      const nextTrack: TrackInfo = {
        id: `custom-${Date.now()}`,
        title: cleanTitle,
        artist: cleanArtist,
        durationMs,
        synced: parsed.length > 0,
        lines,
      };

      advanceAbortRef.current?.abort();
      advancingRef.current = false;
      autoMixPlaylistIdRef.current = '';
      upNextQueueRef.current = [];
      commitYouTubeSource(null);
      setYtPlaylistInfo(null);
      setYtError('');
      setMode('manual');
      setTrack(nextTrack);
      setIsPlaying(true);
      setUiProgressMs(0);
      setPrefs((prev) => ({ ...prev, visible: true }));
      updateAnchor({
        visible: true,
        mode: 'manual',
        track: nextTrack,
        isPlaying: true,
        baseProgressMs: 0,
        baseTimeMs: performance.now(),
      });
    },
    [commitYouTubeSource, updateAnchor]
  );

  const togglePlayPause = useCallback(() => {
    if (!track) return;
    if (mode === 'youtube') {
      ytControlsRef.current?.togglePlayPause();
      return;
    }
    const currentMs = computeProgressMs(anchorRef.current);
    const nextPlaying = !anchorRef.current.isPlaying;
    setIsPlaying(nextPlaying);
    setUiProgressMs(Math.round(currentMs));
    updateAnchor({
      isPlaying: nextPlaying,
      baseProgressMs: currentMs,
      baseTimeMs: performance.now(),
    });
  }, [mode, track, updateAnchor]);

  const seekManualMs = useCallback(
    (nextMs: number) => {
      if (!track) return;
      const clamped = Math.max(0, Math.min(track.durationMs, nextMs));
      setUiProgressMs(Math.round(clamped));
      updateAnchor({
        baseProgressMs: clamped,
        baseTimeMs: performance.now(),
      });
      if (mode === 'youtube') {
        ytControlsRef.current?.seekToSec(clamped / 1000);
      }
    },
    [mode, track, updateAnchor]
  );

  const getLiveSnapshot = useCallback((): BillboardLiveSnapshot => {
    return resolveSnapshot(anchorRef.current);
  }, []);

  return {
    visible: prefs.visible,
    mode,
    customYouTubeKey: prefs.customYouTubeKey,
    hasDefaultYouTubeKey: Boolean(DEFAULT_YOUTUBE_API_KEY),
    effectiveYouTubeKey,
    ytSource,
    ytIsPlaylist: ytSource?.kind === 'playlist',
    ytPlaylistInfo,
    ytShuffle,
    ytError,
    track,
    isPlaying,
    uiProgressMs,
    toggleVisible,
    setCustomYouTubeKey,
    selectSearchTrack,
    attachLyricsToYouTube,
    playYouTubeInput,
    stopYouTube,
    nextYouTubeTrack,
    prevYouTubeTrack,
    toggleYouTubeShuffle,
    handleYouTubeMetadata,
    handleYouTubeProgressSync,
    handleYouTubeError,
    handleYouTubeEnded,
    registerYouTubeControls,
    applyCustomLrc,
    togglePlayPause,
    seekManualMs,
    getLiveSnapshot,
  };
}
