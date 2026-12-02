import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { listarPedidos } from "../../data/boletasApi";
import { formatoCLP } from "../../data/datos";

// Listado de pedidos (boletas de la API). Es de solo lectura para Administrador
// y Vendedor: la API registra las compras, pero no tiene estados ni eliminación.
function AdminPedidos() {
  const [pedidos, setPedidos] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    listarPedidos()
      .then(setPedidos)
      .catch(() => setError("No se pudieron cargar los pedidos."));
  }, []);

  return (
    <div>
      <h2 className="mb-3">Gestión de pedidos</h2>

      <p className="text-muted">Pedidos registrados en TechStore.</p>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {pedidos?.length === 0 && (
        <div className="alert alert-info">No existen pedidos registrados.</div>
      )}

      {pedidos?.length > 0 && (
        <div className="table-responsive">
          <table className="table table-sm table-striped table-hover align-middle small">
            <thead className="table-dark">
              <tr>
                <th>N° pedido</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Correo</th>
                <th>Unidades</th>
                <th>Total</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {pedidos.map((pedido) => (
                <tr key={pedido.id}>
                  <td>{pedido.id}</td>
                  <td>{pedido.fecha}</td>
                  <td>{pedido.cliente}</td>
                  <td>{pedido.correo}</td>
                  <td>
                    {pedido.items.reduce(
                      (total, item) => total + item.cantidad,
                      0
                    )}
                  </td>
                  <td>{formatoCLP(pedido.total)}</td>
                  <td>
                    <Link
                      to={`/admin/pedidos/${pedido.id}`}
                      className="btn btn-info btn-sm text-nowrap"
                    >
                      Ver detalle
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminPedidos;
