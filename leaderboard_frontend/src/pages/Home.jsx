import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="page">
      <h1>Proyecto Leaderboard</h1>
      <p>
        Aplicación web para la gestión de resultados y rankings de juegos,
        desarrollada como Trabajo de Fin de Grado.
      </p>

      <div style={{ display: "grid", gap: "1rem", marginTop: "2rem", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
        <a href="/juegos" className="card" style={{ textDecoration: "none", color: "inherit", textAlign: "center" }}>
          <h3>🎮 Ver Juegos</h3>
          <p>Explora los torneos activos</p>
        </a>
        <a href="/resultados" className="card" style={{ textDecoration: "none", color: "inherit", textAlign: "center" }}>
          <h3>📊 Resultados</h3>
          <p>Consulta los marcadores</p>
        </a>
        <a href="/ranking" className="card" style={{ textDecoration: "none", color: "inherit", textAlign: "center" }}>
          <h3>🏆 Ranking Global</h3>
          <p>Mejores jugadores por nivel</p>
        </a>
        {user ? (
          <a href="/mihistorial" className="card" style={{ textDecoration: "none", color: "inherit", textAlign: "center" }}>
            <h3>📋 Mi Historial</h3>
            <p>Consulta tus partidas jugadas</p>
          </a>
        ) : (
          <a href="/login" className="card" style={{ textDecoration: "none", color: "inherit", textAlign: "center" }}>
            <h3>🔑 Acceso Usuarios</h3>
            <p>Inicia sesión o regístrate</p>
          </a>
        )}
      </div>
    </div>
  );
}
