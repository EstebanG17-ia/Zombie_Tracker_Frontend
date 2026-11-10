import { useState } from "react";
import Modal from "./Modal";

function CreateLobbyModal({ options, onClose, onCreate }) {
  const [name, setName] = useState("");
  const [game, setGame] = useState(options.game[0]);
  const [mode, setMode] = useState(options.mode[0]);
  const [platform, setPlatform] = useState(options.platform[0]);
  const [maxPlayers, setMaxPlayers] = useState(4);
  const [isPrivate, setIsPrivate] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("Ponle un nombre a tu lobby.");
      return;
    }

    if (isPrivate && password.trim().length < 4) {
      setError("La contraseña debe tener al menos 4 caracteres.");
      return;
    }

    setSubmitting(true);
    setError("");

    const result = await onCreate({
      name: name.trim(),
      game,
      mode,
      platform,
      maxPlayers: Number(maxPlayers),
      private: isPrivate,
      password: isPrivate ? password.trim() : "",
    });

    // Si salió bien, el modal se cierra desde el Dashboard
    if (!result.success) {
      setError(result.message);
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title="Crear lobby"
      subtitle="Configura tu partida y espera a tus compañeros"
      onClose={onClose}
    >
      <form className="modal-form" onSubmit={handleSubmit}>
        <label htmlFor="lobby-name">Nombre del lobby</label>
        <input
          id="lobby-name"
          type="text"
          maxLength={30}
          placeholder="Ej. Round 30 sin perks"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
        />

        <div className="modal-row">
          <div>
            <label htmlFor="lobby-game">Juego</label>
            <select id="lobby-game" value={game} onChange={(e) => setGame(e.target.value)}>
              {options.game.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="lobby-mode">Modo</label>
            <select id="lobby-mode" value={mode} onChange={(e) => setMode(e.target.value)}>
              {options.mode.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="modal-row">
          <div>
            <label htmlFor="lobby-platform">Plataforma</label>
            <select
              id="lobby-platform"
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
            >
              {options.platform.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="lobby-max">Jugadores máximos</label>
            <select
              id="lobby-max"
              value={maxPlayers}
              onChange={(e) => setMaxPlayers(e.target.value)}
            >
              {[2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </div>

        <label className="modal-check">
          <input
            type="checkbox"
            checked={isPrivate}
            onChange={(e) => setIsPrivate(e.target.checked)}
          />
          <span>Lobby privado (requiere contraseña)</span>
        </label>

        {isPrivate && (
          <>
            <label htmlFor="lobby-password">Contraseña</label>
            <input
              id="lobby-password"
              type="text"
              placeholder="Mínimo 4 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </>
        )}

        {error && <p className="modal-error">{error}</p>}

        <div className="modal-actions">
          <button type="button" className="modal-btn secondary" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="modal-btn primary" disabled={submitting}>
            {submitting ? "Creando..." : "Crear lobby"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default CreateLobbyModal;
