import { useEffect, useRef, type FC } from 'react';
import {
  loadYouTubeIframeApi,
  type YouTubeSource,
  type YTPlayerInstance,
} from '../services/youtube';

export interface YouTubePlayerControls {
  togglePlayPause: () => void;
  seekToSec: (sec: number) => void;
  nextTrack: () => void;
  prevTrack: () => void;
  setShuffle: (enabled: boolean) => void;
}

interface YouTubeAudioHostProps {
  source: YouTubeSource | null;
  muted: boolean;
  onMetadata: (videoId: string, title: string, author: string, durationSec: number) => void;
  onSync: (
    currentSec: number,
    durationSec: number,
    playing: boolean,
    playlistIndex: number,
    playlistTotal: number
  ) => void;
  onError: (code: number) => void;
  onVideoEnded?: () => void;
  onRegisterControls: (controls: YouTubePlayerControls | null) => void;
}

function sourceKey(src: YouTubeSource | null): string {
  if (!src) return '';
  return src.kind === 'playlist'
    ? `pl:${src.playlistId ?? ''}:${src.startIndex ?? 0}`
    : `vid:${src.videoId ?? ''}`;
}

function loadSourceOnPlayer(player: YTPlayerInstance, src: YouTubeSource): void {
  if (src.kind === 'playlist' && src.playlistId) {
    player.loadPlaylist({
      list: src.playlistId,
      listType: 'playlist',
      index: src.startIndex ?? 0,
    });
    player.setLoop?.(true);
  } else if (src.videoId) {
    player.loadVideoById(src.videoId);
  }
}

