// Cálculos de la página de estadísticas. Son funciones puras: reciben los datos
// y devuelven un resultado, sin leer ni guardar nada.
import { ESTADOS_PEDIDO } from "./estadosPedido";

function unidadesDe(pedido) {
  return (pedido.items ?? []).reduce(
    (suma, item) => suma + Number(item.cantidad || 0),
    0
  );
}

export function resumenVentas(pedidos) {
  const totalVendido = pedidos.reduce(
    (suma, pedido) => suma + Number(pedido.total || 0),
    0
  );
  const unidades = pedidos.reduce(
    (suma, pedido) => suma + unidadesDe(pedido),
    0
  );
  const promedio = pedidos.length ? Math.round(totalVendido / pedidos.length) : 0;

  return { totalVendido, cantidad: pedidos.length, unidades, promedio };
}

// Suma las unidades de cada producto en todos los pedidos y ordena de mayor a menor.
export function productosMasVendidos(pedidos, limite = 5) {
  const porCodigo = new Map();

  pedidos
    .flatMap((pedido) => pedido.items ?? [])
    .forEach((item) => {
      const actual = porCodigo.get(item.codigo) ?? {
        id: item.codigo,
        etiqueta: item.nombre,
        valor: 0,
      };
      porCodigo.set(item.codigo, {
        ...actual,
        valor: actual.valor + Number(item.cantidad || 0),
      });
    });

  return [...porCodigo.values()]
    .sort((a, b) => b.valor - a.valor)
    .slice(0, limite);
}

export function pedidosPorEstado(pedidos) {
  return ESTADOS_PEDIDO.map((estado) => ({
    id: estado,
    etiqueta: estado,
    valor: pedidos.filter((pedido) => pedido.estado === estado).length,
  }));
}

// Total vendido en cada día con pedidos, del más antiguo al más reciente.
export function ventasPorDia(pedidos, limite = 7) {
  const porFecha = new Map();

  pedidos
    .filter((pedido) => pedido.fecha)
    .forEach((pedido) => {
      porFecha.set(
        pedido.fecha,
        (porFecha.get(pedido.fecha) ?? 0) + Number(pedido.total || 0)
      );
    });

  return [...porFecha]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-limite)
    .map(([fecha, valor]) => {
      // La fecha viene como "2026-12-01" y se muestra como "01-12".
      const [, mes, dia] = fecha.split("-");
      return { id: fecha, etiqueta: `${dia}-${mes}`, valor };
    });
}

export function productosPorCategoria(productos) {
  const conteo = new Map();

  productos.forEach((producto) => {
    conteo.set(producto.categoria, (conteo.get(producto.categoria) ?? 0) + 1);
  });

  return [...conteo]
    .map(([categoria, valor]) => ({ id: categoria, etiqueta: categoria, valor }))
    .sort((a, b) => b.valor - a.valor);
}

// Un producto está en nivel crítico cuando su stock es igual o menor al crítico.
export function esStockCritico(producto) {
  return producto.stock <= producto.stockCritico;
}

export function stockPorProducto(productos) {
  return productos
    .map((producto) => ({
      id: producto.codigo,
      etiqueta: producto.nombre,
      valor: producto.stock,
      color: esStockCritico(producto) ? "bg-danger" : "bg-success",
    }))
    .sort((a, b) => a.valor - b.valor);
}
