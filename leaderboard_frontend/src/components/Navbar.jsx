import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

export default function Navbar() {
  const { user, logout, loading } = useAuth();

  if (loading) return null;

  return (
    <header className="navbar">
      <div className="navbar-container">
        <h1 className="navbar-logo">Leaderboard</h1>

        <nav className="navbar-links">
          <NavLink to="/">Inicio</NavLink>
          <NavLink to="/juegos">Juegos</NavLink>
          <NavLink to="/ranking">Ranking</NavLink>

          {/* Solo usuarios logueados */}
          {user && <NavLink to="/resultados">Resultados</NavLink>}
          {user && <NavLink to="/mihistorial">Mi historial</NavLink>}

          {/* Solo admin */}
          {user?.is_admin && (
            <NavLink to="/admin">Admin</NavLink>
          )}

          {user ? (
            <>
              <span className="navbar-user">
                {user.username}
                {user.is_admin && "(admin)"}
                {" . "}
                {user.nivel}
              </span>
              <button onClick={logout}>Salir</button>
            </>
          ) : (
            <NavLink to="/login">Login</NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}
