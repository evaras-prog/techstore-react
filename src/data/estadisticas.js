// Cálculos de la página de estadísticas. Son funciones puras: reciben los datos
// y devuelven un resultado, sin leer ni guardar nada.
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
  const porProducto = new Map();

  pedidos
    .flatMap((pedido) => pedido.items ?? [])
    .forEach((item) => {
      const actual = porProducto.get(item.productoId) ?? {
        id: item.productoId,
        etiqueta: item.nombre,
        valor: 0,
      };
      porProducto.set(item.productoId, {
        ...actual,
        valor: actual.valor + Number(item.cantidad || 0),
      });
    });

  return [...porProducto.values()]
    .sort((a, b) => b.valor - a.valor)
    .slice(0, limite);
}

// Unidades vendidas por categoría. La boleta guarda el producto, no su categoría,
// así que se busca en el catálogo; un producto que ya no existe va a "Sin categoría".
// Se muestran las categorías más vendidas y el resto se junta en "Otras", para que
// el gráfico no tenga más tramos que colores.
export function unidadesPorCategoria(pedidos, productos, limite = 3) {
  const categoriaDe = new Map(
    productos.map((producto) => [producto.id, producto.categoria])
  );
  const totales = new Map();

  pedidos
    .flatMap((pedido) => pedido.items ?? [])
    .forEach((item) => {
      const categoria = categoriaDe.get(item.productoId) ?? "Sin categoría";
      totales.set(
        categoria,
        (totales.get(categoria) ?? 0) + Number(item.cantidad || 0)
      );
    });

  const ordenadas = [...totales]
    .map(([categoria, valor]) => ({ id: categoria, etiqueta: categoria, valor }))
    .sort((a, b) => b.valor - a.valor);
  const resto = ordenadas.slice(limite).reduce((suma, c) => suma + c.valor, 0);

  return resto > 0
    ? [...ordenadas.slice(0, limite), { id: "Otras", etiqueta: "Otras", valor: resto }]
    : ordenadas;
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
