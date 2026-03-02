import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import LeaderboardChart from "../components/LeaderboardChart";
import {
  getJuegoById,
  getLeaderboard,
  inscribirseEnJuego,
  cancelarInscripcion,
  getEstadoInscripcion,
  toggleInscripciones, // ✅ IMPORTANTE
  toggleFinalizado,
} from "../api/api";
import { useAuth } from "../context/AuthContext";
import AdminInscritos from "../components/AdminInscritos";
import AdminResultados from "../components/AdminResultados";

export default function JuegoDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [juego, setJuego] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [inscrito, setInscrito] = useState(false);
  const [nivel, setNivel] = useState("");
  const [mensaje, setMensaje] = useState(null);

  // 🔹 Estado para forzar recarga de inscritos
  const [refreshInscritos, setRefreshInscritos] = useState(0);
  const [refreshResultados, setRefreshResultados] = useState(0);
  const [refreshLeaderboardState, setRefreshLeaderboardState] = useState(0);

  // 🔹 Cargar juego
  useEffect(() => {
    const fetchJuego = async () => {
      try {
        const data = await getJuegoById(id);
        setJuego(data);
      } catch {
        setError("No se pudo cargar el juego");
      } finally {
        setLoading(false);
      }
    };

    fetchJuego();
  }, [id]);

  // 🔹 Leaderboard
  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const data = await getLeaderboard(id, nivel);
        setLeaderboard(data);
      } catch (err) {
        console.error(err);
      }
    };

    fetchLeaderboard();
  }, [id, nivel, refreshLeaderboardState]);

  // 🔹 Estado inscripción
  useEffect(() => {
    if (!user) return;

    getEstadoInscripcion(id)
      .then(data => setInscrito(data.inscrito))
      .catch(() => { });
  }, [id, user]);

  // 🔹 Inscribirse
  const handleInscribirse = async () => {
    setMensaje(null);
    try {
      await inscribirseEnJuego(juego.id);

      // ✅ Eliminamos await cargarRegistros y usamos el estado
      setRefreshInscritos(prev => prev + 1);

      const estado = await getEstadoInscripcion(id);
      setInscrito(estado.inscrito);
      setMensaje("Inscripción realizada correctamente");
    } catch {
      setMensaje("No se pudo realizar la inscripción");
    }
  };

  // 🔹 Cancelar inscripción
  const handleCancelar = async () => {
    setMensaje(null);
    try {
      await cancelarInscripcion(id);
      const estado = await getEstadoInscripcion(id);
      setInscrito(estado.inscrito);
      setMensaje("Inscripción cancelada");
    } catch {
      setMensaje("No se pudo cancelar la inscripción");
    }
  };

  // 🔹 Admin: abrir/cerrar inscripciones
  const handleToggleInscripciones = async () => {
    try {
      const res = await toggleInscripciones(juego.id);
      setJuego(prev => ({
        ...prev,
        inscripciones_abiertas: res.inscripciones_abiertas,
      }));
    } catch {
      alert("No se pudo cambiar el estado de inscripciones");
    }
  };

  // 🔹 Estados base
  if (loading) return <p className="page">Cargando juego...</p>;
  if (error) return <p className="page">{error}</p>;
  if (!juego) return <p className="page">Juego no encontrado</p>;

  // Callbacks para actualizaciones en tiempo real
  const handleJugadorAdded = () => {
    setRefreshInscritos(prev => prev + 1);
    setRefreshResultados(prev => prev + 1); // 🔥 Update results table too
  };

  const handleResultSaved = () => {
    setRefreshResultados(prev => prev + 1);
    setRefreshLeaderboardState(prev => prev + 1);
  };

  return (
    <div className="page">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>{juego.nombre}</h1>
        {user?.is_admin && (
          <button onClick={() => navigate(`/juegos/editar/${juego.id}`)} style={{ padding: "0.5rem 1rem" }}>
            Editar Juego
          </button>
        )}
      </div>

      <div className="card juego-info">
        <p>{juego.descripcion || "Este juego no tiene descripción."}</p>

        {mensaje && <p>{mensaje}</p>}

        {/* 🔐 PANEL ADMIN */}
        {user?.is_admin && (
          <div className="card">
            <h3>Panel Admin</h3>

            <button onClick={handleToggleInscripciones}>
              {juego.inscripciones_abiertas
                ? "Cerrar inscripciones"
                : "Abrir inscripciones"}
            </button>

            <p>
              Estado:{" "}
              {juego.inscripciones_abiertas ? "Abiertas" : "Cerradas"}
            </p>
          </div>
        )}

        {user?.is_admin && (
          <AdminInscritos
            juegoId={juego.id}
            refresh={refreshInscritos}
            onJugadorAdded={handleJugadorAdded}
            onJugadorDeleted={handleResultSaved}
          />
        )}

        {/* Mostrar AdminResultados incluso si está cerrado o finalizar, para que el admin edite */}
        {user?.is_admin && (
          <AdminResultados
            juego={juego}
            refresh={refreshResultados}
            onResultSaved={handleResultSaved}
          />
        )}

        {!user && <p>Inicia sesión para inscribirte</p>}

        {user && juego.finalizado && <p>Este juego ya ha finalizado</p>}

        {user &&
          !juego.finalizado &&
          juego.inscripciones_abiertas &&
          !inscrito && (
            <button onClick={handleInscribirse}>
              Inscribirse
            </button>
          )}

        {user && inscrito && (
          <>
            <p>Ya estás inscrito</p>
            <button onClick={handleCancelar}>
              Cancelar inscripción
            </button>
          </>
        )}

        {user &&
          !juego.finalizado &&
          !juego.inscripciones_abiertas &&
          !inscrito && (
            <p>Inscripciones cerradas</p>
          )}
      </div>

      <div className="card leaderboard-card">
        <select value={nivel} onChange={e => setNivel(e.target.value)}>
          <option value="">Todos</option>
          <option value="amateur">Amateur</option>
          <option value="normal">Normal</option>
          <option value="experto">Experto</option>
        </select>

        <LeaderboardChart data={leaderboard} />
      </div>
    </div>
  );
}
