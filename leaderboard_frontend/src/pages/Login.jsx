import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth(); // SOLO este login
  const navigate = useNavigate();

  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await login(form);
      navigate("/");
    } catch {
      setError("Credenciales incorrectas");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <h1>Login</h1>

      <form onSubmit={handleSubmit} className="card">
        <input
          placeholder="Usuario"
          autoFocus
          onChange={e =>
            setForm({ ...form, username: e.target.value })
          }
        />

        <input
          type="password"
          placeholder="Contraseña"
          onChange={e =>
            setForm({ ...form, password: e.target.value })
          }
        />

        {error && <p style={{ color: "red" }}>{error}</p>}

        <button disabled={loading}>
          {loading ? "Entrando..." : "Entrar"}
        </button>

        <p style={{ marginTop: "1rem" }}>
          ¿No tienes cuenta?{" "}
          <Link to="/register">Regístrate</Link>
        </p>
      </form>
    </div>
  );
}
