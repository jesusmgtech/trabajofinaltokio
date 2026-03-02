import { useNavigate } from "react-router-dom";

export default function Admin() {
  const navigate = useNavigate();
  return (
    <div className="page">
      <div style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
        <button className="card" onClick={() => navigate("/juegos/crear")}>
          <h3>➕ Crear Nuevo Juego</h3>
          <p>Configura un nuevo torneo</p>
        </button>

        <button className="card" onClick={() => navigate("/juegos")}>
          <h3>🎮 Gestionar Juegos</h3>
          <p>Ver y editar juegos existentes</p>
        </button>

        <button className="card" onClick={() => navigate("/resultados")}>
          <h3>📊 Ver Resultados</h3>
          <p>Consultar marcadores públicos</p>
        </button>

        <button className="card" onClick={() => navigate("/ranking")}>
          <h3>🏆 Ver Ranking Global</h3>
          <p>Estadísticas por nivel</p>
        </button>
      </div>
    </div>
  );
}
