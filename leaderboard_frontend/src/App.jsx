import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import JuegosPage from "./pages/JuegosPage";
import JugadoresPage from "./pages/JugadoresPage";
import LeaderboardPage from "./pages/LeaderboardPage";
import ResultadosPage from "./pages/ResultadosPage";
import JuegoDetail from "./pages/JuegoDetail";
import Login from "./pages/Login";
import AdminRoute from "./components/AdminRoute";
import AdminPage from "./pages/AdminPage";
import CrearJuego from "./pages/CrearJuego";
import EditarJuego from "./pages/EditarJuego";
import Register from "./pages/Register";
import MiHistorial from "./pages/MiHistorial";
import RankingGlobal from "./pages/RankingGlobal"

export default function App() {
  return (
    <div className="app-layout">
      <Navbar />
      <main className="app-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/juegos" element={<JuegosPage />} />
          <Route path="/juegos/:id" element={<JuegoDetail />} />
          <Route path="/jugadores" element={<JugadoresPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/resultados"
            element={
              <ProtectedRoute>
                <ResultadosPage />
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<Login />} />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminPage />
              </AdminRoute>
            }
          />
          <Route
            path="/juegos/crear"
            element={
              <ProtectedRoute adminOnly>
                <CrearJuego />
              </ProtectedRoute>
            }
          />
          <Route
            path="/juegos/editar/:id"
            element={
              <ProtectedRoute adminOnly>
                <EditarJuego />
              </ProtectedRoute>
            }
          />
          <Route path="/mihistorial" element={<MiHistorial />} />
          <Route path="/ranking" element={<RankingGlobal />} />
        </Routes>
      </main>
    </div>
  );
}
