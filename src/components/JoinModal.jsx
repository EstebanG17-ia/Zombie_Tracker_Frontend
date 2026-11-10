import { useState } from "react";
import Modal from "./Modal";

// Si recibe `lobby`, pide solo la contraseña de ese lobby privado.
// Si no, permite unirse escribiendo el código (o nombre) del lobby.
function JoinModal({ lobby, onClose, onJoin }) {
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!lobby && !code.trim()) {
      setError("Escribe el código o el nombre del lobby.");
      return;
    }

    setSubmitting(true);
    setError("");

    // El servidor valida el código, la contraseña y que haya lugar
    const result = await onJoin({ lobby, code: code.trim(), password });

    if (!result.success) {
      setError(result.message);
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title={lobby ? "Lobby privado" : "Unirse a un lobby"}
      subtitle={
        lobby
          ? `Ingresa la contraseña de "${lobby.name}"`
          : "Escribe el código del lobby al que quieres entrar"
      }
      onClose={onClose}
    >
      <form className="modal-form" onSubmit={handleSubmit}>
        {!lobby && (
          <>
            <label htmlFor="join-code">Código del lobby</label>
            <input
              id="join-code"
              type="text"
              placeholder="Ej. DA-1001"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              autoFocus
            />
          </>
        )}

        <label htmlFor="join-password">
          Contraseña {!lobby && <span className="modal-optional">(solo lobbies privados)</span>}
        </label>
        <input
          id="join-password"
          type="password"
          placeholder="••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoFocus={!!lobby}
        />

        {error && <p className="modal-error">{error}</p>}

        <div className="modal-actions">
          <button type="button" className="modal-btn secondary" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="modal-btn primary" disabled={submitting}>
            {submitting ? "Entrando..." : "Unirse"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default JoinModal;
