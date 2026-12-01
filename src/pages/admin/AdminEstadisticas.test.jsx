import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import AdminEstadisticas from "./AdminEstadisticas";
import { productosDeApi, simularApi } from "../../testUtils";

const pedido = {
  id: "PED-001",
  fecha: "2026-12-01",
  total: 199980,
  estado: "Pagado",
  items: [{ codigo: "TEC003", nombre: "Audífonos Noise Pro", cantidad: 2 }],
};

function barra(nombre) {
  return screen.getAllByRole("progressbar", { name: nombre });
}

describe("AdminEstadisticas", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("muestra las ventas calculadas con los pedidos guardados", async () => {
    localStorage.setItem("pedidosAdmin", JSON.stringify([pedido]));
    simularApi(productosDeApi());

    render(<AdminEstadisticas />);

    // Hay un solo pedido: el total, el promedio y la columna del día coinciden.
    expect(screen.getAllByText("$199.980")).toHaveLength(3);
    expect(screen.getByText("01-12")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Pedidos por estado" })).toBeInTheDocument();
    expect(screen.getByText("(100%)")).toBeInTheDocument();
    expect(barra("Audífonos Noise Pro")[0]).toHaveAttribute("aria-valuenow", "2");
    expect(await screen.findByText("Productos por categoría")).toBeInTheDocument();
  });

  it("muestra el inventario con los productos de la API", async () => {
    simularApi(productosDeApi());

    render(<AdminEstadisticas />);

    expect(screen.getByText("Todavía no hay ventas registradas.")).toBeInTheDocument();
    expect(screen.getByText("Todavía no hay pedidos.")).toBeInTheDocument();
    expect(screen.getByText("No hay ventas por fecha para mostrar.")).toBeInTheDocument();
    expect(await screen.findByText("Productos por categoría")).toBeInTheDocument();
    expect(barra("Accesorios")[0]).toHaveAttribute("aria-valuenow", "2");
    expect(barra("Audífonos Noise Pro")[0].firstChild).toHaveClass("bg-danger");
    expect(barra("Teclado Mechanical K")[0].firstChild).toHaveClass("bg-success");
  });

  it("avisa si no se pueden cargar los productos y mantiene las ventas", async () => {
    simularApi({ mensaje: "Error" }, 500);

    render(<AdminEstadisticas />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No se pudieron cargar los productos."
    );
    expect(screen.getByText("Total vendido")).toBeInTheDocument();
  });
});
