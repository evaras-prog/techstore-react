// Gráfico de dona hecho con SVG: cada dato es un círculo del que solo se dibuja
// un tramo del borde, proporcional a su parte del total.

// Con este radio la circunferencia mide 100, así el largo de cada tramo es
// directamente su porcentaje.
const RADIO = 100 / (2 * Math.PI);
const SEPARACION = 0.5;

// Colores en orden fijo: cada dato conserva el suyo aunque cambien los valores.
const COLORES = ["#2a78d6", "#eb6834", "#1baf7a", "#eda100"];

function GraficoDona({
  titulo,
  datos,
  unidad = "total",
  mensajeVacio = "No hay datos para mostrar.",
}) {
  const total = datos.reduce((suma, dato) => suma + dato.valor, 0);

  const partes = datos.map((dato, indice) => ({
    ...dato,
    color: COLORES[indice % COLORES.length],
    porcentaje: total ? (dato.valor / total) * 100 : 0,
    // Punto de la circunferencia donde parte este tramo.
    inicio: total
      ? (datos.slice(0, indice).reduce((suma, d) => suma + d.valor, 0) / total) * 100
      : 0,
  }));

  const visibles = partes.filter((parte) => parte.valor > 0);
  const separacion = visibles.length > 1 ? SEPARACION : 0;

  return (
    <div className="card h-100">
      <div className="card-body">
        <h4 className="h6 card-title mb-3">{titulo}</h4>

        {total === 0 ? (
          <p className="text-muted mb-0">{mensajeVacio}</p>
        ) : (
          <div className="d-flex flex-wrap align-items-center justify-content-center gap-4">
            <svg viewBox="0 0 42 42" width="168" height="168" role="img" aria-label={titulo}>
              {visibles.map((parte) => (
                <circle
                  key={parte.id}
                  data-segmento={parte.id}
                  cx="21"
                  cy="21"
                  r={RADIO}
                  fill="none"
                  stroke={parte.color}
                  strokeWidth="6"
                  strokeDasharray={`${parte.porcentaje - separacion} ${100 - parte.porcentaje + separacion}`}
                  // 25 hace que el primer tramo comience arriba y no a la derecha.
                  strokeDashoffset={25 - parte.inicio}
                >
                  <title>{`${parte.etiqueta}: ${parte.valor} (${Math.round(parte.porcentaje)}%)`}</title>
                </circle>
              ))}
              <text x="21" y="21" textAnchor="middle" fontSize="7" fontWeight="700" fill="#212529">
                {total}
              </text>
              <text x="21" y="25.5" textAnchor="middle" fontSize="3" fill="#6c757d">
                {unidad}
              </text>
            </svg>

            <ul className="list-unstyled small mb-0">
              {partes.map((parte) => (
                <li key={parte.id} className="d-flex align-items-center gap-2 mb-1">
                  <span
                    aria-hidden="true"
                    className="d-inline-block rounded-1"
                    style={{ width: 12, height: 12, backgroundColor: parte.color }}
                  />
                  <span>{parte.etiqueta}:</span>
                  <strong>{parte.valor}</strong>
                  <span className="text-muted">({Math.round(parte.porcentaje)}%)</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default GraficoDona;
