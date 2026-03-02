import { useEffect, useState } from "react";
import { getMiHistorial } from "../api/api";
import { useAuth } from "../context/AuthContext";

export default function MiHistorial() {
  const { user } = useAuth();
  const [historial, setHistorial] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) return;

    const fetchHistorial = async () => {
      try {
        const data = await getMiHistorial();
        setHistorial(data);
      } catch (err) {
        console.error(err);
        setError("No se pudo cargar el historial");
      } finally {
        setLoading(false);
      }
    };

    fetchHistorial();
  }, [user]);

  if (!user) {
    return <p className="page">Debes iniciar sesión</p>;
  }

  if (loading) {
    return <p className="page">Cargando historial...</p>;
  }

  if (error) {
    return <p className="page">{error}</p>;
  }

  if (historial.length === 0) {
    return <p className="page">No has participado en ningún juego</p>;
  }

  return (
    <div className="page">
      <h1>Mi historial</h1>

      {historial.map((item, index) => (
        <div key={index} className="card">
          <h2>{item.juego}</h2>

          <p>
            Estado del juego:{" "}
            {item.finalizado ? "Finalizado" : "En curso"}
          </p>

          <p>
            Inscripción:{" "}
            {item.activo ? "Activa" : "Cancelada"}
          </p>

          <h3>Resultados</h3>

          {item.resultados.length === 0 ? (
            <p>No hay resultados registrados</p>
          ) : (
            <ul>
              {item.resultados.map((r) => (
                <li key={r.id}>
                  {r.puntos !== null && `Puntos: ${r.puntos} `}
                  {r.tiempo_segundos !== null &&
                    `Tiempo: ${r.tiempo_segundos}s `}
                  {r.eliminado !== null &&
                    `Eliminado: ${r.eliminado ? "Sí" : "No"}`}
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}
