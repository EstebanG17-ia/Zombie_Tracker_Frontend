import { UsersRound, Gamepad2, Monitor, LockKeyhole } from "lucide-react";

<<<<<<< HEAD
function LobbyCard({ lobby, joined, isHost, onJoin, onLeave }) {
  const full = lobby.players >= lobby.maxPlayers;

  return (
    <div className={`lobby-card ${joined ? "joined" : ""}`}>
=======
function LobbyCard({ lobby }) {
  return (
    <div className="lobby-card">
>>>>>>> dea178a9762431f11e383dbe47b88582b56e38ef
      <div className="lobby-card-header">
        <div>
          <span className="lobby-status">
            <span className="status-dot"></span>
<<<<<<< HEAD
            {joined ? "ESTÁS EN ESTE LOBBY" : "LOBBY DISPONIBLE"}
=======
            LOBBY DISPONIBLE
>>>>>>> dea178a9762431f11e383dbe47b88582b56e38ef
          </span>
          <h3>{lobby.name}</h3>
          <p className="lobby-host">
            Creado por <span>{lobby.host}</span>
<<<<<<< HEAD
            <span className="lobby-code">{lobby.code}</span>
=======
>>>>>>> dea178a9762431f11e383dbe47b88582b56e38ef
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

<<<<<<< HEAD
        {joined ? (
          <button className="join-btn leave" onClick={() => onLeave(lobby)}>
            {isHost ? "CERRAR" : "SALIR"}
          </button>
        ) : (
          <button
            className="join-btn"
            disabled={full}
            onClick={() => onJoin(lobby)}
          >
            {full ? "LLENA" : "ENTRAR"}
          </button>
        )}
=======
        <button className="join-btn" disabled={lobby.players >= lobby.maxPlayers}>
          {lobby.players >= lobby.maxPlayers ? "LLENA" : "ENTRAR"}
        </button>
>>>>>>> dea178a9762431f11e383dbe47b88582b56e38ef
      </div>
    </div>
  );
}

<<<<<<< HEAD
export default LobbyCard;
=======
export default LobbyCard;
>>>>>>> dea178a9762431f11e383dbe47b88582b56e38ef
