import { useEffect, useState } from "react";
import {
  getInscritos,
  adminRemoveJugador,
  addJugadorManual,
} from "../api/api";

// Modificación: Agregamos 'refresh' para recargar desde el padre
export default function AdminInscritos({ juegoId, refresh, onJugadorAdded, onJugadorDeleted }) {

  const [inscritos, setInscritos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [email, setEmail] = useState("");
  const [nombre, setNombre] = useState("");
  const [nivel, setNivel] = useState("amateur");

  const [mensaje, setMensaje] = useState(null);


  const cargarInscritos = async () => {
    try {
      const data = await getInscritos(juegoId);
      setInscritos(data);
    } catch {
      setError("Error cargando inscritos");
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    cargarInscritos();
  }, [juegoId, refresh]); // ✅ Se recarga cuando cambia 'refresh'


  const handleEliminar = async (jugadorId) => {

    if (!confirm("Eliminar jugador?")) return;

    try {
      await adminRemoveJugador(juegoId, jugadorId);
      cargarInscritos();
      if (onJugadorDeleted) onJugadorDeleted();
    } catch {
      alert("Error eliminando jugador");
    }
  };


  const handleAddJugador = async () => {

    setMensaje(null);

    if (!email) {
      setMensaje("Email requerido");
      return;
    }

    try {

      await addJugadorManual(
        juegoId,
        email,
        nombre,
        nivel
      );

      setMensaje("Jugador añadido");

      setEmail("");
      setNombre("");
      setNivel("amateur");

      if (onJugadorAdded) onJugadorAdded();
      cargarInscritos();

    } catch (err) {

      setMensaje("Error añadiendo jugador");

    }

  };


  if (loading) return <p>Cargando...</p>;

  if (error) return <p>{error}</p>;


  return (
    <div className="card">

      <h3>Inscritos</h3>


      <div style={{ marginBottom: 20 }}>

        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          placeholder="Nombre completo"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />

        <select
          value={nivel}
          onChange={(e) => setNivel(e.target.value)}
        >
          <option value="amateur">Amateur</option>
          <option value="normal">Normal</option>
          <option value="experto">Experto</option>
        </select>


        <button onClick={handleAddJugador}>
          Añadir jugador
        </button>


        {mensaje && <p>{mensaje}</p>}

      </div>



      <table>

        <thead>

          <tr>
            <th>Nombre</th>
            <th>Email</th>
            <th>Nivel</th>
            <th></th>
          </tr>

        </thead>


        <tbody>

          {inscritos.map(r => (

            <tr key={r.id}>

              <td>{r.jugador.nombre_completo}</td>

              <td>{r.jugador.email}</td>

              <td>{r.jugador.nivel}</td>

              <td>

                <button
                  onClick={() =>
                    handleEliminar(r.jugador.id)
                  }
                >
                  Eliminar
                </button>

              </td>

            </tr>

          ))}

        </tbody>

      </table>


    </div>
  );

}
