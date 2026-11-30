import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";

import AdminProductoDetalle from "./AdminProductoDetalle";
import { productosDeApi, simularApi } from "../../testUtils";

function renderDetalle(codigo) {
  render(
    <MemoryRouter initialEntries={[`/admin/productos/${codigo}`]}>
      <Routes>
        <Route
          path="/admin/productos/:codigo"
          element={<AdminProductoDetalle />}
        />
      </Routes>
    </MemoryRouter>
  );
}

describe("AdminProductoDetalle", () => {
  beforeEach(() => {
    simularApi(productosDeApi());
  });

  it("muestra todos los datos del producto, sin acciones de edición", async () => {
    renderDetalle("TEC001");

    expect(
      await screen.findByRole("heading", { name: "Laptop Ultrabook Pro" })
    ).toBeInTheDocument();
    expect(screen.getByText("TEC001")).toBeInTheDocument();
    expect(screen.getByText("Computación")).toBeInTheDocument();
    expect(screen.getByText("Sin oferta")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /volver al listado de productos/i })
    ).toHaveAttribute("href", "/admin/productos");
  });

  it("muestra el precio de oferta cuando corresponde", async () => {
    renderDetalle("TEC003");

    expect(await screen.findByText(/99\.990/)).toBeInTheDocument();
    expect(screen.queryByText("Sin oferta")).not.toBeInTheDocument();
  });

  it("avisa cuando el producto no existe", async () => {
    renderDetalle("XXX");

    expect(
      await screen.findByText("Producto no encontrado.")
    ).toBeInTheDocument();
  });

  it("muestra un error si la API falla", async () => {
    simularApi({ mensaje: "Error" }, 500);

    renderDetalle("TEC001");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No se pudieron cargar los productos."
    );
  });
});
