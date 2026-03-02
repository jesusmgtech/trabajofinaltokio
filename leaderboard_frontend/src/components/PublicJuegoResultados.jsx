import { useEffect, useState } from "react";
import { getLeaderboard, getResultadosJuego } from "../api/api";
import LeaderboardChart from "./LeaderboardChart";

export default function PublicJuegoResultados({ juego }) {
    const [leaderboard, setLeaderboard] = useState([]);
    const [resultados, setResultados] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [lbData, resData] = await Promise.all([
                    getLeaderboard(juego.id), // Leaderboard general (sin filtro de nivel por defecto)
                    getResultadosJuego(juego.id)
                ]);
                setLeaderboard(lbData);
                setResultados(resData);
            } catch (err) {
                console.error("Error cargando resultados para juego", juego.id, err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [juego.id]);

    if (loading) return <div className="card">Cargando resultados de {juego.nombre}...</div>;

    return (
        <div className="card" style={{ marginBottom: "2rem" }}>
            <h2>{juego.nombre}</h2>
            <p style={{ color: "#666", marginBottom: "1rem" }}>{juego.descripcion}</p>

            {/* Gráfica */}
            <div style={{ marginBottom: "2rem" }}>
                <LeaderboardChart data={leaderboard} />
            </div>

            {/* Tabla detallada */}
            <h3>Detalle de Resultados</h3>
            {resultados.length === 0 ? (
                <p>No hay resultados registrados.</p>
            ) : (
                <table>
                    <thead>
                        <tr>
                            <th>Jugador</th>
                            <th>Nivel</th>
                            <th>Puntos</th>
                            <th>Tiempo</th>
                            <th>Estado</th>
                            <th>Fecha</th>
                        </tr>
                    </thead>
                    <tbody>
                        {resultados.map((res) => (
                            <tr key={res.id}>
                                <td>{res.registro.jugador.nombre_completo}</td>
                                <td style={{ textTransform: "capitalize" }}>{res.registro.jugador.nivel}</td>
                                <td>{res.puntos !== null ? res.puntos : "-"}</td>
                                <td>{res.tiempo_segundos !== null ? `${res.tiempo_segundos}s` : "-"}</td>
                                <td>
                                    {juego.modo === "elim"
                                        ? (res.eliminado ? "Eliminado" : "En juego")
                                        : (res.eliminado ? "Eliminado" : "Completado")
                                    }
                                </td>
                                <td>{new Date(res.creado_en).toLocaleDateString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}
