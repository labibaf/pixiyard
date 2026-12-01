import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { chiptune } from './audio/chiptune';
import { AdoptDialog } from './components/AdoptDialog';
import { BillboardDialog } from './components/BillboardDialog';
import { FocusDialog } from './components/FocusDialog';
import { LyricsBillboard } from './components/LyricsBillboard';
import { PixelIcon, type IconKind } from './components/PixelIcon';
import { PlaygroundStage } from './components/PlaygroundStage';
import { SceneDialog } from './components/SceneDialog';
import { YouTubeAudioHost } from './components/YouTubeAudioHost';
import { useBillboardLyrics } from './hooks/useBillboardLyrics';
import { usePlayground } from './hooks/usePlayground';
import { SCENES } from './scenes';
import type { ToolMode } from './types/pet';
import { formatClock } from './utils/time';
import './App.css';

const GITHUB_REPO_URL =
  (import.meta.env.VITE_GITHUB_REPO_URL as string | undefined)?.trim() ||
  'https://github.com/labibaf/pixiyard';

const TOOLS: { id: ToolMode; label: string; icon: IconKind; hint: string }[] = [
  {
    id: 'hand',
    label: 'Tangan',
    icon: 'hand',
    hint: 'Klik pet untuk elus, atau drag & lempar ke rak.',
  },
  {
    id: 'whip',
    label: 'Pecut',
    icon: 'whip',
    hint: 'Ayunkan kursor atau usap/ketuk layar ke arah pet untuk langsung mecut!',
  },
  {
    id: 'ball',
    label: 'Bola',
    icon: 'ball',
    hint: 'Klik di arena untuk lempar bola pantul.',
  },
  {
    id: 'laser',
    label: 'Laser',
    icon: 'laser',
    hint: 'Gerakkan kursor atau jari di layar agar pet mengejar titik merah.',
  },
  {
    id: 'snack',
    label: 'Snack',
    icon: 'snack',
    hint: 'Klik di mana saja untuk menjatuhkan cemilan ke pet.',
  },
];

