import { Link, useParams } from "react-router-dom";

import EstadoCarga from "../../components/EstadoCarga";
import { formatoCLP } from "../../data/datos";
import { useProductos } from "../../hooks/useProductos";

// Detalle de un producto en el panel: solo lectura para Administrador y Vendedor.
function AdminProductoDetalle() {
  const { codigo } = useParams();
  const { productos, cargando, error } = useProductos();

  if (cargando || error) return <EstadoCarga error={error} />;

  const producto = productos.find((p) => p.codigo === codigo);

  return (
    <div>
      <Link to="/admin/productos" className="btn btn-link px-0 mb-3">
        &larr; Volver al listado de productos
      </Link>

      {!producto ? (
        <div className="alert alert-warning">Producto no encontrado.</div>
      ) : (
        <>
          <h2 className="mb-3">{producto.nombre}</h2>

          <div className="row g-4">
            <div className="col-12 col-lg-4">
              <img
                src={producto.imagen}
                alt={producto.nombre}
                className="img-fluid rounded border p-3"
              />
            </div>

            <div className="col-12 col-lg-8">
              <dl className="row">
                <dt className="col-sm-4">Código</dt>
                <dd className="col-sm-8">{producto.codigo}</dd>

                <dt className="col-sm-4">Categoría</dt>
                <dd className="col-sm-8">{producto.categoria}</dd>

                <dt className="col-sm-4">Descripción</dt>
                <dd className="col-sm-8">{producto.descripcion}</dd>

                <dt className="col-sm-4">Precio</dt>
                <dd className="col-sm-8">{formatoCLP(producto.precio)}</dd>

                <dt className="col-sm-4">Precio oferta</dt>
                <dd className="col-sm-8">
                  {producto.oferta
                    ? formatoCLP(producto.precioOferta)
                    : "Sin oferta"}
                </dd>

                <dt className="col-sm-4">Stock</dt>
                <dd className="col-sm-8">{producto.stock}</dd>

                <dt className="col-sm-4">Stock crítico</dt>
                <dd className="col-sm-8">{producto.stockCritico}</dd>
              </dl>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default AdminProductoDetalle;
