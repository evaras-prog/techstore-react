import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";

import AdminPedidoDetalle from "./AdminPedidoDetalle";

const PEDIDO = {
  id: "PED-001",
  fecha: "2026-11-30",
  cliente: "Ana Pérez",
  correo: "ana@correo.cl",
  entrega: "despacho",
  direccion: "Alameda 123",
  comuna: "Santiago",
  region: "Región Metropolitana de Santiago",
  total: 159980,
  estado: "Enviado",
  items: [
    {
      codigo: "TEC006",
      nombre: "Teclado Mechanical K",
      cantidad: 2,
      precioUnitario: 59990,
    },
  ],
};

function guardarPedidos(pedidos) {
  localStorage.setItem("pedidosAdmin", JSON.stringify(pedidos));
}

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

  it("muestra los datos y productos del pedido, sin acciones de edición", () => {
    guardarPedidos([PEDIDO]);

    renderDetalle("PED-001");

    expect(
      screen.getByRole("heading", { name: "Pedido PED-001" })
    ).toBeInTheDocument();
    expect(screen.getByText("Ana Pérez")).toBeInTheDocument();
    expect(screen.getByText("Enviado")).toBeInTheDocument();
    expect(screen.getByText(/Alameda 123, Santiago/)).toBeInTheDocument();
    expect(screen.getByText("Teclado Mechanical K")).toBeInTheDocument();
    expect(screen.getByText(/119\.980/)).toBeInTheDocument();
    expect(screen.getByText(/159\.980/)).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  });

  it("omite la dirección y admite un pedido sin productos", () => {
    guardarPedidos([
      {
        ...PEDIDO,
        entrega: "retiro",
        direccion: "",
        total: undefined,
        items: undefined,
      },
    ]);

    renderDetalle("PED-001");

    expect(screen.queryByText("Dirección")).not.toBeInTheDocument();
    expect(screen.getByText(/Total:\s*\$0/)).toBeInTheDocument();
  });

  it("avisa cuando el pedido no existe", () => {
    renderDetalle("PED-999");

    expect(screen.getByText("Pedido no encontrado.")).toBeInTheDocument();
  });
});
