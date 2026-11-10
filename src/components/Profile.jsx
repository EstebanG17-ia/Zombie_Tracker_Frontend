import { ArrowLeft, Gamepad2, LogOut, Mail, UserRound, UsersRound } from "lucide-react";

function Profile({ user, currentLobby, createdLobbies, onBack, onLogout }) {
  return (
    <section className="profile-section">
      <button className="profile-back" onClick={onBack}>
        <ArrowLeft size={16} />
        <span>Volver a lobbies</span>
      </button>

      <div className="profile-card">
        <div className="profile-avatar">
          <UserRound size={42} />
        </div>

        <div className="profile-info">
          <p className="welcome-subtitle">PERFIL DEL JUGADOR</p>
          <h2>{user.username}</h2>
          {user.email && (
            <p className="profile-email">
              <Mail size={14} />
              {user.email}
            </p>
          )}
        </div>
      </div>

      <div className="profile-stats">
        <div className="profile-stat">
          <span className="profile-stat-label">LOBBY ACTUAL</span>
          <strong>{currentLobby ? currentLobby.name : "Ninguno"}</strong>
          {currentLobby && (
            <small>
              {currentLobby.game} · {currentLobby.platform}
            </small>
          )}
        </div>

        <div className="profile-stat">
          <span className="profile-stat-label">LOBBIES CREADOS</span>
          <strong>{createdLobbies.length}</strong>
          <small>En esta sesión</small>
        </div>
      </div>

      <div className="profile-lobbies">
        <h3>Mis lobbies</h3>

        {createdLobbies.length === 0 ? (
          <p className="profile-empty">Todavía no has creado ningún lobby.</p>
        ) : (
          <ul>
            {createdLobbies.map((lobby) => (
              <li key={lobby.id}>
                <Gamepad2 size={16} />
                <span className="profile-lobby-name">{lobby.name}</span>
                <span className="profile-lobby-meta">
                  {lobby.game} · {lobby.platform}
                </span>
                <span className="profile-lobby-meta">
                  <UsersRound size={14} />
                  {lobby.players}/{lobby.maxPlayers}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <button className="logout-btn profile-logout" onClick={onLogout}>
        <LogOut size={19} />
        <span>Cerrar sesión</span>
      </button>
    </section>
  );
}

export default Profile;
