import { Link, useParams } from "react-router-dom";

import { formatoCLP } from "../../data/datos";
import { obtenerPedidos } from "../../data/pedidosService";

// Detalle de un pedido en el panel: solo lectura para Administrador y Vendedor.
function AdminPedidoDetalle() {
  const { id } = useParams();
  const pedido = obtenerPedidos().find((p) => p.id === id);

  return (
    <div>
      <Link to="/admin/pedidos" className="btn btn-link px-0 mb-3">
        &larr; Volver al listado de pedidos
      </Link>

      {!pedido ? (
        <div className="alert alert-warning">Pedido no encontrado.</div>
      ) : (
        <>
          <h2 className="mb-3">Pedido {pedido.id}</h2>

          <dl className="row">
            <dt className="col-sm-3">Fecha</dt>
            <dd className="col-sm-9">{pedido.fecha}</dd>

            <dt className="col-sm-3">Cliente</dt>
            <dd className="col-sm-9">{pedido.cliente}</dd>

            <dt className="col-sm-3">Correo</dt>
            <dd className="col-sm-9">{pedido.correo}</dd>

            <dt className="col-sm-3">Entrega</dt>
            <dd className="col-sm-9">{pedido.entrega}</dd>

            {pedido.direccion && (
              <>
                <dt className="col-sm-3">Dirección</dt>
                <dd className="col-sm-9">
                  {[pedido.direccion, pedido.comuna, pedido.region]
                    .filter(Boolean)
                    .join(", ")}
                </dd>
              </>
            )}

            <dt className="col-sm-3">Estado</dt>
            <dd className="col-sm-9">{pedido.estado}</dd>
          </dl>

          <div className="table-responsive">
            <table className="table table-striped align-middle">
              <thead className="table-dark">
                <tr>
                  <th>Código</th>
                  <th>Producto</th>
                  <th>Cantidad</th>
                  <th>Precio unitario</th>
                  <th>Subtotal</th>
                </tr>
              </thead>

              <tbody>
                {(pedido.items ?? []).map((item) => (
                  <tr key={item.codigo}>
                    <td>{item.codigo}</td>
                    <td>{item.nombre}</td>
                    <td>{item.cantidad}</td>
                    <td>{formatoCLP(item.precioUnitario)}</td>
                    <td>{formatoCLP(item.precioUnitario * item.cantidad)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="fw-bold fs-5 text-end">
            Total: {formatoCLP(Number(pedido.total) || 0)}
          </p>
        </>
      )}
    </div>
  );
}

export default AdminPedidoDetalle;
