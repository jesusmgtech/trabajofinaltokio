import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { borrarJuego } from "../api/api";

export default function JuegoCard({ juego, onDelete }) {
  const { user } = useAuth();

  const handleDelete = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    const ok = window.confirm(
      `¿Seguro que quieres borrar el juego "${juego.nombre}"?`
    );
    if (!ok) return;

    try {
      await borrarJuego(juego.id);
      onDelete(juego.id); // quitamos la card del estado
    } catch (err) {
      console.error("Error borrando juego", err);
      alert("No se pudo borrar el juego");
    }
  };

  return (
    <div className="card juego-card">
      {/* LINK SOLO PARA VER */}
      <Link
        to={`/juegos/${juego.id}`}
        className="juego-link"
        style={{ textDecoration: "none", color: "inherit" }}
      >
        <h3>{juego.nombre}</h3>
        <p>{juego.descripcion || "Sin descripción"}</p>
        <span className={`badge badge-${juego.modo}`}>
          {juego.modo}
        </span>
      </Link>

      {/* BOTÓN FUERA DEL LINK */}
      {user?.is_admin && (
        <button
          onClick={handleDelete}
          className="danger delete-btn"
          title="Borrar juego"
          style={{
            marginTop: "10px",
            background: "#ef4444",
            color: "white",
          }}
        >
            Borrar
        </button>
      )}
    </div>
  );
}
