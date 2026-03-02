import { useEffect, useState } from "react";
import { getJugadores } from "../api";

export default function JugadoresList() {
  const [jugadores, setJugadores] = useState([]);

  useEffect(() => {
    getJugadores().then(setJugadores);
  }, []);

  return (
    <div className="p-4">
      <h2 className="text-lg font-bold mb-2">Jugadores</h2>
      <ul className="space-y-2">
        {jugadores.map((j) => (
          <li key={j.id} className="p-2 bg-gray-100 rounded">
            {j.nombre_completo} — {j.nivel}
          </li>
        ))}
      </ul>
    </div>
  );
}
