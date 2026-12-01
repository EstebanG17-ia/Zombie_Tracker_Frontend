<<<<<<< HEAD
import { useState } from "react";
=======
>>>>>>> dea178a9762431f11e383dbe47b88582b56e38ef
import {
  UserRound,
  Gamepad2,
  Layers3,
  Monitor,
  RefreshCw,
  Plus,
  UsersRound,
  LogOut,
<<<<<<< HEAD
  ChevronDown,
} from "lucide-react";
import { FILTER_LABELS } from "../data/lobbyOptions";

const FILTER_ICONS = {
  game: Gamepad2,
  mode: Layers3,
  platform: Monitor,
};

function Sidebar({
  user,
  profileActive,
  filters,
  options,
  refreshing,
  onFilterChange,
  onProfile,
  onRefresh,
  onCreate,
  onJoin,
  onLogout,
}) {
  const [openFilter, setOpenFilter] = useState(null);

  const toggleFilter = (key) => {
    setOpenFilter((current) => (current === key ? null : key));
  };

  const selectOption = (key, value) => {
    onFilterChange(key, value);
    setOpenFilter(null);
  };

=======
} from "lucide-react";

function Sidebar({ user, onLogout }) {
>>>>>>> dea178a9762431f11e383dbe47b88582b56e38ef
  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <div className="sidebar-heading">
<<<<<<< HEAD
          <button
            className={`profile-button ${profileActive ? "active" : ""}`}
            onClick={() => {
              setOpenFilter(null);
              onProfile();
            }}
            title="Ver mi perfil"
          >
            <UserRound size={20} />
            <span>{user.username}</span>
          </button>

          <div className="filter-buttons">
            {Object.keys(FILTER_LABELS).map((key) => {
              const Icon = FILTER_ICONS[key];
              const isOpen = openFilter === key;
              const value = filters[key];

              return (
                <div className="filter-group" key={key}>
                  <button
                    className={`filter-btn ${value ? "active" : ""}`}
                    onClick={() => toggleFilter(key)}
                    aria-expanded={isOpen}
                  >
                    <Icon size={18} />
                    <span>{FILTER_LABELS[key]}</span>
                    {value && <span className="filter-value">{value}</span>}
                    <ChevronDown
                      size={14}
                      className={`filter-chevron ${isOpen ? "open" : ""}`}
                    />
                  </button>

                  {isOpen && (
                    <div className="filter-options">
                      <button
                        className={!value ? "selected" : ""}
                        onClick={() => selectOption(key, "")}
                      >
                        Todos
                      </button>
                      {options[key].map((option) => (
                        <button
                          key={option}
                          className={value === option ? "selected" : ""}
                          onClick={() => selectOption(key, option)}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
=======
          <div className="profile-button">
            <UserRound size={20} />
            <span>{user.username}</span>
          </div>

          <div className="filter-buttons">
            <button className="filter-btn">
              <Gamepad2 size={18} />
              <span>Juego</span>
            </button>

            <button className="filter-btn">
              <Layers3 size={18} />
              <span>Modo</span>
            </button>

            <button className="filter-btn">
              <Monitor size={18} />
              <span>Plataforma</span>
            </button>
>>>>>>> dea178a9762431f11e383dbe47b88582b56e38ef
          </div>
        </div>

        <div className="sidebar-actions">
<<<<<<< HEAD
          <button className="sidebar-btn" onClick={onRefresh} disabled={refreshing}>
            <RefreshCw size={19} className={refreshing ? "spinning" : ""} />
            <span>{refreshing ? "Actualizando..." : "Actualizar"}</span>
          </button>

          <button className="sidebar-btn" onClick={onCreate}>
=======
          <button className="sidebar-btn">
            <RefreshCw size={19} />
            <span>Actualizar</span>
          </button>

          <button className="sidebar-btn">
>>>>>>> dea178a9762431f11e383dbe47b88582b56e38ef
            <Plus size={19} />
            <span>Crear lobby</span>
          </button>

<<<<<<< HEAD
          <button className="sidebar-btn" onClick={onJoin}>
=======
          <button className="sidebar-btn">
>>>>>>> dea178a9762431f11e383dbe47b88582b56e38ef
            <UsersRound size={19} />
            <span>Unirse</span>
          </button>
        </div>
      </div>

      <div className="sidebar-bottom">
        <button className="logout-btn" onClick={onLogout}>
          <LogOut size={19} />
          <span>Salir</span>
        </button>
      </div>
    </aside>
  );
}

<<<<<<< HEAD
export default Sidebar;
=======
export default Sidebar;
>>>>>>> dea178a9762431f11e383dbe47b88582b56e38ef
