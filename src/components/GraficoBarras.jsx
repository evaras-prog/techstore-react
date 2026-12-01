// Gráfico de barras horizontales hecho con las barras de progreso de Bootstrap.
// La barra del valor más alto ocupa todo el ancho y las demás son proporcionales.
function GraficoBarras({
  titulo,
  datos,
  color = "bg-primary",
  mensajeVacio = "No hay datos para mostrar.",
}) {
  const maximo = Math.max(1, ...datos.map((dato) => dato.valor));

  return (
    <div className="card h-100">
      <div className="card-body">
        <h4 className="h6 card-title mb-3">{titulo}</h4>

        {datos.length === 0 ? (
          <p className="text-muted mb-0">{mensajeVacio}</p>
        ) : (
          <ul className="list-unstyled mb-0">
            {datos.map((dato) => (
              <li key={dato.id} className="mb-3">
                <div className="d-flex justify-content-between small">
                  <span>{dato.etiqueta}</span>
                  <strong>{dato.valor}</strong>
                </div>
                <div
                  className="progress"
                  role="progressbar"
                  aria-label={dato.etiqueta}
                  aria-valuenow={dato.valor}
                  aria-valuemin="0"
                  aria-valuemax={maximo}
                >
                  <div
                    className={`progress-bar ${dato.color ?? color}`}
                    style={{ width: `${(dato.valor / maximo) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default GraficoBarras;
