import { useState } from "react";
import { crearResultado } from "../api";

export default function ResultadosForm({ onResultadoGuardado }) {
  const [registroId, setRegistroId] = useState("");
  const [puntos, setPuntos] = useState("");
  const [tiempo, setTiempo] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setMensaje("");

    try {
      const data = {
        registro: parseInt(registroId),
        puntos: puntos ? parseInt(puntos) : null,
        tiempo_segundos: tiempo ? parseFloat(tiempo) : null,
      };
      await crearResultado(data);
      setMensaje("Resultado enviado con éxito ✅");

      if (onResultadoGuardado) {
        onResultadoGuardado();
      }
    } catch (error) {
      setMensaje("Error enviando resultado");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 bg-white rounded shadow space-y-2">
      <h2 className="font-bold">Enviar Resultado</h2>
      <input
        type="number"
        placeholder="ID Registro"
        value={registroId}
        onChange={(e) => setRegistroId(e.target.value)}
        className="border p-2 w-full"
      />
      <input
        type="number"
        placeholder="Puntos"
        value={puntos}
        onChange={(e) => setPuntos(e.target.value)}
        className="border p-2 w-full"
      />
      <input
        type="number"
        placeholder="Tiempo (segundos)"
        value={tiempo}
        onChange={(e) => setTiempo(e.target.value)}
        className="border p-2 w-full"
      />
      <button className="bg-indigo-600 text-white px-4 py-2 rounded">Enviar</button>
      {mensaje && <p className="text-green-600">{mensaje}</p>}
    </form>
  );
}
