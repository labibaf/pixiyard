import { useState, type FC, type FormEvent } from 'react';
import { ACCESSORY_CATALOG, SPECIES_CATALOG } from '../data/catalog';
import type { AccessoryId, PetSpecies, SavedPet } from '../types/pet';
import { ModalDialog } from './ModalDialog';

interface AdoptDialogProps {
  open: boolean;
  pets: SavedPet[];
  onClose: () => void;
  onAdopt: (name: string, species: PetSpecies, variant: number) => boolean;
  onRemove: (petId: string) => void;
  onRename: (petId: string, nextName: string) => boolean;
  onEquipAccessory: (petId: string, accessory: AccessoryId) => void;
}

export const AdoptDialog: FC<AdoptDialogProps> = ({
  open,
  pets,
  onClose,
  onAdopt,
  onRemove,
  onRename,
  onEquipAccessory,
}) => {
  const [selectedSpecies, setSelectedSpecies] = useState<PetSpecies>('shiba');
  const [variant, setVariant] = useState<number>(0);
  const [nameInput, setNameInput] = useState<string>('');
  const [editingPetId, setEditingPetId] = useState<string | null>(null);
  const [renamingPetId, setRenamingPetId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState<string>('');
  const [dialogFeedback, setDialogFeedback] = useState<string>('');

  const speciesList = Object.values(SPECIES_CATALOG);
  const accessoryList = Object.values(ACCESSORY_CATALOG);
  const chosenInfo = SPECIES_CATALOG[selectedSpecies];
  const isFull = pets.length >= 6;

  const handleAdopt = (e: FormEvent) => {
    e.preventDefault();
    if (isFull) {
      setDialogFeedback('Playground sudah penuh (6/6 pet). Lepas satu pet dulu kalau mau ganti.');
      return;
    }
    const adoptedName = nameInput.trim() || chosenInfo.label;
    const ok = onAdopt(adoptedName, selectedSpecies, variant);
    if (ok) {
      setNameInput('');
      setDialogFeedback(`${adoptedName} berhasil diadopsi!`);
    }
  };

  return (
    <ModalDialog
      open={open}
      title="Skuad Pet & Aksesoris"
      onClose={() => {
        setDialogFeedback('');
        onClose();
      }}
    >
      <div className="dialog-info-bar">
        <span>Semua pet & aksesoris terbuka bebas</span>
        <strong className="info-inline">{pets.length}/6 slot</strong>
      </div>

      {dialogFeedback && (
        <p className="dialog-feedback" role="status">
          {dialogFeedback}
        </p>
      )}

      <section aria-label="Daftar pet aktif">
        <h2 className="section-mini-title">Pet di Playground</h2>
        <ul className="choice-list">
          {pets.map((pet) => {
            const info = SPECIES_CATALOG[pet.species];
            const varInfo = info.variants[pet.variant] ?? info.variants[0];
            const isEditing = editingPetId === pet.id;

            return (
              <li key={pet.id} className="pet-manage-card">
                <div className="pet-manage-top">
                  <div className="choice-info">
                    <div className="room-swatch-row">
                      <span
                        className="room-swatch"
                        style={{ backgroundColor: varInfo.primary }}
                        aria-hidden="true"
                      />
                      <span className="choice-name">{pet.name}</span>
                      <span className="pet-kind-tag">
                        {info.label}
                        {info.canFly ? ' · Terbang' : ''}
                      </span>
                    </div>
                    <p className="choice-desc">
                      Aksesoris: {ACCESSORY_CATALOG[pet.accessory].name}
                    </p>
                  </div>

                  <div className="pet-manage-btns">
                    <button
                      type="button"
                      className="pixel-btn pixel-btn-small"
                      aria-expanded={renamingPetId === pet.id}
                      onClick={() => {
                        if (renamingPetId === pet.id) {
                          setRenamingPetId(null);
                        } else {
                          setRenamingPetId(pet.id);
                          setRenameDraft(pet.name);
                          setEditingPetId(null);
                        }
                      }}
                    >
                      {renamingPetId === pet.id ? 'Batal' : 'Nama'}
                    </button>
                    <button
                      type="button"
                      className="pixel-btn pixel-btn-small"
                      aria-expanded={isEditing}
                      onClick={() => {
                        setRenamingPetId(null);
                        setEditingPetId(isEditing ? null : pet.id);
                      }}
                    >
                      {isEditing ? 'Tutup' : 'Topi'}
                    </button>
                    <button
                      type="button"
                      className="pixel-btn pixel-btn-small pixel-btn-danger"
                      aria-disabled={pets.length <= 1}
                      onClick={() => {
                        if (pets.length <= 1) {
                          setDialogFeedback('Minimal harus tersisa 1 pet aktif di playground.');
                          return;
                        }
                        if (editingPetId === pet.id) setEditingPetId(null);
                        if (renamingPetId === pet.id) setRenamingPetId(null);
                        setDialogFeedback('');
                        onRemove(pet.id);
                      }}
                    >
                      Lepas
                    </button>
                  </div>
                </div>

                {renamingPetId === pet.id && (
                  <form
                    className="hatch-input-row"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const ok = onRename(pet.id, renameDraft);
                      if (!ok) {
                        setDialogFeedback('Nama pet tidak boleh kosong.');
                        return;
                      }
                      setDialogFeedback(`Nama pet berhasil diubah jadi ${renameDraft.trim().slice(0, 14)}!`);
                      setRenamingPetId(null);
                    }}
                  >
                    <label htmlFor={`rename-${pet.id}`} className="visually-hidden">
                      Ubah nama {pet.name}
                    </label>
                    <input
                      id={`rename-${pet.id}`}
                      type="text"
                      maxLength={14}
                      value={renameDraft}
                      onChange={(e) => setRenameDraft(e.target.value)}
                      placeholder="Ketik nama baru..."
                      className="pixel-input"
                    />
                    <button type="submit" className="pixel-btn pixel-btn-small pixel-btn-primary">
                      Simpan
                    </button>
                  </form>
                )}

                {isEditing && (
                  <div className="acc-grid">
                    {accessoryList.map((acc) => {
                      const equipped = pet.accessory === acc.id;
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          className={`acc-btn ${equipped ? 'is-equipped' : ''}`}
                          onClick={() => {
                            setDialogFeedback('');
                            onEquipAccessory(pet.id, acc.id);
                          }}
                        >
                          <span>{acc.name}</span>
                          <span className="acc-price">{equipped ? 'Dipakai' : 'Pakai'}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-label="Adopsi pet baru" className="adopt-box">
        <h2 className="section-mini-title">Adopsi Pet Baru</h2>
        <form onSubmit={handleAdopt} className="adopt-form">
          <div className="species-grid">
            {speciesList.map((sp) => (
              <button
                key={sp.id}
                type="button"
                className={`species-card ${selectedSpecies === sp.id ? 'is-selected' : ''}`}
                onClick={() => {
                  setSelectedSpecies(sp.id);
                  setVariant(0);
                }}
              >
                <span className="species-name">{sp.label}</span>
                <span className="species-cost">{sp.canFly ? 'Terbang' : 'Darat'}</span>
              </button>
            ))}
          </div>

          <p className="choice-desc">{chosenInfo.tagline}</p>

          <div className="variant-row">
            {chosenInfo.variants.map((v, idx) => (
              <button
                key={v.name}
                type="button"
                className={`preset-chip ${variant === idx ? 'is-selected' : ''}`}
                onClick={() => setVariant(idx)}
              >
                <span
                  className="inline-dot"
                  style={{ backgroundColor: v.primary }}
                  aria-hidden="true"
                />
                {v.name}
              </button>
            ))}
          </div>

          <div className="hatch-input-row">
            <label htmlFor="adopt-name-input" className="visually-hidden">
              Nama pet baru
            </label>
            <input
              id="adopt-name-input"
              type="text"
              maxLength={14}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder={`Nama (default: ${chosenInfo.label})`}
              className="pixel-input"
            />
            <button
              type="submit"
              className="pixel-btn pixel-btn-primary"
              aria-disabled={isFull}
            >
              {isFull ? 'Penuh (6/6)' : 'Adopsi Pet'}
            </button>
          </div>
        </form>
      </section>
    </ModalDialog>
  );
};
