<<<<<<< HEAD
import { useCallback, useEffect, useRef, useState } from "react";
import Sidebar from "./Sidebar";
import LobbyCard from "./LobbyCard";
import Profile from "./Profile";
import CreateLobbyModal from "./CreateLobbyModal";
import JoinModal from "./JoinModal";
import { RadioTower, SearchX } from "lucide-react";
import { FILTER_OPTIONS } from "../data/lobbyOptions";
import {
  createLobby,
  getLobbies,
  getOptions,
  joinLobby,
  joinLobbyByCode,
  leaveLobby,
} from "../api";
import "../styles/Dashboard.css";

const EMPTY_FILTERS = { game: "", mode: "", platform: "" };
const POLL_MS = 10000; // los lobbies se vuelven a pedir al servidor cada 10 s

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function Dashboard({ user, onLogout }) {
  const [lobbies, setLobbies] = useState([]);
  const [options, setOptions] = useState(FILTER_OPTIONS);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [view, setView] = useState("lobbies"); // "lobbies" | "profile"
  const [modal, setModal] = useState(null); // null | { type: "create" } | { type: "join", lobby? }
  const [loading, setLoading] = useState(true);
  const [online, setOnline] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState("");

  // Para usar siempre el onLogout más reciente sin re-crear los callbacks
  const logoutRef = useRef(onLogout);
  useEffect(() => {
    logoutRef.current = onLogout;
  });

  // Si el token ya no sirve (401) se cierra la sesión
  const handleAuthError = useCallback((err) => {
    if (err.status === 401) {
      logoutRef.current();
      return true;
    }
    return false;
  }, []);

  const loadLobbies = useCallback(async () => {
    try {
      const data = await getLobbies();
      setLobbies(data);
      setOnline(true);
      return true;
    } catch (err) {
      if (handleAuthError(err)) return false;
      setOnline(false);
      return false;
    }
  }, [handleAuthError]);

  // Carga inicial: opciones de los filtros y lobbies
  useEffect(() => {
    getOptions()
      .then((data) =>
        setOptions({
          game: data.games.length ? data.games : FILTER_OPTIONS.game,
          mode: data.modes,
          platform: data.platforms,
        })
      )
      .catch(() => {
        // Si falla se quedan las opciones por defecto
      });

    loadLobbies().finally(() => setLoading(false));
  }, [loadLobbies]);

  // Actualización automática para ver los cambios de otros jugadores
  useEffect(() => {
    const timer = setInterval(loadLobbies, POLL_MS);
    return () => clearInterval(timer);
  }, [loadLobbies]);

  // El aviso desaparece solo
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const visibleLobbies = lobbies.filter(
    (l) =>
      (!filters.game || l.game === filters.game) &&
      (!filters.mode || l.mode === filters.mode) &&
      (!filters.platform || l.platform === filters.platform)
  );

  const hasFilters = Object.values(filters).some(Boolean);
  const currentLobby = lobbies.find((l) => l.joined) || null;
  const createdLobbies = lobbies.filter((l) => l.isHost);

  const showLobbies = () => setView("lobbies");

  // ---------- Filtros ----------
  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    showLobbies();
  };

  // ---------- Actualizar ----------
  const handleRefresh = async () => {
    if (refreshing) return;
    showLobbies();
    setRefreshing(true);

    const [ok] = await Promise.all([loadLobbies(), sleep(450)]);

    setRefreshing(false);
    setToast(ok ? "Lista de lobbies actualizada" : "No se pudo conectar con el servidor");
  };

  // ---------- Entrar ----------
  // Devuelve { success, message } para que el modal muestre el error
  const handleJoin = async ({ lobby, code, password = "" }) => {
    try {
      const joined = lobby
        ? await joinLobby(lobby.id, password)
        : await joinLobbyByCode(code, password);

      await loadLobbies();
      setModal(null);
      showLobbies();
      setToast(`Te uniste a "${joined.name}"`);
      return { success: true };
    } catch (err) {
      if (handleAuthError(err)) return { success: false, message: "Sesión expirada." };
      await loadLobbies(); // por si el lobby se llenó o se cerró mientras tanto
      return { success: false, message: err.message };
    }
  };

  const handleEnter = async (lobby) => {
    if (lobby.private) {
      setModal({ type: "join", lobby });
      return;
    }

    const result = await handleJoin({ lobby });
    if (!result.success) setToast(result.message);
  };

  // ---------- Salir / cerrar ----------
  const handleLeave = async (lobby) => {
    try {
      await leaveLobby(lobby.id);
      await loadLobbies();
      setToast(lobby.isHost ? `Cerraste "${lobby.name}"` : `Saliste de "${lobby.name}"`);
    } catch (err) {
      if (handleAuthError(err)) return;
      await loadLobbies();
      setToast(err.message);
    }
  };

  // ---------- Crear ----------
  const handleCreate = async (data) => {
    try {
      const created = await createLobby(data);

      await loadLobbies();
      setModal(null);
      showLobbies();
      setToast(`Lobby creado · código ${created.code}`);
      return { success: true };
    } catch (err) {
      if (handleAuthError(err)) return { success: false, message: "Sesión expirada." };
      return { success: false, message: err.message };
    }
  };

  return (
    <div className="dashboard">
      <Sidebar
        user={user}
        profileActive={view === "profile"}
        filters={filters}
        options={options}
        refreshing={refreshing}
        onFilterChange={handleFilterChange}
        onProfile={() => setView("profile")}
        onRefresh={handleRefresh}
        onCreate={() => setModal({ type: "create" })}
        onJoin={() => setModal({ type: "join" })}
        onLogout={onLogout}
      />
=======
import Sidebar from "./Sidebar";
import LobbyCard from "./LobbyCard";
import { RadioTower } from "lucide-react";
import "../styles/Dashboard.css";

const exampleLobbies = [
  {
    id: 1,
    name: "The Dark Aether",
    host: "ZombieHunter",
    game: "Black Ops 3",
    mode: "Zombies",
    platform: "PC",
    players: 2,
    maxPlayers: 4,
    private: false,
  },
  {
    id: 2,
    name: "Origins Easter Egg",
    host: "Shadow",
    game: "Black Ops 2",
    mode: "Zombies",
    platform: "PlayStation",
    players: 3,
    maxPlayers: 4,
    private: false,
  },
  {
    id: 3,
    name: "Der Eisendrache",
    host: "MaxAmmo",
    game: "Black Ops 3",
    mode: "Zombies",
    platform: "PC",
    players: 1,
    maxPlayers: 4,
    private: true,
  },
  {
    id: 4,
    name: "Kino der Toten",
    host: "Element115",
    game: "Black Ops 1",
    mode: "Zombies",
    platform: "Xbox",
    players: 2,
    maxPlayers: 4,
    private: false,
  },
];

function Dashboard({ user, onLogout }) {
  return (
    <div className="dashboard">
      <Sidebar user={user} onLogout={onLogout} />
>>>>>>> dea178a9762431f11e383dbe47b88582b56e38ef

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
<<<<<<< HEAD
            <h1>
              {view === "profile" ? (
                <>MI <span>PERFIL</span></>
              ) : (
                <>LOBBY <span>FINDER</span></>
              )}
            </h1>
            <p>
              {view === "profile"
                ? "Tu información como jugador"
                : "Encuentra jugadores y comienza una partida"}
            </p>
          </div>

          <div className={`connection-status ${online ? "" : "offline"}`}>
            <RadioTower size={17} />
            <span>{online ? "Conectado" : "Sin conexión"}</span>
          </div>
        </header>

        {view === "profile" ? (
          <Profile
            user={user}
            currentLobby={currentLobby}
            createdLobbies={createdLobbies}
            onBack={showLobbies}
            onLogout={onLogout}
          />
        ) : (
          <>
            <section className="welcome-section">
              <div>
                <p className="welcome-subtitle">BIENVENIDO AL DARK AETHER</p>
                <h2>Hola, <span>{user.username}</span></h2>
                <p>Encuentra una lobby y prepárate para sobrevivir.</p>
              </div>
            </section>

            <section className="lobbies-section">
              <div className="section-heading">
                <div>
                  <h2>Lobbys disponibles</h2>
                  <p>Partidas de otros jugadores</p>
                </div>

                <span className="lobby-total">
                  {visibleLobbies.length} PARTIDAS
                </span>
              </div>

              {visibleLobbies.length > 0 ? (
                <div className="lobbies-grid">
                  {visibleLobbies.map((lobby) => (
                    <LobbyCard
                      key={lobby.id}
                      lobby={lobby}
                      joined={lobby.joined}
                      isHost={lobby.isHost}
                      onJoin={handleEnter}
                      onLeave={handleLeave}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <SearchX size={32} />
                  <p>
                    {loading
                      ? "Cargando lobbies..."
                      : !online
                      ? "No se pudo conectar con el servidor. Revisa que Django esté corriendo."
                      : hasFilters
                      ? "No hay lobbies que coincidan con los filtros."
                      : "No hay lobbies disponibles ahora mismo. ¡Crea el primero!"}
                  </p>
                  {!loading && !online && (
                    <button onClick={handleRefresh}>Reintentar</button>
                  )}
                  {!loading && online && hasFilters && (
                    <button onClick={() => setFilters(EMPTY_FILTERS)}>
                      Limpiar filtros
                    </button>
                  )}
                </div>
              )}
            </section>
          </>
        )}
=======
            <h1>LOBBY <span>FINDER</span></h1>
            <p>Encuentra jugadores y comienza una partida</p>
          </div>

          <div className="connection-status">
            <RadioTower size={17} />
            <span>Modo demostración</span>
          </div>
        </header>

        <section className="welcome-section">
          <div>
            <p className="welcome-subtitle">BIENVENIDO AL DARK AETHER</p>
            <h2>Hola, <span>{user.username}</span></h2>
            <p>Encuentra una lobby y prepárate para sobrevivir.</p>
          </div>
        </section>

        <section className="lobbies-section">
          <div className="section-heading">
            <div>
              <h2>Lobbys disponibles</h2>
              <p>Partidas de otros jugadores</p>
            </div>

            <span className="lobby-total">
              {exampleLobbies.length} PARTIDAS
            </span>
          </div>

          <div className="lobbies-grid">
            {exampleLobbies.map((lobby) => (
              <LobbyCard key={lobby.id} lobby={lobby} />
            ))}
          </div>
        </section>
>>>>>>> dea178a9762431f11e383dbe47b88582b56e38ef

        <footer className="dashboard-footer">
          DARK AETHER <span>•</span> ZOMBIES LOBBY SYSTEM
        </footer>
      </main>
<<<<<<< HEAD

      {modal?.type === "create" && (
        <CreateLobbyModal
          options={options}
          onClose={() => setModal(null)}
          onCreate={handleCreate}
        />
      )}

      {modal?.type === "join" && (
        <JoinModal
          lobby={modal.lobby}
          onClose={() => setModal(null)}
          onJoin={handleJoin}
        />
      )}

      {toast && <div className="toast" role="status">{toast}</div>}
=======
>>>>>>> dea178a9762431f11e383dbe47b88582b56e38ef
    </div>
  );
}

<<<<<<< HEAD
export default Dashboard;
=======
export default Dashboard;
>>>>>>> dea178a9762431f11e383dbe47b88582b56e38ef
