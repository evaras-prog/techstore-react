// Gráfico de columnas hecho con CSS. La columna del valor más alto ocupa todo el
// alto disponible y las demás son proporcionales.
const ALTO = 160;
const COLOR = "#2a78d6";

function GraficoColumnas({
  titulo,
  datos,
  formato = String,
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
          // En pantallas angostas el gráfico se desplaza en lugar de apretarse.
          <div className="overflow-auto">
            <ul className="d-flex list-unstyled mb-0" aria-label={titulo}>
              {datos.map((dato) => (
                <li
                  key={dato.id}
                  className="flex-fill text-center small"
                  style={{ minWidth: 90 }}
                  title={`${dato.etiqueta}: ${formato(dato.valor)}`}
                >
                  <div
                    className="d-flex flex-column justify-content-end align-items-center border-bottom"
                    style={{ height: ALTO + 24 }}
                  >
                    <strong>{formato(dato.valor)}</strong>
                    <div
                      data-columna={dato.id}
                      style={{
                        width: 24,
                        height: (dato.valor / maximo) * ALTO,
                        backgroundColor: COLOR,
                        borderRadius: "4px 4px 0 0",
                      }}
                    />
                  </div>
                  <span className="text-muted">{dato.etiqueta}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default GraficoColumnas;
