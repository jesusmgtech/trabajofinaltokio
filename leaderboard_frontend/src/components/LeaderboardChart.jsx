import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function LeaderboardChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="card leaderboard-card">
        <p style={{ color: "#6b7280" }}>
          Todavía no hay resultados para este juego.
        </p>
      </div>
    );
  }

  return (
    <div className="card leaderboard-card">
      <h2 className="card-title">Ranking</h2>

      <ResponsiveContainer width="100%" height={350}>
        <BarChart data={data}>
          <XAxis dataKey="jugador" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="valor" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