export const YouTubeAudioHost: FC<YouTubeAudioHostProps> = ({
  source,
  muted,
  onMetadata,
  onSync,
  onError,
  onVideoEnded,
  onRegisterControls,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const readyRef = useRef(false);
  const latestSourceRef = useRef<YouTubeSource | null>(source);
  const mutedRef = useRef(muted);
  const loadedKeyRef = useRef<string>('');

  const cbRef = useRef({ onMetadata, onSync, onError, onVideoEnded, onRegisterControls });
  useEffect(() => {
    cbRef.current = { onMetadata, onSync, onError, onVideoEnded, onRegisterControls };
  }, [onMetadata, onSync, onError, onVideoEnded, onRegisterControls]);

  useEffect(() => {
    latestSourceRef.current = source;
  }, [source]);

  useEffect(() => {
    mutedRef.current = muted;
    if (!playerRef.current || !readyRef.current) return;
    try {
      if (muted) {
        playerRef.current.mute();
      } else {
        playerRef.current.unMute();
      }
    } catch {
      // Ignore while player transitions
    }
  }, [muted]);

  const active = Boolean(source);

  useEffect(() => {
    if (!active || !hostRef.current) {
      cbRef.current.onRegisterControls(null);
      return;
    }

    let cancelled = false;
    const host = hostRef.current;
    host.innerHTML = '';
    const mountNode = document.createElement('div');
    host.appendChild(mountNode);

    const readMetaAndSync = (player: YTPlayerInstance, playing: boolean) => {
      const data = player.getVideoData?.() ?? {};
      const resolvedId = data.video_id || latestSourceRef.current?.videoId || '';
      const dur = player.getDuration?.() || 0;
      const cur = player.getCurrentTime?.() || 0;
      const pl = player.getPlaylist?.();
      const plTotal = Array.isArray(pl) ? pl.length : 0;
      const plIdx = plTotal > 0 ? Math.max(0, player.getPlaylistIndex?.() ?? 0) : 0;

      if (resolvedId && data.title) {
        cbRef.current.onMetadata(resolvedId, data.title, data.author ?? '', dur);
      }
      cbRef.current.onSync(cur, dur, playing, plIdx, plTotal);
    };

    const loadCurrentSourceOnPlayer = (player: YTPlayerInstance, src: YouTubeSource) => {
      loadedKeyRef.current = sourceKey(src);
      loadSourceOnPlayer(player, src);
    };

    void loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled || !hostRef.current) return;
        const initialSource = latestSourceRef.current;
        if (!initialSource) return;

        const playerVars: Record<string, number | string> = {
          autoplay: 1,
          playsinline: 1,
          modestbranding: 1,
          rel: 0,
          origin: window.location.origin,
        };

        loadedKeyRef.current =
          initialSource.kind === 'video' ? sourceKey(initialSource) : '';

        const playerOptions: ConstructorParameters<typeof YT.Player>[1] = {
          width: 200,
          height: 200,
          playerVars,
          events: {
            onReady: (ev) => {
              if (cancelled) return;
              readyRef.current = true;
              if (mutedRef.current) {
                ev.target.mute();
              } else {
                ev.target.unMute();
              }
              const currentSrc = latestSourceRef.current;
              if (currentSrc && sourceKey(currentSrc) !== loadedKeyRef.current) {
                loadCurrentSourceOnPlayer(ev.target, currentSrc);
              } else {
                ev.target.playVideo();
              }

              cbRef.current.onRegisterControls({
                togglePlayPause: () => {
                  try {
                    const state = ev.target.getPlayerState?.();
                    if (state === 1) {
                      ev.target.pauseVideo();
                    } else {
                      ev.target.playVideo();
                    }
                  } catch {
                    // Ignore transient state errors
                  }
                },
                seekToSec: (sec: number) => {
                  try {
                    ev.target.seekTo(Math.max(0, sec), true);
                  } catch {
                    // Ignore transient seek errors
                  }
                },
                nextTrack: () => {
                  try {
                    ev.target.nextVideo();
                  } catch {
                    // Ignore transient playlist errors
                  }
                },
                prevTrack: () => {
                  try {
                    ev.target.previousVideo();
                  } catch {
                    // Ignore transient playlist errors
                  }
                },
                setShuffle: (enabled: boolean) => {
                  try {
                    ev.target.setShuffle(enabled);
                  } catch {
                    // Ignore shuffle errors
                  }
                },
              });
              readMetaAndSync(ev.target, true);
            },
            onStateChange: (ev) => {
              if (cancelled) return;
              if (ev.data === 0 && latestSourceRef.current?.kind === 'video') {
                readMetaAndSync(ev.target, false);
                cbRef.current.onVideoEnded?.();
                return;
              }
              if (ev.data === 5 && latestSourceRef.current?.kind === 'playlist') {
                try {
                  ev.target.playVideo();
                } catch {
                  // Ignore play on cue errors
                }
              }
              readMetaAndSync(ev.target, ev.data === 1);
            },
            onError: (ev) => {
              if (cancelled) return;
              // If inside a playlist and one track has embed blocked (101/150), skip cleanly!
              const src = latestSourceRef.current;
              if (src?.kind === 'playlist' && (ev.data === 101 || ev.data === 150)) {
                try {
                  ev.target.nextVideo();
                  return;
                } catch {
                  // Fall through to report error
                }
              }
              cbRef.current.onError(ev.data);
            },
          },
        };
        if (initialSource.kind === 'video' && initialSource.videoId) {
          playerOptions.videoId = initialSource.videoId;
        }

        const player = new YT.Player(mountNode, playerOptions);
        playerRef.current = player;
      })
      .catch(() => {
        if (!cancelled) {
          cbRef.current.onError(0);
        }
      });

    const syncInterval = window.setInterval(() => {
      const p = playerRef.current;
      if (!p || !readyRef.current) return;
      try {
        const state = p.getPlayerState?.();
        readMetaAndSync(p, state === 1);
      } catch {
        // Ignore transient iframe errors while switching tracks
      }
    }, 350);

    return () => {
      cancelled = true;
      readyRef.current = false;
      loadedKeyRef.current = '';
      cbRef.current.onRegisterControls(null);
      window.clearInterval(syncInterval);
      try {
        playerRef.current?.destroy();
      } catch {
        // Ignore cleanup errors
      }
      playerRef.current = null;
      host.innerHTML = '';
    };
  }, [active]);

  useEffect(() => {
    if (!source || !playerRef.current || !readyRef.current) return;
    const nextKey = sourceKey(source);
    if (nextKey === loadedKeyRef.current) return;
    loadedKeyRef.current = nextKey;
    try {
      loadSourceOnPlayer(playerRef.current, source);
    } catch {
      // Ignore while player initializes
    }
  }, [source]);

  if (!source) return null;

  return <div ref={hostRef} className="yt-audio-host" aria-hidden="true" />;
};
