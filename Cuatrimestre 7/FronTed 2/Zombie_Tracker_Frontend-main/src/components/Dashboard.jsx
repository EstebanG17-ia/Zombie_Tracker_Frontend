import { useCallback, useEffect, useRef, useState } from "react";
import Sidebar from "./Sidebar";
import LobbyCard from "./LobbyCard";
import Profile from "./Profile";
import LobbyRoom from "./LobbyRoom";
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
  setLobbyReady,
} from "../api";
import "../styles/Dashboard.css";

const EMPTY_FILTERS = { game: "", mode: "", platform: "" };
const POLL_MS = 10000; // los lobbies se vuelven a pedir al servidor cada 10 s
const ROOM_POLL_MS = 3000; // dentro de la sala se actualiza más seguido (estado de "Listo")

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function Dashboard({ user, onLogout }) {
  const [lobbies, setLobbies] = useState([]);
  const [options, setOptions] = useState(FILTER_OPTIONS);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [view, setView] = useState("lobbies"); // "lobbies" | "profile" | "room"
  const [roomId, setRoomId] = useState(null); // lobby abierto en la pantalla de sala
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
    const timer = setInterval(loadLobbies, view === "room" ? ROOM_POLL_MS : POLL_MS);
    return () => clearInterval(timer);
  }, [loadLobbies, view]);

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

  const roomLobby = lobbies.find((l) => l.id === roomId) || null;

  const showLobbies = () => setView("lobbies");

  const openRoom = (lobby) => {
    setRoomId(lobby.id);
    setView("room");
  };

  // Si el lobby de la sala se cierra o el jugador ya no está en él, regresa a la lista
  useEffect(() => {
    if (view !== "room" || loading) return;
    if (!roomLobby || !(roomLobby.joined || roomLobby.isHost)) {
      setView("lobbies");
      setRoomId(null);
      setToast("Saliste de la sala: el lobby ya no está disponible");
    }
  }, [view, loading, roomLobby]);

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
      openRoom(joined);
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
      if (roomId === lobby.id) {
        setRoomId(null);
        showLobbies();
      }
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
      openRoom(created);
      setToast(`Lobby creado · código ${created.code}`);
      return { success: true };
    } catch (err) {
      if (handleAuthError(err)) return { success: false, message: "Sesión expirada." };
      return { success: false, message: err.message };
    }
  };

  // ---------- Listo ----------
  // Devuelve true (guardado en el servidor), "local" (el servidor no soporta
  // "listo" todavía) o false (error)
  const handleReady = async (lobby, ready) => {
    try {
      await setLobbyReady(lobby.id, ready);
      await loadLobbies();
      return true;
    } catch (err) {
      if (handleAuthError(err)) return false;
      if (err.status === 404 || err.status === 405) return "local";
      setToast(err.message);
      return false;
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

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>
              {view === "profile" ? (
                <>MI <span>PERFIL</span></>
              ) : view === "room" ? (
                <>SALA DE <span>ESPERA</span></>
              ) : (
                <>LOBBY <span>FINDER</span></>
              )}
            </h1>
            <p>
              {view === "profile"
                ? "Tu información como jugador"
                : view === "room"
                ? "Espera a que todos los jugadores estén listos"
                : "Encuentra jugadores y comienza una partida"}
            </p>
          </div>

          <div className={`connection-status ${online ? "" : "offline"}`}>
            <RadioTower size={17} />
            <span>{online ? "Conectado" : "Sin conexión"}</span>
          </div>
        </header>

        {view === "room" && roomLobby ? (
          <LobbyRoom
            lobby={roomLobby}
            user={user}
            onReady={handleReady}
            onLeave={handleLeave}
            onBack={showLobbies}
          />
        ) : view === "profile" ? (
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
                      onOpen={openRoom}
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

        <footer className="dashboard-footer">
          DARK AETHER <span>•</span> ZOMBIES LOBBY SYSTEM
        </footer>
      </main>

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
    </div>
  );
}

export default Dashboard;
