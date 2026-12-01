import type { FC } from 'react';
import { ARENA_PROPS } from '../data/catalog';
import { SCENES } from '../scenes';
import type { ArenaPropId, SceneId } from '../types/pet';
import { ModalDialog } from './ModalDialog';

interface SceneDialogProps {
  open: boolean;
  activeScene: SceneId;
  activeProps: ArenaPropId[];
  onClose: () => void;
  onSelectScene: (id: SceneId) => void;
  onToggleProp: (id: ArenaPropId) => void;
}

export const SceneDialog: FC<SceneDialogProps> = ({
  open,
  activeScene,
  activeProps,
  onClose,
  onSelectScene,
  onToggleProp,
}) => {
  const sceneList = Object.values(SCENES);
  const propList = Object.values(ARENA_PROPS);

  return (
    <ModalDialog open={open} title="Arena & Mainan" onClose={onClose}>
      <div className="dialog-info-bar">
        <span>Semua properti & lokasi siap dipakai langsung!</span>
        <strong className="info-inline">
          {activeProps.length}/{propList.length} aktif
        </strong>
      </div>

      <section aria-label="Mainan dan properti arena">
        <h2 className="section-mini-title">Mainan di Arena</h2>
        <ul className="choice-list">
          {propList.map((prop) => {
            const active = activeProps.includes(prop.id);

            return (
              <li key={prop.id} className="choice-item">
                <div className="choice-info">
                  <div className="choice-name">{prop.name}</div>
                  <p className="choice-desc">{prop.desc}</p>
                </div>
                <button
                  type="button"
                  className={`pixel-btn pixel-btn-small ${
                    active ? 'pixel-btn-active' : 'pixel-btn-primary'
                  }`}
                  aria-pressed={active}
                  onClick={() => onToggleProp(prop.id)}
                >
                  {active ? 'Terpasang' : 'Pasang'}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-label="Pilih lokasi diorama" className="adopt-box">
        <h2 className="section-mini-title">Lokasi Diorama</h2>
        <ul className="choice-list">
          {sceneList.map((scene) => {
            const active = activeScene === scene.id;

            return (
              <li key={scene.id} className="choice-item">
                <div className="choice-info">
                  <div className="room-swatch-row">
                    <span
                      className="room-swatch"
                      style={{ backgroundColor: scene.skyTop }}
                      aria-hidden="true"
                    />
                    <span
                      className="room-swatch"
                      style={{ backgroundColor: scene.floorColor }}
                      aria-hidden="true"
                    />
                    <span className="choice-name">{scene.name}</span>
                  </div>
                  <p className="choice-desc">{scene.description}</p>
                </div>
                <button
                  type="button"
                  className={`pixel-btn ${active ? 'pixel-btn-active' : 'pixel-btn-primary'}`}
                  onClick={() => {
                    onSelectScene(scene.id);
                    onClose();
                  }}
                >
                  {active ? 'Dipakai' : 'Pilih'}
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </ModalDialog>
  );
};
