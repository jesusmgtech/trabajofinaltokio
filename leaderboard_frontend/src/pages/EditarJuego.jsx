import { useEffect, useState } from "react";
import { getJuegoById, updateJuego } from "../api/api";
import { useNavigate, useParams } from "react-router-dom";

export default function EditarJuego() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        nombre: "",
        descripcion: "",
        modo: "time",
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        getJuegoById(id)
            .then(data => {
                setForm({
                    nombre: data.nombre,
                    descripcion: data.descripcion,
                    modo: data.modo
                });
                setLoading(false);
            })
            .catch(() => {
                setError("Error cargando juego");
                setLoading(false);
            });
    }, [id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            await updateJuego(id, form);
            navigate(`/juegos/${id}`);
        } catch {
            setError("Error actualizando el juego");
            setLoading(false);
        }
    };

    if (loading && !form.nombre) return <p className="page">Cargando...</p>;

    return (
        <div className="page">
            <h1>Editar juego</h1>

            <form className="card" onSubmit={handleSubmit} style={{ maxWidth: "500px", margin: "0 auto" }}>
                <div style={{ marginBottom: "1rem" }}>
                    <label style={{ display: "block", marginBottom: "0.5rem" }}>Nombre del juego</label>
                    <input
                        value={form.nombre}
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
                        value={form.descripcion}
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
                    {loading ? "Guardando..." : "Guardar cambios"}
                </button>
            </form>
        </div>
    );
}
