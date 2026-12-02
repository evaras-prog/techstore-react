import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";

import AdminPedidoDetalle from "./AdminPedidoDetalle";
import { boletaDeApi, simularApi } from "../../testUtils";

function renderDetalle(id) {
  render(
    <MemoryRouter initialEntries={[`/admin/pedidos/${id}`]}>
      <Routes>
        <Route path="/admin/pedidos/:id" element={<AdminPedidoDetalle />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("AdminPedidoDetalle", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("muestra los datos y productos del pedido, sin acciones de edición", async () => {
    const fetchFalso = simularApi(boletaDeApi());

    renderDetalle(5);

    expect(await screen.findByRole("heading", { name: "Pedido 5" })).toBeInTheDocument();
    expect(fetchFalso.mock.calls[0][0]).toContain("/boletas/5");
    expect(screen.getByText("Ana Pérez")).toBeInTheDocument();
    expect(screen.getByText("Teclado Mechanical K")).toBeInTheDocument();
    expect(screen.getByText(/119\.980/)).toBeInTheDocument();
    expect(screen.getByText(/Total:\s*\$159\.980/)).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  });

  it("avisa cuando el pedido no existe", async () => {
    simularApi({ mensaje: "Boleta no encontrada: 99" }, 404);

    renderDetalle(99);

    expect(await screen.findByText("Pedido no encontrado.")).toBeInTheDocument();
  });

  it("avisa si la API falla", async () => {
    simularApi({ mensaje: "Error" }, 500);

    renderDetalle(5);

    expect(await screen.findByText("No se pudo cargar el pedido.")).toBeInTheDocument();
  });
});
