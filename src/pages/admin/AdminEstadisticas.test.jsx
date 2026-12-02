import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import AdminEstadisticas from "./AdminEstadisticas";
import { boletaDeApi, productosDeApi, simularRutas } from "../../testUtils";

// Una compra de 2 audífonos (producto 3) a $99.990 cada uno.
const boleta = boletaDeApi({
  total: 199980,
  fecha: "2026-12-01T15:00:00Z",
  detalles: [
    {
      id: 1,
      productoId: 3,
      nombreProducto: "Audífonos Noise Pro",
      cantidad: 2,
      precioUnitario: 99990,
      subtotal: 199980,
    },
  ],
});

function barra(nombre) {
  return screen.getAllByRole("progressbar", { name: nombre });
}

describe("AdminEstadisticas", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("muestra las ventas calculadas con las boletas de la API", async () => {
    simularRutas({ "/productos": productosDeApi(), "/boletas": [boleta] });

    render(<AdminEstadisticas />);

    // Hay un solo pedido: el total, el promedio y la columna del día coinciden.
    expect(await screen.findAllByText("$199.980")).toHaveLength(3);
    expect(screen.getByText("01-12")).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Unidades vendidas por categoría" })
    ).toBeInTheDocument();
    expect(screen.getByText("(100%)")).toBeInTheDocument();
    expect(barra("Audífonos Noise Pro")[0]).toHaveAttribute("aria-valuenow", "2");
    expect(await screen.findByText("Productos por categoría")).toBeInTheDocument();
  });

  it("muestra el inventario con los productos de la API", async () => {
    simularRutas({ "/productos": productosDeApi(), "/boletas": [] });

    render(<AdminEstadisticas />);

    expect(await screen.findByText("Productos por categoría")).toBeInTheDocument();
    expect(screen.getAllByText("Todavía no hay ventas registradas.")).toHaveLength(2);
    expect(screen.getByText("No hay ventas por fecha para mostrar.")).toBeInTheDocument();
    expect(barra("Accesorios")[0]).toHaveAttribute("aria-valuenow", "2");
    expect(barra("Audífonos Noise Pro")[0].firstChild).toHaveClass("bg-danger");
    expect(barra("Teclado Mechanical K")[0].firstChild).toHaveClass("bg-success");
  });

  it("avisa si no se pueden cargar los productos y mantiene las ventas", async () => {
    simularRutas({
      "/productos": { estado: 500, datos: { mensaje: "Error" } },
      "/boletas": [boleta],
    });

    render(<AdminEstadisticas />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No se pudieron cargar los productos."
    );
    expect((await screen.findAllByText("$199.980")).length).toBeGreaterThan(0);
  });

  it("avisa si no se pueden cargar las ventas y mantiene el inventario", async () => {
    simularRutas({
      "/productos": productosDeApi(),
      "/boletas": { estado: 500, datos: { mensaje: "Error" } },
    });

    render(<AdminEstadisticas />);

    expect(await screen.findByText("No se pudieron cargar las ventas.")).toBeInTheDocument();
    expect(await screen.findByText("Productos por categoría")).toBeInTheDocument();
  });
});
