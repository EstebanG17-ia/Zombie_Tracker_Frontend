import { UsersRound, Gamepad2, Monitor, LockKeyhole } from "lucide-react";

function LobbyCard({ lobby, joined, isHost, onJoin, onLeave, onOpen }) {
  const full = lobby.players >= lobby.maxPlayers;

  return (
    <div className={`lobby-card ${joined ? "joined" : ""}`}>
      <div className="lobby-card-header">
        <div>
          <span className="lobby-status">
            <span className="status-dot"></span>
            {joined ? "ESTÁS EN ESTE LOBBY" : "LOBBY DISPONIBLE"}
          </span>
          <h3>{lobby.name}</h3>
          <p className="lobby-host">
            Creado por <span>{lobby.host}</span>
            <span className="lobby-code">{lobby.code}</span>
          </p>
        </div>

        {lobby.private && (
          <LockKeyhole size={19} className="private-icon" />
        )}
      </div>

      <div className="lobby-info">
        <div>
          <Gamepad2 size={17} />
          <span>{lobby.game}</span>
        </div>
        <div>
          <UsersRound size={17} />
          <span>{lobby.mode}</span>
        </div>
        <div>
          <Monitor size={17} />
          <span>{lobby.platform}</span>
        </div>
      </div>

      <div className="lobby-card-footer">
        <span className="player-count">
          <UsersRound size={17} />
          {lobby.players}/{lobby.maxPlayers} jugadores
        </span>

        {joined ? (
          <div className="join-actions">
            <button className="join-btn" onClick={() => onOpen(lobby)}>
              SALA
            </button>
            <button className="join-btn leave" onClick={() => onLeave(lobby)}>
              {isHost ? "CERRAR" : "SALIR"}
            </button>
          </div>
        ) : (
          <button
            className="join-btn"
            disabled={full}
            onClick={() => onJoin(lobby)}
          >
            {full ? "LLENA" : "ENTRAR"}
          </button>
        )}
      </div>
    </div>
  );
}

export default LobbyCard;
