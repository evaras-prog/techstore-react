import { useEffect, useState } from "react";

import EstadoCarga from "../../components/EstadoCarga";
import GraficoBarras from "../../components/GraficoBarras";
import GraficoColumnas from "../../components/GraficoColumnas";
import GraficoDona from "../../components/GraficoDona";
import { formatoCLP } from "../../data/datos";
import { listarPedidos } from "../../data/boletasApi";
import {
  esStockCritico,
  productosMasVendidos,
  productosPorCategoria,
  resumenVentas,
  stockPorProducto,
  unidadesPorCategoria,
  ventasPorDia,
} from "../../data/estadisticas";
import { useProductos } from "../../hooks/useProductos";

function Indicador({ titulo, valor }) {
  return (
    <div className="col-6 col-xl-3">
      <div className="card h-100 text-center">
        <div className="card-body">
          <p className="text-muted small mb-1">{titulo}</p>
          <p className="fs-4 fw-bold mb-0">{valor}</p>
        </div>
      </div>
    </div>
  );
}

function AdminEstadisticas() {
  // Productos y pedidos (boletas) vienen de la API.
  const { productos, cargando, error } = useProductos();
  const [pedidos, setPedidos] = useState([]);
  const [errorVentas, setErrorVentas] = useState("");

  useEffect(() => {
    listarPedidos()
      .then(setPedidos)
      .catch(() => setErrorVentas("No se pudieron cargar las ventas."));
  }, []);

  const ventas = resumenVentas(pedidos);
  const criticos = productos.filter(esStockCritico);

  return (
    <div>
      <h2 className="mb-3">Estadísticas</h2>
      <p className="text-muted">Resumen de ventas e inventario de TechStore.</p>

      <h3 className="h5 mt-4">Ventas</h3>
      <p className="small text-muted">
        Considera todos los pedidos registrados en la API.
      </p>

      {errorVentas && (
        <div className="alert alert-danger" role="alert">
          {errorVentas}
        </div>
      )}

      <div className="row g-3 mb-3">
        <Indicador titulo="Total vendido" valor={formatoCLP(ventas.totalVendido)} />
        <Indicador titulo="Pedidos" valor={ventas.cantidad} />
        <Indicador titulo="Unidades vendidas" valor={ventas.unidades} />
        <Indicador titulo="Promedio por pedido" valor={formatoCLP(ventas.promedio)} />
      </div>

      <div className="row g-3">
        <div className="col-12">
          <GraficoColumnas
            titulo="Ventas por día (últimos 7 días con pedidos)"
            datos={ventasPorDia(pedidos)}
            formato={formatoCLP}
            mensajeVacio="No hay ventas por fecha para mostrar."
          />
        </div>
        <div className="col-12 col-lg-6">
          <GraficoBarras
            titulo="Productos más vendidos (unidades)"
            datos={productosMasVendidos(pedidos)}
            mensajeVacio="Todavía no hay ventas registradas."
          />
        </div>
        <div className="col-12 col-lg-6">
          <GraficoDona
            titulo="Unidades vendidas por categoría"
            datos={unidadesPorCategoria(pedidos, productos)}
            unidad="unidades"
            mensajeVacio="Todavía no hay ventas registradas."
          />
        </div>
      </div>

      <h3 className="h5 mt-4">Inventario</h3>

      {cargando || error ? (
        <EstadoCarga error={error} />
      ) : (
        <>
          <div className="row g-3 mb-3">
            <Indicador titulo="Productos" valor={productos.length} />
            <Indicador titulo="En stock crítico" valor={criticos.length} />
          </div>

          <div className="row g-3">
            <div className="col-12 col-lg-6">
              <GraficoBarras
                titulo="Productos por categoría"
                datos={productosPorCategoria(productos)}
              />
            </div>
            <div className="col-12 col-lg-6">
              <GraficoBarras
                titulo="Stock por producto (en rojo: nivel crítico)"
                datos={stockPorProducto(productos)}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default AdminEstadisticas;
