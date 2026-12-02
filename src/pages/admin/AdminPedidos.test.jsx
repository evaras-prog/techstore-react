import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";

import AdminPedidos from "./AdminPedidos";
import { boletaDeApi, simularApi } from "../../testUtils";

function renderPedidos() {
  return render(
    <MemoryRouter>
      <AdminPedidos />
    </MemoryRouter>
  );
}

describe("AdminPedidos", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("lista los pedidos de la API con sus unidades y total", async () => {
    simularApi([boletaDeApi()]);

    renderPedidos();

    expect(await screen.findByText("Ana Pérez")).toBeInTheDocument();
    expect(screen.getByText("ana@correo.cl")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText(/159\.980/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver detalle" })).toHaveAttribute(
      "href",
      "/admin/pedidos/5"
    );
  });

  it("es de solo lectura: no ofrece cambiar el estado ni eliminar", async () => {
    simularApi([boletaDeApi()]);

    renderPedidos();

    await screen.findByText("Ana Pérez");
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("avisa cuando no hay pedidos", async () => {
    simularApi([]);

    renderPedidos();

    expect(await screen.findByText("No existen pedidos registrados.")).toBeInTheDocument();
  });

  it("avisa si la API no responde", async () => {
    simularApi({ mensaje: "Error" }, 500);

    renderPedidos();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No se pudieron cargar los pedidos."
    );
  });
});
