import { useEffect, useState } from "react";
import { getRankingGlobal } from "../api/api";

export default function RankingGlobal() {
  const [ranking, setRanking] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getRankingGlobal()
      .then(data => setRanking(data))
      .catch(() => setError("No se pudo cargar el ranking"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="page">Cargando ranking...</p>;
  if (error) return <p className="page">{error}</p>;

  const levels = ["amateur", "normal", "experto"];

  // Helper para filtrar y ordenar
  const getTopPlayers = (lvl, type) => {
    return ranking
      .filter(r => r.nivel === lvl)
      .filter(r => (type === "points" ? r.mejor_puntaje !== null : r.mejor_tiempo !== null))
      .sort((a, b) => {
        if (type === "points") return b.mejor_puntaje - a.mejor_puntaje;
        return a.mejor_tiempo - b.mejor_tiempo;
      });
  };

  return (
    <div className="page">
      <h1>🏆 Ranking Global</h1>
      <p style={{ marginBottom: "2rem" }}>Mejores marcas históricas por nivel.</p>

      {levels.map(level => {
        const topPoints = getTopPlayers(level, "points");
        const topTime = getTopPlayers(level, "time");

        if (topPoints.length === 0 && topTime.length === 0) return null;

        return (
          <div key={level} style={{ marginBottom: "3rem" }}>
            <h2 style={{ textTransform: "capitalize", borderBottom: "2px solid #ddd", paddingBottom: "0.5rem" }}>
              Nivel {level}
            </h2>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "2rem", marginTop: "1rem" }}>

              {/* Tabla Puntos */}
              {topPoints.length > 0 && (
                <div style={{ flex: 1, minWidth: "300px" }} className="card">
                  <h3 style={{ color: "#2c3e50" }}>🔥 Máxima Puntuación</h3>
                  <table>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Jugador</th>
                        <th>Puntos</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topPoints.map((r, i) => (
                        <tr key={i}>
                          <td>{i + 1}</td>
                          <td>{r.jugador}</td>
                          <td>{r.mejor_puntaje}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Tabla Tiempo */}
              {topTime.length > 0 && (
                <div style={{ flex: 1, minWidth: "300px" }} className="card">
                  <h3 style={{ color: "#2c3e50" }}>⚡ Mejor Tiempo</h3>
                  <table>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Jugador</th>
                        <th>Tiempo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topTime.map((r, i) => (
                        <tr key={i}>
                          <td>{i + 1}</td>
                          <td>{r.jugador}</td>
                          <td>{r.mejor_tiempo}s</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

            </div>
          </div>
        );
      })}

      {ranking.length === 0 && <p>No hay datos todavía</p>}
    </div>
  );
}
