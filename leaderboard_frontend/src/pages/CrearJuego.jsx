import { useState } from "react";
import { crearJuego } from "../api/api";
import { useNavigate } from "react-router-dom";

export default function CrearJuego() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    modo: "time",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await crearJuego(form);
      navigate("/juegos");
    } catch {
      setError("Error creando el juego");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <h1>Crear juego</h1>

      <form className="card" onSubmit={handleSubmit} style={{ maxWidth: "500px", margin: "0 auto" }}>
        <div style={{ marginBottom: "1rem" }}>
          <label style={{ display: "block", marginBottom: "0.5rem" }}>Nombre del juego</label>
          <input
            placeholder="Ej. Torneo de Ajedrez"
            required
            style={{ width: "100%", padding: "0.5rem", boxSizing: "border-box" }}
            onChange={e =>
              setForm({ ...form, nombre: e.target.value })
            }
          />
        </div>

        <div style={{ marginBottom: "1rem" }}>
          <label style={{ display: "block", marginBottom: "0.5rem" }}>Descripción</label>
          <textarea
            placeholder="Detalles sobre el juego..."
            style={{ width: "100%", padding: "0.5rem", height: "100px", boxSizing: "border-box" }}
            onChange={e =>
              setForm({ ...form, descripcion: e.target.value })
            }
          />
        </div>

        <div style={{ marginBottom: "1rem" }}>
          <label style={{ display: "block", marginBottom: "0.5rem" }}>Modo de puntuación</label>
          <select
            value={form.modo}
            style={{ width: "100%", padding: "0.5rem", boxSizing: "border-box" }}
            onChange={e =>
              setForm({ ...form, modo: e.target.value })
            }
          >
            <option value="time">Tiempo (gana el menor tiempo)</option>
            <option value="points">Puntos (gana mayor puntuación)</option>
            <option value="elim">Eliminación (gana el que sobrevive)</option>
          </select>
        </div>

        {error && <p style={{ color: "red" }}>{error}</p>}

        <button disabled={loading} style={{ width: "100%", padding: "0.75rem", fontSize: "1rem" }}>
          {loading ? "Creando..." : "Crear juego"}
        </button>
      </form>
    </div>
  );
}
