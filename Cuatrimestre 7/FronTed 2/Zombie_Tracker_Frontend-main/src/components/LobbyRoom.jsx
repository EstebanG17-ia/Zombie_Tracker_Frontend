import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  Crown,
  Gamepad2,
  Hash,
  Layers3,
  LockKeyhole,
  LogOut,
  Monitor,
  UserRound,
  UsersRound,
} from "lucide-react";

const COUNTDOWN_SECONDS = 5;

// Arma la lista de integrantes a partir de lo que manda el servidor.
// Si el servidor aún no manda `members`, se muestran solo los que se conocen
// (anfitrión y el jugador actual) y el resto como "jugador conectado".
function buildMembers(lobby, user) {
  if (Array.isArray(lobby.members) && lobby.members.length > 0) {
    return lobby.members.map((m) => {
      const username = typeof m === "string" ? m : m.username || m.name;
      return {
        username,
        ready: typeof m === "object" ? !!m.ready : false,
        isHost: typeof m === "object" && m.isHost !== undefined
          ? !!m.isHost
          : username === lobby.host,
      };
    });
  }

  const known = [{ username: lobby.host, ready: false, isHost: true }];
  if (user.username !== lobby.host) {
    known.push({ username: user.username, ready: false, isHost: false });
  }

  const unknown = Math.max(0, lobby.players - known.length);
  for (let i = 0; i < unknown; i += 1) {
    known.push({ username: `Jugador ${known.length + 1}`, ready: false, isHost: false, anonymous: true });
  }
  return known;
}

function LobbyRoom({ lobby, user, onReady, onLeave, onBack }) {
  const [localReady, setLocalReady] = useState(false);
  const [sending, setSending] = useState(false);
  const [countdown, setCountdown] = useState(null); // null | número de segundos
  const [started, setStarted] = useState(false);

  // ¿El servidor ya guarda el estado "listo" de cada jugador?
  const synced =
    Array.isArray(lobby.members) &&
    lobby.members.some((m) => typeof m === "object" && "ready" in m);

  const members = useMemo(() => {
    const list = buildMembers(lobby, user);
    // Sin sincronización con el servidor solo se conoce el "listo" propio
    return synced
      ? list
      : list.map((m) => (m.username === user.username ? { ...m, ready: localReady } : m));
  }, [lobby, user, synced, localReady]);

  const me = members.find((m) => m.username === user.username);
  const myReady = !!me?.ready;

  const slots = Math.max(lobby.maxPlayers - members.length, 0);
  const readyCount = members.filter((m) => m.ready).length;
  const allReady = members.length > 0 && readyCount === members.length;
  const progress = members.length ? (readyCount / members.length) * 100 : 0;

  // Cuenta regresiva cuando todos están listos; se cancela si alguien se quita el "listo"
  useEffect(() => {
    if (!allReady) {
      setCountdown(null);
      setStarted(false);
      return undefined;
    }

    setCountdown(COUNTDOWN_SECONDS);
    const timer = setInterval(() => {
      setCountdown((current) => {
        if (current === null) return current;
        if (current <= 1) {
          clearInterval(timer);
          setStarted(true);
          return 0;
        }
        return current - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [allReady]);

  const toggleReady = async () => {
    if (sending || started) return;
    setSending(true);
    const next = !myReady;
    const result = await onReady(lobby, next);
    if (result === "local") setLocalReady(next);
    setSending(false);
  };

  const info = [
    { icon: Gamepad2, label: "JUEGO", value: lobby.game },
    { icon: Layers3, label: "MODO", value: lobby.mode },
    { icon: Monitor, label: "PLATAFORMA", value: lobby.platform },
    { icon: UsersRound, label: "JUGADORES", value: `${lobby.players}/${lobby.maxPlayers}` },
    { icon: Hash, label: "CÓDIGO", value: lobby.code || "—" },
    {
      icon: lobby.private ? LockKeyhole : UsersRound,
      label: "ACCESO",
      value: lobby.private ? "Privado" : "Público",
    },
  ];

  return (
    <section className="room">
      <button className="profile-back" onClick={onBack}>
        <ArrowLeft size={16} />
        <span>Volver a lobbies</span>
      </button>

      <div className="room-layout">
        {/* ---------- Integrantes (izquierda) ---------- */}
        <aside className="room-players">
          <div className="room-players-heading">
            <h3>Integrantes</h3>
            <span>
              {members.length}/{lobby.maxPlayers}
            </span>
          </div>

          <ul>
            {members.map((m) => (
              <li
                key={m.username}
                className={`room-player ${m.ready ? "ready" : ""} ${
                  m.username === user.username ? "me" : ""
                }`}
              >
                <span className="room-player-avatar">
                  <UserRound size={18} />
                </span>

                <span className="room-player-name">
                  {m.username}
                  {m.username === user.username && <small>(tú)</small>}
                </span>

                {m.isHost && <Crown size={15} className="room-host-icon" title="Anfitrión" />}

                <span className={`room-badge ${m.ready ? "ready" : "waiting"}`}>
                  {m.ready ? (
                    <>
                      <Check size={12} /> LISTO
                    </>
                  ) : (
                    "ESPERANDO"
                  )}
                </span>
              </li>
            ))}

            {Array.from({ length: slots }).map((_, i) => (
              <li key={`empty-${i}`} className="room-player empty">
                <span className="room-player-avatar">
                  <UserRound size={18} />
                </span>
                <span className="room-player-name">Esperando jugador...</span>
              </li>
            ))}
          </ul>
        </aside>

        {/* ---------- Centro: nombre + información ---------- */}
        <div className="room-center">
          <div className="room-title">
            <p className="welcome-subtitle">
              {lobby.private ? "LOBBY PRIVADO" : "LOBBY PÚBLICO"}
            </p>
            <h2>{lobby.name}</h2>
            <p className="room-host">
              Creado por <span>{lobby.host}</span>
            </p>
          </div>

          <div className="room-info">
            {info.map(({ icon: Icon, label, value }) => (
              <div className="room-info-item" key={label}>
                <Icon size={18} />
                <div>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              </div>
            ))}
          </div>

          <div className="room-status">
            <div className="room-status-top">
              <span>JUGADORES LISTOS</span>
              <strong>
                {readyCount}/{members.length}
              </strong>
            </div>
            <div className="room-progress">
              <div className="room-progress-bar" style={{ width: `${progress}%` }} />
            </div>

            <p className={`room-message ${allReady ? "all-ready" : ""}`}>
              {started
                ? "¡PARTIDA INICIADA! Buena suerte, sobrevivientes."
                : allReady
                ? `¡Todos listos! La partida comienza en ${countdown ?? COUNTDOWN_SECONDS}...`
                : "La partida empieza cuando todos los jugadores estén listos."}
            </p>

            {!synced && members.length > 1 && (
              <p className="room-note">
                El servidor todavía no sincroniza el estado de "Listo" entre jugadores.
              </p>
            )}
          </div>

          <div className="room-actions">
            <button
              className={`room-ready-btn ${myReady ? "is-ready" : ""}`}
              onClick={toggleReady}
              disabled={sending || started}
            >
              <Check size={18} />
              {myReady ? "LISTO (clic para cancelar)" : "ESTOY LISTO"}
            </button>

            <button className="room-leave-btn" onClick={() => onLeave(lobby)}>
              <LogOut size={17} />
              {lobby.isHost ? "CERRAR LOBBY" : "SALIR DEL LOBBY"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LobbyRoom;
