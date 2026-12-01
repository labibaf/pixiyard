import { useEffect, useRef, useState, type FC, type FormEvent } from 'react';
import { searchLyrics } from '../services/lrclib';
import { searchYouTubeWithApiKey } from '../services/youtube';
import type {
  BillboardSourceMode,
  LrclibSearchResult,
  TrackInfo,
  YouTubeSearchResult,
} from '../types/lyrics';
import { formatClock } from '../utils/time';
import { ModalDialog } from './ModalDialog';
import { PixelIcon } from './PixelIcon';

interface BillboardDialogProps {
  open: boolean;
  visible: boolean;
  mode: BillboardSourceMode;
  track: TrackInfo | null;
  isPlaying: boolean;
  progressMs: number;
  customYouTubeKey: string;
  hasDefaultYouTubeKey: boolean;
  effectiveYouTubeKey: string;
  ytActive: boolean;
  ytIsPlaylist: boolean;
  ytPlaylistInfo: { index: number; total: number } | null;
  ytShuffle: boolean;
  ytError: string;
  onClose: () => void;
  onToggleVisible: () => void;
  onSetCustomYouTubeKey: (val: string) => void;
  onSelectTrack: (item: LrclibSearchResult) => void;
  onAttachLyricsToYouTube: (item: LrclibSearchResult) => void;
  onPlayYouTube: (
    urlOrId: string,
    labelTitle?: string,
    labelArtist?: string,
    upNextList?: YouTubeSearchResult[]
  ) => boolean;
  onStopYouTube: () => void;
  onNextYouTubeTrack: () => void;
  onPrevYouTubeTrack: () => void;
  onToggleYouTubeShuffle: () => void;
  onApplyCustomLrc: (title: string, artist: string, rawText: string) => void;
  onTogglePlayPause: () => void;
  onSeekMs: (ms: number) => void;
}

const QUICK_QUERIES = [
  'Hindia Evaluasi',
  'Tulus Hati-Hati di Jalan',
  'NIKI Lowkey',
];

