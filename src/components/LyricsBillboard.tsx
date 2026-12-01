import { useEffect, useState, type FC } from 'react';
import type { BillboardLiveSnapshot, BillboardSourceMode, TrackInfo } from '../types/lyrics';
import type { SceneId } from '../types/pet';
import { formatClock } from '../utils/time';

const SCENE_BILLBOARD_META: Record<SceneId, { fallbackTitle: string; ariaLabel: string }> = {
  desk: {
    fallbackTitle: 'Musik Studio Malam',
    ariaLabel: 'Papan lirik studio malam',
  },
  sakura: {
    fallbackTitle: 'Alunan Taman Sakura',
    ariaLabel: 'Papan kayu lirik taman sakura',
  },
  beach: {
    fallbackTitle: 'Musik Pantai Piksel',
    ariaLabel: 'Papan musik pantai tropis',
  },
  castle: {
    fallbackTitle: 'Balada Aula Kastil',
    ariaLabel: 'Spanduk lirik aula kastil',
  },
  galau: {
    fallbackTitle: 'Lagu Hujan Malam',
    ariaLabel: 'Tampilan lirik halte tengah malam',
  },
};

interface LyricsBillboardProps {
  visible: boolean;
  sceneId: SceneId;
  calmMotion: boolean;
  mode: BillboardSourceMode;
  track: TrackInfo | null;
  isPlaying: boolean;
  isPlaylist: boolean;
  getSnapshot: () => BillboardLiveSnapshot;
  onOpenSettings: () => void;
  onTogglePlayPause: () => void;
  onSeekMs: (ms: number) => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
}

export const LyricsBillboard: FC<LyricsBillboardProps> = ({
  visible,
  sceneId,
  calmMotion,
  mode,
  track,
  isPlaying,
  isPlaylist,
  getSnapshot,
  onOpenSettings,
  onTogglePlayPause,
  onSeekMs,
  onPrevTrack,
  onNextTrack,
}) => {
  const [snap, setSnap] = useState<BillboardLiveSnapshot>(() => getSnapshot());
  const [dragState, setDragState] = useState<{ trackId: string; ms: number } | null>(null);

  useEffect(() => {
    if (!visible) return;
    const rafId = window.requestAnimationFrame(() => {
      setSnap(getSnapshot());
    });
    if (!isPlaying && !track) {
      return () => window.cancelAnimationFrame(rafId);
    }

    const id = window.setInterval(() => {
      setSnap(getSnapshot());
    }, 180);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearInterval(id);
    };
  }, [visible, mode, track, isPlaying, getSnapshot]);

  if (!visible) return null;

  const activeTrackId = snap.track?.id ?? '';
  const dragMs = dragState && dragState.trackId === activeTrackId ? dragState.ms : null;
  const displayedMs = dragMs ?? snap.progressMs;
  const durationMs = snap.track?.durationMs ?? 0;
  const progressPct =
    durationMs > 0 ? Math.max(0, Math.min(100, (displayedMs / durationMs) * 100)) : 0;

  const badgeLabel = snap.mode === 'youtube' ? 'YT' : 'LIRIK';

  const canControlPlayback =
    Boolean(snap.track) && (snap.mode === 'manual' || snap.mode === 'youtube');

  const meta = SCENE_BILLBOARD_META[sceneId];

  const commitSeek = (nextMs: number) => {
    setDragState(null);
    onSeekMs(nextMs);
  };

  return (
    <section
      className={`lyrics-billboard theme-${sceneId} ${calmMotion ? 'is-calm' : ''}`}
      aria-label={meta.ariaLabel}
    >
      <div className="lyrics-billboard-board">
        <div className="lyrics-billboard-screen">
          <div className="lyrics-billboard-head">
            <span
              className={`lyrics-eq ${snap.isPlaying && !calmMotion ? 'is-playing' : ''}`}
              aria-hidden="true"
            >
              <i />
              <i />
              <i />
              <i />
            </span>

            <span className="lyrics-billboard-song">
              {snap.track ? `${snap.track.title} - ${snap.track.artist}` : meta.fallbackTitle}
            </span>

            <div className="lyrics-billboard-right">
              {canControlPlayback && isPlaylist && snap.mode === 'youtube' && (
                <button
                  type="button"
                  className="lyrics-mini-toggle"
                  onClick={onPrevTrack}
                  aria-label="Lagu sebelumnya"
                >
                  Prev
                </button>
              )}
              {canControlPlayback && (
                <button
                  type="button"
                  className="lyrics-mini-toggle"
                  onClick={onTogglePlayPause}
                  aria-label={snap.isPlaying ? 'Jeda lagu' : 'Putar lagu'}
                >
                  {snap.isPlaying ? 'Jeda' : 'Putar'}
                </button>
              )}
              {canControlPlayback && snap.mode === 'youtube' && (
                <button
                  type="button"
                  className="lyrics-mini-toggle"
                  onClick={onNextTrack}
                  aria-label="Lagu berikutnya"
                >
                  Next
                </button>
              )}
              <span className={`lyrics-source-badge is-${snap.mode}`}>{badgeLabel}</span>
            </div>
          </div>

          <button
            type="button"
            className="lyrics-billboard-body-btn"
            onClick={onOpenSettings}
            aria-label="Buka pengaturan lirik dan pemutar lagu"
          >
            {snap.displayLines.map((line) => (
              <span
                key={`${line.index}-${line.role}`}
                className={
                  line.role === 'current'
                    ? `lyrics-line-current ${snap.track ? 'has-track' : ''}`
                    : line.role === 'prev'
                      ? 'lyrics-line-prev'
                      : 'lyrics-line-next'
                }
              >
                {line.text}
              </span>
            ))}
          </button>

          {snap.track && durationMs > 0 ? (
            <div className="lyrics-scrub-row">
              <label htmlFor="billboard-hud-seek" className="visually-hidden">
                Geser maju atau mundur durasi lagu
              </label>
              <input
                id="billboard-hud-seek"
                type="range"
                min={0}
                max={durationMs}
                step={500}
                value={Math.min(durationMs, displayedMs)}
                style={
                  {
                    '--seek-pct': `${progressPct}%`,
                  } as React.CSSProperties
                }
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setDragState({ trackId: activeTrackId, ms: val });
                  if (snap.mode === 'manual') {
                    onSeekMs(val);
                  }
                }}
                onPointerUp={(e) => commitSeek(Number(e.currentTarget.value))}
                onPointerCancel={() => setDragState(null)}
                onKeyUp={(e) => commitSeek(Number(e.currentTarget.value))}
                onBlur={() => setDragState(null)}
                className="lyrics-scrub-range"
              />
              <span className="lyrics-time-label">
                {formatClock(displayedMs / 1000)} / {formatClock(durationMs / 1000)}
              </span>
            </div>
          ) : (
            <div className="lyrics-progress-track" aria-hidden="true">
              <div className="lyrics-progress-fill" style={{ inlineSize: '0%' }} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
