import { describe, expect, it } from "vitest";

import {
  productosMasVendidos,
  productosPorCategoria,
  resumenVentas,
  stockPorProducto,
  unidadesPorCategoria,
  ventasPorDia,
} from "./estadisticas";

const laptop = { codigo: "TEC001", productoId: 1, nombre: "Laptop" };
const mouse = { codigo: "TEC007", productoId: 7, nombre: "Mouse" };

const pedidos = [
  {
    total: 1000,
    estado: "Pagado",
    items: [
      { ...laptop, cantidad: 1 },
      { ...mouse, cantidad: 2 },
    ],
  },
  { total: 2000, estado: "Enviado", items: [{ ...mouse, cantidad: 3 }] },
];

describe("estadisticas", () => {
  it("resume el total, los pedidos, las unidades y el promedio", () => {
    expect(resumenVentas(pedidos)).toEqual({
      totalVendido: 3000,
      cantidad: 2,
      unidades: 6,
      promedio: 1500,
    });
  });

  it("sin pedidos entrega todo en cero", () => {
    expect(resumenVentas([])).toEqual({
      totalVendido: 0,
      cantidad: 0,
      unidades: 0,
      promedio: 0,
    });
    expect(productosMasVendidos([])).toEqual([]);
  });

  it("tolera un pedido sin productos ni total", () => {
    expect(resumenVentas([{ estado: "Pagado" }]).unidades).toBe(0);
    expect(productosMasVendidos([{ estado: "Pagado" }])).toEqual([]);
  });

  it("ordena los productos más vendidos sumando todos los pedidos", () => {
    expect(productosMasVendidos(pedidos)).toEqual([
      { id: 7, etiqueta: "Mouse", valor: 5 },
      { id: 1, etiqueta: "Laptop", valor: 1 },
    ]);
  });

  it("respeta el límite de productos más vendidos", () => {
    expect(productosMasVendidos(pedidos, 1)).toHaveLength(1);
  });

  it("suma las unidades vendidas de cada categoría", () => {
    const productos = [
      { id: 1, categoria: "Computación" },
      { id: 7, categoria: "Accesorios" },
    ];

    expect(unidadesPorCategoria(pedidos, productos)).toEqual([
      { id: "Accesorios", etiqueta: "Accesorios", valor: 5 },
      { id: "Computación", etiqueta: "Computación", valor: 1 },
    ]);
  });

  it("agrupa en Otras las categorías que exceden el límite y usa Sin categoría", () => {
    const productos = [
      { id: 1, categoria: "Computación" },
      { id: 7, categoria: "Accesorios" },
    ];
    const sinCatalogo = [{ items: [{ productoId: 99, cantidad: 4 }] }];

    expect(unidadesPorCategoria(sinCatalogo, productos)).toEqual([
      { id: "Sin categoría", etiqueta: "Sin categoría", valor: 4 },
    ]);
    expect(unidadesPorCategoria(pedidos, productos, 1)).toEqual([
      { id: "Accesorios", etiqueta: "Accesorios", valor: 5 },
      { id: "Otras", etiqueta: "Otras", valor: 1 },
    ]);
  });

  it("suma las ventas de cada día y las ordena por fecha", () => {
    const conFecha = [
      { fecha: "2026-12-01", total: 500 },
      { fecha: "2026-11-30", total: 1000 },
      { fecha: "2026-12-01", total: 250 },
      { total: 999 },
    ];

    expect(ventasPorDia(conFecha)).toEqual([
      { id: "2026-11-30", etiqueta: "30-11", valor: 1000 },
      { id: "2026-12-01", etiqueta: "01-12", valor: 750 },
    ]);
  });

  it("conserva solo los días más recientes", () => {
    const conFecha = [
      { fecha: "2026-11-29", total: 1 },
      { fecha: "2026-11-30" },
      { fecha: "2026-12-01", total: 3 },
    ];

    expect(ventasPorDia(conFecha, 2).map((dia) => dia.valor)).toEqual([0, 3]);
  });

  it("cuenta los productos de cada categoría", () => {
    const productos = [
      { categoria: "Tablets" },
      { categoria: "Accesorios" },
      { categoria: "Accesorios" },
    ];

    expect(productosPorCategoria(productos)).toEqual([
      { id: "Accesorios", etiqueta: "Accesorios", valor: 2 },
      { id: "Tablets", etiqueta: "Tablets", valor: 1 },
    ]);
  });

  it("ordena el stock de menor a mayor y marca en rojo el nivel crítico", () => {
    const productos = [
      { ...laptop, stock: 8, stockCritico: 3 },
      { ...mouse, stock: 3, stockCritico: 3 },
    ];

    expect(stockPorProducto(productos)).toEqual([
      { id: "TEC007", etiqueta: "Mouse", valor: 3, color: "bg-danger" },
      { id: "TEC001", etiqueta: "Laptop", valor: 8, color: "bg-success" },
    ]);
  });
});
