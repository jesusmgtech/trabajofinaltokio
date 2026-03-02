import { useEffect, useState } from "react";
import { getJuegos } from "../api/api";
import JuegoCard from "../components/JuegoCard";
import Loader from "../components/Loader";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function JuegosPage() {
  const [juegos, setJuegos] = useState([]);
  const [loading, setLoading] = useState(true);

  const { user } = useAuth(); // dentro del componente

  useEffect(() => {
    getJuegos()
      .then(setJuegos)
      .catch(err => console.error("Error cargando juegos", err))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = (id) => {
    setJuegos(prev => prev.filter(juego => juego.id !== id));
  };

  if (loading) return <Loader text="Cargando juegos..." />;

  return (
    <div className="page">
      <h1>Juegos disponibles</h1>

      {/* BOTÓN SOLO ADMIN */}
      {user?.is_admin && (
        <Link to="/juegos/crear">
          <button style={{ marginBottom: "1rem" }}>
            + Crear juego
          </button>
        </Link>
      )}

      {juegos.length === 0 && (
        <p style={{ color: "#6b7280" }}>
          No hay juegos disponibles todavía.
        </p>
      )}

      <div className="grid">
        {juegos.map(juego => (
          <JuegoCard
            key={juego.id}
            juego={juego}
            onDelete={handleDelete} // ✅ limpio
          />
        ))}
      </div>
    </div>
  );
}
