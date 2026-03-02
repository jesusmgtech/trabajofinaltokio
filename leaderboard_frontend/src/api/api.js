const BASE_URL = "/api";

async function request(url, options = {}) {
  const res = await fetch(url, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Error de red");
  }

  if (res.status === 204) {
    return null;
  }

  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

//
// AUTH
//
export const login = (data) =>
  request(`${BASE_URL}/auth/login/`, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const logout = () =>
  request(`${BASE_URL}/auth/logout/`, {
    method: "POST",
  });

export const register = (data) =>
  request(`${BASE_URL}/auth/register/`, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const getMe = () =>
  request(`${BASE_URL}/auth/me/`);

//
// JUEGOS
//
export const getJuegos = () =>
  request(`${BASE_URL}/juegos/`);

export const getJuegoById = (id) =>
  request(`${BASE_URL}/juegos/${id}/`);

export const crearJuego = (data) =>
  request(`${BASE_URL}/juegos/crear/`, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateJuego = (id, data) =>
  request(`${BASE_URL}/juegos/${id}/`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const borrarJuego = (id) =>
  request(`${BASE_URL}/juegos/${id}/`, {
    method: "DELETE",
  });

//
// INSCRIPCIONES
//
export const inscribirseEnJuego = (juegoId) =>
  request(`${BASE_URL}/juegos/${juegoId}/inscribirse/`, {
    method: "POST",
  });

export const cancelarInscripcion = (juegoId) =>
  request(`${BASE_URL}/juegos/${juegoId}/cancelar/`, {
    method: "DELETE",
  });

export const getEstadoInscripcion = (juegoId) =>
  request(`${BASE_URL}/juegos/${juegoId}/estado/`);

export const toggleInscripciones = (juegoId) =>
  request(`${BASE_URL}/juegos/${juegoId}/toggle-inscripciones/`, {
    method: "POST",
  });

export const toggleFinalizado = (juegoId) =>
  request(`${BASE_URL}/juegos/${juegoId}/toggle-finalizado/`, {
    method: "POST",
  });

//
// LEADERBOARD
//
export const getLeaderboard = (juegoId, nivel = "") => {
  const params = nivel ? `?nivel=${nivel}` : "";
  return request(`${BASE_URL}/leaderboard/${juegoId}/${params}`);
};

//
// RESULTADOS
//
export const crearResultado = (data) =>
  request(`${BASE_URL}/resultados/crear/`, {
    method: "POST",
    body: JSON.stringify(data),
  });

//
// HISTORIAL
//
export const getMiHistorial = () =>
  request(`${BASE_URL}/me/historial/`);

//
// RANKING GLOBAL
//
export const getRankingGlobal = () =>
  request(`${BASE_URL}/ranking/global/`);

//
// ADMIN TORNEOS
//
export const getInscritos = (juegoId) =>
  request(`${BASE_URL}/registros/${juegoId}/`);

export const adminRemoveJugador = (juegoId, jugadorId) =>
  request(
    `${BASE_URL}/admin-torneos/juegos/${juegoId}/remove-jugador/${jugadorId}/`,
    {
      method: "DELETE",
    }
  );

export const addJugadorManual = (juegoId, email, nombre_completo, nivel) =>
  request(
    `${BASE_URL}/admin-torneos/juegos/${juegoId}/add-jugador/`,
    {
      method: "POST",
      body: JSON.stringify({
        email,
        nombre_completo,
        nivel,
      }),
    }
  );

export const getAdminResultados = (juegoId) =>
  request(`/api/admin-torneos/juegos/${juegoId}/resultados/`);

export const setAdminResultado = (registroId, data) =>
  request(`/api/admin-torneos/resultados/${registroId}/set/`, {
    method: "POST",
    body: JSON.stringify(data),
  });

export async function getResultadosJuego(juegoId) {

  return request(
    `/api/resultados/juego/${juegoId}/`
  );

}
