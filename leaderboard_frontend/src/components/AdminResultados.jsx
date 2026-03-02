import { useEffect, useState } from "react";
import {
  getAdminResultados,
  setAdminResultado
} from "../api/api";

// Modificación: Manejo de estado local para ediciones sin usar r.temp
export default function AdminResultados({ juego, refresh, onResultSaved }) {

  const [data, setData] = useState([]);
  const [edits, setEdits] = useState({}); // { [registroId]: valor }

  const cargar = async () => {
    const res = await getAdminResultados(juego.id);
    setData(res);
  };

  useEffect(() => {
    cargar();
  }, [juego.id, refresh]);

  const handleEditChange = (registroId, valor) => {
    setEdits(prev => ({
      ...prev,
      [registroId]: valor
    }));
  };

  const getValor = (r) => {
    // Si hay un valor editado, usarlo. Si no, usar el valor original de la DB
    if (edits[r.registro_id] !== undefined) {
      return edits[r.registro_id];
    }

    if (juego.modo === "points") return r.resultado?.puntos || "";
    if (juego.modo === "time") return r.resultado?.tiempo_segundos || "";
    if (juego.modo === "elim") return r.resultado?.eliminado || false;

    return "";
  };

  const handleGuardar = async (registroId) => {
    const valor = edits[registroId];

    // Si no se ha editado, no hacemos nada o podríamos mandar el valor original
    // Pero asumo que si le dan guardar es porque quieren guardar lo que ven
    // Recalculamos el valor a enviar basado en el estado actual (mix de original + edit)

    let valorFinal = valor;
    if (valorFinal === undefined) {
      // Si no se editó, tomamos el original
      if (juego.modo === "points") valorFinal = data.find(d => d.registro_id === registroId)?.resultado?.puntos;
      if (juego.modo === "time") valorFinal = data.find(d => d.registro_id === registroId)?.resultado?.tiempo_segundos;
      if (juego.modo === "elim") valorFinal = data.find(d => d.registro_id === registroId)?.resultado?.eliminado;
    }

    // Sanitizar valor: convertir "" a null y asegurar tipos numéricos
    let payloadValue = valorFinal;
    if (payloadValue === "" || payloadValue === undefined) {
      payloadValue = null;
    } else {
      if (juego.modo === "points") payloadValue = parseInt(payloadValue, 10);
      if (juego.modo === "time") payloadValue = parseFloat(payloadValue);
    }

    const payload = {
      puntos: juego.modo === "points" ? payloadValue : null,
      tiempo_segundos: juego.modo === "time" ? payloadValue : null,
      eliminado: juego.modo === "elim" ? !!valorFinal : false
    };

    try {
      await setAdminResultado(registroId, payload);
      alert("Guardado correctamente");

      // Limpiar edición local para este registro
      setEdits(prev => {
        const newState = { ...prev };
        delete newState[registroId];
        return newState;
      });

      cargar(); // Recargar datos reales

      if (onResultSaved) onResultSaved();

    } catch {
      alert("Error al guardar");
    }
  };

  return (
    <div className="card">

      <h3>Resultados</h3>

      <table>

        <thead>
          <tr>
            <th>Jugador</th>

            {juego.modo === "points" && <th>Puntos</th>}
            {juego.modo === "time" && <th>Tiempo</th>}
            {juego.modo === "elim" && <th>Eliminado</th>}

            <th></th>
          </tr>
        </thead>

        <tbody>

          {data.map(r => {
            const val = getValor(r);

            return (
              <tr key={r.registro_id}>

                <td>{r.nombre}</td>

                <td>

                  {juego.modo !== "elim" ? (

                    <input
                      value={val}
                      onChange={(e) =>
                        handleEditChange(r.registro_id, e.target.value)
                      }
                    />

                  ) : (

                    <input
                      type="checkbox"
                      checked={!!val}
                      onChange={(e) =>
                        handleEditChange(r.registro_id, e.target.checked)
                      }
                    />

                  )}

                </td>

                <td>

                  <button
                    onClick={() => handleGuardar(r.registro_id)}
                  >
                    Guardar
                  </button>

                </td>

              </tr>
            );

          })}

        </tbody>

      </table>

    </div>
  );
}

