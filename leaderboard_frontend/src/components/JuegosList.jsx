import { useEffect, useState } from "react";
import { getJuegos } from "../api";

export default function JuegosList({ onSelect }) {
  const [juegos, setJuegos] = useState([]);

  useEffect(() => {
    getJuegos().then(setJuegos);
  }, []);

  return (
    <div className="p-4">
      <h2 className="text-lg font-bold mb-2">Juegos</h2>
      <ul className="space-y-2">
        {juegos.map((j) => (
          <li
            key={j.id}
            className="p-2 bg-gray-100 rounded cursor-pointer hover:bg-gray-200"
            onClick={() => onSelect(j.id)}
          >
            {j.nombre} ({j.modo})
          </li>
        ))}
      </ul>
    </div>
  );
}