export function App() {
  const {
    save,
    focusLeft,
    focusRunning,
    bannerText,
    setBannerText,
    recordBonk,
    adoptPet,
    removePet,
    renamePet,
    equipAccessory,
    selectScene,
    toggleProp,
    startFocus,
    stopFocus,
    toggleMute,
    toggleCalmMotion,
  } = usePlayground();

  const [tool, setTool] = useState<ToolMode>('hand');
  const [adoptOpen, setAdoptOpen] = useState(false);
  const [sceneOpen, setSceneOpen] = useState(false);
  const [focusOpen, setFocusOpen] = useState(false);
  const [billboardOpen, setBillboardOpen] = useState(false);
  const [dockHidden, setDockHidden] = useState(false);
  const [dockReservePx, setDockReservePx] = useState(86);
  const [hudReservePx, setHudReservePx] = useState(92);
  const [focusedToolIdx, setFocusedToolIdx] = useState(0);

  const effectiveDockReserve = dockHidden ? 8 : dockReservePx;

  const billboard = useBillboardLyrics(billboardOpen);

  const dockRef = useRef<HTMLElement | null>(null);
  const hudTopRef = useRef<HTMLElement | null>(null);
  const toolButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const supportsFocusGroup =
    typeof HTMLElement !== 'undefined' && 'focusGroup' in HTMLElement.prototype;
  const activeSceneMeta = SCENES[save.activeScene];

  useEffect(() => {
    const dockEl = dockRef.current;
    const hudEl = hudTopRef.current;
    const measure = () => {
      if (dockEl) {
        const rect = dockEl.getBoundingClientRect();
        if (rect.height > 0) setDockReservePx(Math.ceil(rect.height));
      }
      if (hudEl) {
        const rect = hudEl.getBoundingClientRect();
        if (rect.bottom > 0) setHudReservePx(Math.ceil(rect.bottom));
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (dockEl) ro.observe(dockEl);
    if (hudEl) ro.observe(hudEl);
    return () => ro.disconnect();
  }, [dockHidden]);

  const selectTool = (nextTool: ToolMode, hint: string) => {
    chiptune.click();
    setTool(nextTool);
    setBannerText(hint);
  };

  const handleToolbarKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (supportsFocusGroup) return;
    const count = TOOLS.length;
    const isRtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIdx = (focusedToolIdx + (isRtl ? -1 : 1) + count) % count;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = (focusedToolIdx + (isRtl ? 1 : -1) + count) % count;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = count - 1;
    }
    if (nextIdx === null) return;
    e.preventDefault();
    setFocusedToolIdx(nextIdx);
    toolButtonRefs.current[nextIdx]?.focus();
  };

  return (
    <div
      className="fullscreen-root"
      data-scene={save.activeScene}
      style={
        {
          '--dock-reserve': `${effectiveDockReserve}px`,
          '--hud-reserve': `${hudReservePx}px`,
        } as React.CSSProperties
      }
    >
      <main className="fullscreen-stage-wrap">
        <PlaygroundStage
          pets={save.pets}
          sceneId={save.activeScene}
          activeProps={save.activeProps}
          tool={tool}
          focusRunning={focusRunning}
          calmMotion={save.calmMotion}
          dockReservePx={effectiveDockReserve}
          onBonk={recordBonk}
          onStatus={setBannerText}
          getBillboardSnapshot={billboard.getLiveSnapshot}
        />

        <LyricsBillboard
          visible={billboard.visible}
          sceneId={save.activeScene}
          calmMotion={save.calmMotion}
          mode={billboard.mode}
          track={billboard.track}
          isPlaying={billboard.isPlaying}
          isPlaylist={billboard.ytIsPlaylist}
          getSnapshot={billboard.getLiveSnapshot}
          onOpenSettings={() => setBillboardOpen(true)}
          onTogglePlayPause={billboard.togglePlayPause}
          onSeekMs={billboard.seekManualMs}
          onPrevTrack={billboard.prevYouTubeTrack}
          onNextTrack={billboard.nextYouTubeTrack}
        />

        <YouTubeAudioHost
          source={billboard.ytSource}
          muted={save.muted}
          onMetadata={billboard.handleYouTubeMetadata}
          onSync={billboard.handleYouTubeProgressSync}
          onError={billboard.handleYouTubeError}
          onVideoEnded={billboard.handleYouTubeEnded}
          onRegisterControls={billboard.registerYouTubeControls}
        />

        <header ref={hudTopRef} className="hud-top">
          <div className="hud-left-col">
            <div className="hud-brand-pill">
              <h1 className="brand-title">PixiYard</h1>
              <button
                type="button"
                className="hud-scene-trigger"
                onClick={() => setSceneOpen(true)}
                aria-label={`Lokasi aktif: ${activeSceneMeta.name}. Klik untuk ganti arena`}
                title={`Lokasi aktif: ${activeSceneMeta.name}`}
              >
                <PixelIcon kind="scene" size={14} />
                <span>{activeSceneMeta.name}</span>
              </button>
            </div>
            <p className="visually-hidden" aria-live="polite" aria-atomic="true">
              {bannerText}
            </p>
          </div>

          <div className="hud-right-group">
            {focusRunning && (
              <button
                type="button"
                className="focus-pill"
                onClick={() => setFocusOpen(true)}
                aria-label={`Timer fokus berjalan, sisa ${formatClock(focusLeft)}`}
              >
                <PixelIcon kind="timer" size={15} />
                <span>{formatClock(focusLeft)}</span>
              </button>
            )}

            <button
              type="button"
              className="icon-btn"
              aria-pressed={!save.muted}
              aria-label={save.muted ? 'Nyalakan semua suara' : 'Matikan semua suara'}
              title={save.muted ? 'Nyalakan suara' : 'Matikan suara'}
              onClick={toggleMute}
            >
              <PixelIcon kind={save.muted ? 'soundOff' : 'soundOn'} size={18} />
            </button>

            <button
              type="button"
              className="icon-btn"
              aria-pressed={save.calmMotion}
              aria-label={save.calmMotion ? 'Putar animasi penuh' : 'Pelankan animasi'}
              title={save.calmMotion ? 'Putar animasi penuh' : 'Pelankan animasi'}
              onClick={toggleCalmMotion}
            >
              <PixelIcon kind="motion" size={18} />
              <span className="btn-tiny-label">{save.calmMotion ? 'Play' : 'Pause'}</span>
            </button>
          </div>
        </header>

        {dockHidden ? (
          <button
            type="button"
            className="dock-reveal-btn"
            onClick={() => {
              chiptune.click();
              setDockHidden(false);
            }}
            aria-label="Tampilkan dock bawah"
          >
            Menu Dock
          </button>
        ) : (
          <nav ref={dockRef} className="hud-bottom-dock" aria-label="Alat interaksi dan menu">
            <div className="dock-bar">
              <div
                className="tool-strip"
                role="toolbar"
                aria-label="Pilih alat kursor"
                onKeyDown={handleToolbarKeyDown}
                {...({ focusgroup: 'toolbar wrap' } as Record<string, string>)}
              >
                {TOOLS.map((item, idx) => {
                  const active = tool === item.id;
                  return (
                    <button
                      key={item.id}
                      ref={(el) => {
                        toolButtonRefs.current[idx] = el;
                      }}
                      type="button"
                      tabIndex={supportsFocusGroup ? undefined : idx === focusedToolIdx ? 0 : -1}
                      className={`dock-btn ${active ? 'is-active' : ''} ${
                        item.id === 'whip' ? 'is-whip' : ''
                      }`}
                      aria-pressed={active}
                      title={item.hint}
                      onFocus={() => setFocusedToolIdx(idx)}
                      onClick={() => {
                        setFocusedToolIdx(idx);
                        selectTool(item.id, item.hint);
                      }}
                    >
                      <PixelIcon kind={item.icon} size={18} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <span role="separator" aria-orientation="vertical" className="dock-separator" />

              <div className="menu-strip">
                <button
                  type="button"
                  className="dock-btn dock-menu-btn"
                  onClick={() => setAdoptOpen(true)}
                >
                  <PixelIcon kind="adopt" size={18} />
                  <span>Skuad ({save.pets.length})</span>
                </button>

                <button
                  type="button"
                  className="dock-btn dock-menu-btn"
                  onClick={() => setSceneOpen(true)}
                >
                  <PixelIcon kind="scene" size={18} />
                  <span>Arena</span>
                </button>

                <button
                  type="button"
                  className={`dock-btn dock-menu-btn ${focusRunning ? 'is-active' : ''}`}
                  onClick={() => setFocusOpen(true)}
                >
                  <PixelIcon kind="timer" size={18} />
                  <span>Fokus</span>
                </button>

                <button
                  type="button"
                  className={`dock-btn dock-menu-btn ${
                    billboard.visible && billboard.isPlaying ? 'is-active' : ''
                  }`}
                  onClick={() => setBillboardOpen(true)}
                >
                  <PixelIcon kind="lyrics" size={18} />
                  <span>Lirik</span>
                </button>

                <button
                  type="button"
                  className="dock-btn dock-hide-btn"
                  onClick={() => {
                    chiptune.click();
                    setDockHidden(true);
                  }}
                  aria-label="Sembunyikan dock bawah"
                >
                  <span className="dock-hide-glyph" aria-hidden="true">
                    ▼
                  </span>
                  <span>Tutup</span>
                </button>
              </div>

              <span role="separator" aria-orientation="vertical" className="dock-separator" />

              <div className="dock-social-strip">
                <a
                  href={GITHUB_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="dock-btn dock-github-btn"
                  aria-label="Buka repositori GitHub PixiYard"
                >
                  <PixelIcon kind="github" size={18} />
                  <span>GitHub</span>
                </a>
              </div>
            </div>
          </nav>
        )}
      </main>

      <AdoptDialog
        open={adoptOpen}
        pets={save.pets}
        onClose={() => setAdoptOpen(false)}
        onAdopt={adoptPet}
        onRemove={removePet}
        onRename={renamePet}
        onEquipAccessory={equipAccessory}
      />

      <SceneDialog
        open={sceneOpen}
        activeScene={save.activeScene}
        activeProps={save.activeProps}
        onClose={() => setSceneOpen(false)}
        onSelectScene={selectScene}
        onToggleProp={toggleProp}
      />

      <FocusDialog
        open={focusOpen}
        running={focusRunning}
        secondsLeft={focusLeft}
        onClose={() => setFocusOpen(false)}
        onStart={startFocus}
        onStop={stopFocus}
      />

      <BillboardDialog
        open={billboardOpen}
        visible={billboard.visible}
        mode={billboard.mode}
        track={billboard.track}
        isPlaying={billboard.isPlaying}
        progressMs={billboard.uiProgressMs}
        customYouTubeKey={billboard.customYouTubeKey}
        hasDefaultYouTubeKey={billboard.hasDefaultYouTubeKey}
        effectiveYouTubeKey={billboard.effectiveYouTubeKey}
        ytActive={Boolean(billboard.ytSource)}
        ytIsPlaylist={billboard.ytIsPlaylist}
        ytPlaylistInfo={billboard.ytPlaylistInfo}
        ytShuffle={billboard.ytShuffle}
        ytError={billboard.ytError}
        onClose={() => setBillboardOpen(false)}
        onToggleVisible={billboard.toggleVisible}
        onSetCustomYouTubeKey={billboard.setCustomYouTubeKey}
        onSelectTrack={billboard.selectSearchTrack}
        onAttachLyricsToYouTube={billboard.attachLyricsToYouTube}
        onPlayYouTube={billboard.playYouTubeInput}
        onStopYouTube={billboard.stopYouTube}
        onNextYouTubeTrack={billboard.nextYouTubeTrack}
        onPrevYouTubeTrack={billboard.prevYouTubeTrack}
        onToggleYouTubeShuffle={billboard.toggleYouTubeShuffle}
        onApplyCustomLrc={billboard.applyCustomLrc}
        onTogglePlayPause={billboard.togglePlayPause}
        onSeekMs={billboard.seekManualMs}
      />
    </div>
  );
}

export default App;
