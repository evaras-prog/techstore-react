import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { obtenerPedido } from "../../data/boletasApi";
import { formatoCLP } from "../../data/datos";

// Detalle de un pedido en el panel: solo lectura para Administrador y Vendedor.
function AdminPedidoDetalle() {
  const { id } = useParams();
  const [pedido, setPedido] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    obtenerPedido(id)
      .then(setPedido)
      .catch((falla) =>
        setError(
          falla.estado === 404
            ? "Pedido no encontrado."
            : "No se pudo cargar el pedido."
        )
      );
  }, [id]);

  return (
    <div>
      <Link to="/admin/pedidos" className="btn btn-link px-0 mb-3">
        &larr; Volver al listado de pedidos
      </Link>

      {error && <div className="alert alert-warning">{error}</div>}

      {pedido && (
        <>
          <h2 className="mb-3">Pedido {pedido.id}</h2>

          <dl className="row">
            <dt className="col-sm-3">Fecha</dt>
            <dd className="col-sm-9">{pedido.fecha}</dd>

            <dt className="col-sm-3">Cliente</dt>
            <dd className="col-sm-9">{pedido.cliente}</dd>

            <dt className="col-sm-3">Correo</dt>
            <dd className="col-sm-9">{pedido.correo}</dd>
          </dl>

          <div className="table-responsive">
            <table className="table table-striped align-middle">
              <thead className="table-dark">
                <tr>
                  <th>Producto</th>
                  <th>Cantidad</th>
                  <th>Precio unitario</th>
                  <th>Subtotal</th>
                </tr>
              </thead>

              <tbody>
                {pedido.items.map((item) => (
                  <tr key={item.productoId}>
                    <td>{item.nombre}</td>
                    <td>{item.cantidad}</td>
                    <td>{formatoCLP(item.precioUnitario)}</td>
                    <td>{formatoCLP(item.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="fw-bold fs-5 text-end">
            Total: {formatoCLP(pedido.total)}
          </p>
        </>
      )}
    </div>
  );
}

export default AdminPedidoDetalle;
