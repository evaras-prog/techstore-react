import { beforeEach, describe, expect, it } from "vitest";

import { aPedido, crearPedido, listarPedidos, obtenerPedido } from "./boletasApi";
import { guardarToken } from "./apiClient";
import { boletaDeApi, simularApi } from "../testUtils";

describe("boletasApi", () => {
  beforeEach(() => {
    localStorage.clear();
    guardarToken("token-de-prueba");
  });

  it("traduce la boleta a un pedido con los datos del comprador y sus ítems", () => {
    const pedido = aPedido(boletaDeApi());

    expect(pedido).toMatchObject({
      id: 5,
      cliente: "Ana Pérez",
      correo: "ana@correo.cl",
      total: 159980,
    });
    expect(pedido.items[0]).toEqual({
      productoId: 6,
      nombre: "Teclado Mechanical K",
      cantidad: 2,
      precioUnitario: 59990,
      subtotal: 119980,
    });
  });

  it("entrega la fecha como día según la hora del navegador", () => {
    // Mediodía UTC cae el mismo día en cualquier zona horaria razonable.
    const pedido = aPedido(boletaDeApi({ fecha: "2026-12-01T12:00:00Z" }));

    expect(pedido.fecha).toBe("2026-12-01");
  });

  it("lista los pedidos con GET /boletas", async () => {
    const fetchFalso = simularApi([boletaDeApi()]);

    const pedidos = await listarPedidos();

    expect(fetchFalso.mock.calls[0][0]).toContain("/boletas");
    expect(fetchFalso.mock.calls[0][1].method).toBe("GET");
    expect(pedidos).toHaveLength(1);
    expect(pedidos[0].correo).toBe("ana@correo.cl");
  });

  it("obtiene un pedido con GET /boletas/{id}", async () => {
    const fetchFalso = simularApi(boletaDeApi());

    const pedido = await obtenerPedido(5);

    expect(fetchFalso.mock.calls[0][0]).toContain("/boletas/5");
    expect(pedido.id).toBe(5);
  });

  it("registra la compra con POST enviando solo producto y cantidad", async () => {
    const fetchFalso = simularApi(boletaDeApi(), 201);

    const pedido = await crearPedido([
      { id: 6, codigo: "TEC006", nombre: "Teclado", precio: 59990, cantidad: 2 },
    ]);

    const [url, opciones] = fetchFalso.mock.calls[0];
    expect(url).toContain("/boletas");
    expect(opciones.method).toBe("POST");
    expect(JSON.parse(opciones.body)).toEqual({
      detalles: [{ productoId: 6, cantidad: 2 }],
    });
    expect(pedido.total).toBe(159980);
  });
});
