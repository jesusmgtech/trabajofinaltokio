import { useEffect, useState } from "react";
import { getJuegos } from "../api/api";
import PublicJuegoResultados from "../components/PublicJuegoResultados";

export default function ResultadosPage() {
  const [juegos, setJuegos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getJuegos()
      .then(setJuegos)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="page">Cargando...</p>;

  return (
    <div className="page">
      <h1>Resultados del Torneo</h1>
      <p style={{ marginBottom: "2rem" }}>Resultados detallados por juego.</p>

      {juegos.map(juego => (
        <PublicJuegoResultados key={juego.id} juego={juego} />
      ))}
    </div>
  );
}