export const BillboardDialog: FC<BillboardDialogProps> = ({
  open,
  visible,
  mode,
  track,
  isPlaying,
  progressMs,
  customYouTubeKey,
  hasDefaultYouTubeKey,
  effectiveYouTubeKey,
  ytActive,
  ytIsPlaylist,
  ytPlaylistInfo,
  ytShuffle,
  ytError,
  onClose,
  onToggleVisible,
  onSetCustomYouTubeKey,
  onSelectTrack,
  onAttachLyricsToYouTube,
  onPlayYouTube,
  onStopYouTube,
  onNextYouTubeTrack,
  onPrevYouTubeTrack,
  onToggleYouTubeShuffle,
  onApplyCustomLrc,
  onTogglePlayPause,
  onSeekMs,
}) => {
  const [ytInput, setYtInput] = useState('');
  const [ytSearchQuery, setYtSearchQuery] = useState('');
  const [ytSearching, setYtSearching] = useState(false);
  const [ytResults, setYtResults] = useState<YouTubeSearchResult[]>([]);

  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [results, setResults] = useState<LrclibSearchResult[]>([]);

  const [customTitle, setCustomTitle] = useState('');
  const [customArtist, setCustomArtist] = useState('');
  const [customLrcText, setCustomLrcText] = useState('');
  const [localError, setLocalError] = useState('');
  const ytAbortRef = useRef<AbortController | null>(null);
  const lrcAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (open) return;
    ytAbortRef.current?.abort();
    lrcAbortRef.current?.abort();
  }, [open]);

  const handleYouTubePlaySubmit = (e: FormEvent) => {
    e.preventDefault();
    setLocalError('');
    const ok = onPlayYouTube(ytInput);
    if (ok) {
      setYtInput('');
    }
  };

  const handleYouTubeSearchSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!effectiveYouTubeKey) {
      setLocalError('Isi YouTube Data API Key dulu untuk cari lagu berdasarkan kata kunci.');
      return;
    }
    if (!ytSearchQuery.trim()) return;
    ytAbortRef.current?.abort();
    const controller = new AbortController();
    ytAbortRef.current = controller;
    setYtSearching(true);
    setLocalError('');
    try {
      const items = await searchYouTubeWithApiKey(
        ytSearchQuery,
        effectiveYouTubeKey,
        controller.signal
      );
      setYtResults(items);
      if (items.length === 0) {
        setLocalError('Tidak ada hasil video musik untuk kata kunci tersebut.');
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setLocalError((err as Error).message || 'Gagal mencari video YouTube.');
      }
    } finally {
      if (ytAbortRef.current === controller) {
        setYtSearching(false);
      }
    }
  };

  const runSearch = async (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    lrcAbortRef.current?.abort();
    const controller = new AbortController();
    lrcAbortRef.current = controller;
    setSearching(true);
    setSearchError('');
    try {
      const found = await searchLyrics(clean, controller.signal);
      setResults(found);
      if (found.length === 0) {
        setSearchError('Lirik tidak ditemukan di LRCLIB. Coba kata kunci judul + artis lain.');
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setSearchError('Gagal menghubungi LRCLIB. Cek koneksi internetmu ya.');
      }
    } finally {
      if (lrcAbortRef.current === controller) {
        setSearching(false);
      }
    }
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runSearch(query);
  };

  const handleCustomSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customLrcText.trim()) {
      setLocalError('Tempel lirik atau baris teks LRC terlebih dahulu.');
      return;
    }
    setLocalError('');
    onApplyCustomLrc(customTitle, customArtist, customLrcText);
  };

  return (
    <ModalDialog
      open={open}
      title="Papan Reklame Lirik"
      onClose={() => {
        setLocalError('');
        onClose();
      }}
    >
      <div className="dialog-info-bar">
        <span className="info-inline">
          <PixelIcon kind="lyrics" size={16} /> Papan Reklame di Arena
        </span>
        <button
          type="button"
          className={`pixel-btn pixel-btn-small ${visible ? 'pixel-btn-active' : 'pixel-btn-primary'}`}
          aria-pressed={visible}
          onClick={onToggleVisible}
        >
          {visible ? 'Terpasang' : 'Sembunyi'}
        </button>
      </div>

      {(ytError || searchError || localError) && (
        <p className="dialog-feedback" role="status">
          {ytError || searchError || localError}
        </p>
      )}

      {track && (
        <section className="choice-item billboard-now-card" aria-label="Lagu yang sedang tampil">
          <div className="billboard-now-top">
            <div className="choice-info">
              <div className="room-swatch-row">
                <span className="choice-name">{track.title}</span>
                <span className="pet-kind-tag">
                  {mode === 'youtube'
                    ? ytIsPlaylist
                      ? ytPlaylistInfo && ytPlaylistInfo.total > 0
                        ? `Playlist ${ytPlaylistInfo.index + 1}/${ytPlaylistInfo.total}`
                        : 'YouTube Playlist'
                      : 'YouTube Audio'
                    : track.synced
                    ? 'LRCLIB Synced'
                    : 'Teks'}
                </span>
              </div>
              <p className="choice-desc">
                {track.artist} ({formatClock(progressMs / 1000)} / {formatClock(track.durationMs / 1000)})
              </p>
            </div>

            {mode === 'manual' || mode === 'youtube' ? (
              <div className="pet-manage-btns">
                {mode === 'youtube' && ytIsPlaylist && (
                  <button
                    type="button"
                    className="pixel-btn pixel-btn-small"
                    onClick={onPrevYouTubeTrack}
                  >
                    Prev
                  </button>
                )}
                <button
                  type="button"
                  className="pixel-btn pixel-btn-small pixel-btn-primary"
                  onClick={onTogglePlayPause}
                >
                  {isPlaying ? 'Jeda' : 'Putar'}
                </button>
                {mode === 'youtube' && (
                  <button
                    type="button"
                    className="pixel-btn pixel-btn-small"
                    onClick={onNextYouTubeTrack}
                  >
                    Next
                  </button>
                )}
                {mode === 'youtube' && ytIsPlaylist ? (
                  <button
                    type="button"
                    className={`pixel-btn pixel-btn-small ${ytShuffle ? 'pixel-btn-active' : ''}`}
                    aria-pressed={ytShuffle}
                    onClick={onToggleYouTubeShuffle}
                  >
                    Acak
                  </button>
                ) : (
                  <button
                    type="button"
                    className="pixel-btn pixel-btn-small"
                    onClick={() => onSeekMs(0)}
                  >
                    Ulang
                  </button>
                )}
                {mode === 'youtube' && (
                  <button
                    type="button"
                    className="pixel-btn pixel-btn-small pixel-btn-danger"
                    onClick={onStopYouTube}
                  >
                    Stop YT
                  </button>
                )}
              </div>
            ) : (
              <span className="pet-kind-tag">{isPlaying ? 'Memutar' : 'Dijeda'}</span>
            )}
          </div>

          {(mode === 'manual' || mode === 'youtube') && (
            <div className="billboard-scrub-row">
              <label htmlFor="billboard-seek" className="visually-hidden">
                Posisi detik lagu
              </label>
              <input
                id="billboard-seek"
                type="range"
                min={0}
                max={track.durationMs}
                step={500}
                value={Math.min(track.durationMs, progressMs)}
                onChange={(e) => onSeekMs(Number(e.target.value))}
                className="billboard-range"
              />
            </div>
          )}
        </section>
      )}

      <section aria-label="Putar lagu dari YouTube atau YouTube Music" className="adopt-box">
        <h2 className="section-mini-title">Putar Lagu / Playlist YouTube & YouTube Music</h2>
        <p className="choice-desc">
          Tempel link lagu atau <strong>link playlist</strong> dari <code>music.youtube.com</code>{' '}
          atau <code>youtube.com</code>. Playlist otomatis muter lanjut lagu berikutnya & lirik
          LRCLIB ikut berganti otomatis!
        </p>
        <form onSubmit={handleYouTubePlaySubmit} className="hatch-input-row billboard-quick-row">
          <label htmlFor="yt-url-input" className="visually-hidden">
            Link lagu atau playlist YouTube Music
          </label>
          <input
            id="yt-url-input"
            type="text"
            value={ytInput}
            onChange={(e) => setYtInput(e.target.value)}
            placeholder="Link lagu atau playlist (https://music.youtube.com/playlist?list=...)"
            className="pixel-input"
          />
          <button type="submit" className="pixel-btn pixel-btn-primary">
            Putar
          </button>
        </form>

        <details className="billboard-details">
          <summary className="billboard-summary">
            Cari lagu YouTube pakai kata kunci (opsional YouTube API Key gratis)
          </summary>
          <div className="adopt-form billboard-custom-form">
            {!hasDefaultYouTubeKey && (
              <div>
                <label htmlFor="yt-apikey-input" className="acc-price">
                  YouTube Data API v3 Key (gratis di Google Cloud Console):
                </label>
                <input
                  id="yt-apikey-input"
                  type="text"
                  value={customYouTubeKey}
                  onChange={(e) => onSetCustomYouTubeKey(e.target.value)}
                  placeholder="Tempel API Key YouTube v3..."
                  className="pixel-input"
                />
              </div>
            )}
            <form onSubmit={handleYouTubeSearchSubmit} className="hatch-input-row">
              <label htmlFor="yt-search-input" className="visually-hidden">
                Kata kunci pencarian YouTube
              </label>
              <input
                id="yt-search-input"
                type="text"
                value={ytSearchQuery}
                onChange={(e) => setYtSearchQuery(e.target.value)}
                placeholder="Cari lagu di YouTube..."
                className="pixel-input"
              />
              <button type="submit" className="pixel-btn pixel-btn-primary" disabled={ytSearching}>
                {ytSearching ? 'Cari...' : 'Cari YT'}
              </button>
            </form>
            {ytResults.length > 0 && (
              <ul className="choice-list billboard-results">
                {ytResults.map((vid, idx) => (
                  <li key={vid.videoId} className="choice-item">
                    <div className="choice-info">
                      <span className="choice-name">{vid.title}</span>
                      <p className="choice-desc">{vid.channelTitle}</p>
                    </div>
                    <button
                      type="button"
                      className="pixel-btn pixel-btn-small pixel-btn-primary"
                      onClick={() => {
                        const upNext = [...ytResults.slice(idx + 1), ...ytResults.slice(0, idx)];
                        onPlayYouTube(vid.videoId, vid.title, vid.channelTitle, upNext);
                      }}
                    >
                      Putar
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </details>
      </section>

      <section aria-label="Cari lirik tanpa login" className="adopt-box">
        <h2 className="section-mini-title">Cari Lirik Lagu (Langsung Jalan via LRCLIB)</h2>
        <form onSubmit={handleSearchSubmit} className="hatch-input-row">
          <label htmlFor="billboard-search-input" className="visually-hidden">
            Cari judul lagu atau artis
          </label>
          <input
            id="billboard-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ketik judul lagu atau artis..."
            className="pixel-input"
          />
          <button type="submit" className="pixel-btn pixel-btn-primary" disabled={searching}>
            {searching ? 'Mencari...' : 'Cari'}
          </button>
        </form>

        <div className="variant-row billboard-quick-row">
          {QUICK_QUERIES.map((q) => (
            <button
              key={q}
              type="button"
              className="preset-chip"
              onClick={() => {
                setQuery(q);
                void runSearch(q);
              }}
            >
              {q}
            </button>
          ))}
        </div>

        {results.length > 0 && (
          <ul className="choice-list billboard-results">
            {results.map((item) => (
              <li key={item.id} className="choice-item">
                <div className="choice-info">
                  <div className="room-swatch-row">
                    <span className="choice-name">{item.trackName}</span>
                    <span className="pet-kind-tag">{item.syncedLyrics ? 'Synced' : 'Teks'}</span>
                  </div>
                  <p className="choice-desc">
                    {item.artistName} ({formatClock((item.duration || 180))})
                  </p>
                </div>
                <div className="pet-manage-btns">
                  {ytActive && mode === 'youtube' && (
                    <button
                      type="button"
                      className="pixel-btn pixel-btn-small pixel-btn-active"
                      onClick={() => onAttachLyricsToYouTube(item)}
                    >
                      Sinkron YT
                    </button>
                  )}
                  <button
                    type="button"
                    className="pixel-btn pixel-btn-small pixel-btn-primary"
                    onClick={() => onSelectTrack(item)}
                  >
                    Tampilkan
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <details className="billboard-details">
          <summary className="billboard-summary">Atau tempel lirik .lrc / teks sendiri</summary>
          <form onSubmit={handleCustomSubmit} className="adopt-form billboard-custom-form">
            <div className="hatch-input-row">
              <label htmlFor="custom-song-title" className="visually-hidden">
                Judul lagu
              </label>
              <input
                id="custom-song-title"
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="Judul lagu"
                className="pixel-input"
              />
              <label htmlFor="custom-song-artist" className="visually-hidden">
                Nama artis
              </label>
              <input
                id="custom-song-artist"
                type="text"
                value={customArtist}
                onChange={(e) => setCustomArtist(e.target.value)}
                placeholder="Artis"
                className="pixel-input"
              />
            </div>
            <label htmlFor="custom-lrc-textarea" className="visually-hidden">
              Isi lirik atau format LRC
            </label>
            <textarea
              id="custom-lrc-textarea"
              rows={3}
              value={customLrcText}
              onChange={(e) => setCustomLrcText(e.target.value)}
              placeholder="[00:12.00] Baris lirik pertama&#10;[00:17.50] Baris lirik kedua"
              className="pixel-input billboard-textarea"
            />
            <button type="submit" className="pixel-btn pixel-btn-small pixel-btn-primary">
              Putar di Papan Reklame
            </button>
          </form>
        </details>
      </section>
    </ModalDialog>
  );
};
