export default function LeaderboardTable({ data }) {
  return (
    <div className="card">
      <h2 className="card-title">Clasificación</h2>

      <table width="100%">
        <thead>
          <tr>
            <th align="left">Jugador</th>
            <th align="right">Puntos</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr key={index}>
              <td>{row.jugador}</td>
              <td align="right">{row.puntos}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
