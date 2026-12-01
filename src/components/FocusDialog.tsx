import type { FC } from 'react';
import { formatClock } from '../utils/time';
import { ModalDialog } from './ModalDialog';

interface FocusDialogProps {
  open: boolean;
  running: boolean;
  secondsLeft: number;
  onClose: () => void;
  onStart: (minutes: number) => void;
  onStop: () => void;
}

export const FocusDialog: FC<FocusDialogProps> = ({
  open,
  running,
  secondsLeft,
  onClose,
  onStart,
  onStop,
}) => {
  const presets = [
    { mins: 1, label: '1 Menit (Tes)', desc: 'Cek cepat mode fokus bareng pet.' },
    { mins: 15, label: '15 Menit', desc: 'Sprint singkat buat beresin 1 task.' },
    { mins: 25, label: '25 Menit (Pomodoro)', desc: 'Durasi klasik kerja fokus tanpa distraksi.' },
    { mins: 50, label: '50 Menit (Deep Work)', desc: 'Sesi coding panjang bareng semua pet.' },
  ];

  return (
    <ModalDialog open={open} title="Coder's Companion Mode" onClose={onClose}>
      <p className="choice-desc">
        Nyalakan timer fokus saat kamu lagi ngoding atau nugas. Semua pet bakal ikut duduk
        membuka laptop mini dan menyemangati kamu sampai timer selesai!
      </p>

      {running ? (
        <div className="focus-running-box">
          <div className="focus-big-clock">{formatClock(secondsLeft)}</div>
          <p className="choice-desc">Sesi fokus sedang berjalan. Jangan tutup tab ini ya.</p>
          <button
            type="button"
            className="pixel-btn pixel-btn-danger"
            onClick={() => {
              onStop();
              onClose();
            }}
          >
            Hentikan Timer
          </button>
        </div>
      ) : (
        <ul className="choice-list">
          {presets.map((p) => (
            <li key={p.mins} className="choice-item">
              <div className="choice-info">
                <div className="choice-name">{p.label}</div>
                <p className="choice-desc">{p.desc}</p>
              </div>
              <button
                type="button"
                className="pixel-btn pixel-btn-primary"
                onClick={() => {
                  onStart(p.mins);
                  onClose();
                }}
              >
                Mulai
              </button>
            </li>
          ))}
        </ul>
      )}
    </ModalDialog>
  );
};
