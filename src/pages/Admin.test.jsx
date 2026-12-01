import { render, screen } from "@testing-library/react";
import {
  MemoryRouter,
  Route,
  Routes,
} from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import Admin from "./Admin";

vi.mock("../components/ProtectedRoute", () => ({
  default: ({ children }) => <>{children}</>,
}));

const sesion = vi.hoisted(() => ({
  usuario: { tipo: "Administrador" },
}));

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({ usuario: sesion.usuario }),
}));

vi.mock("./admin/AdminProductos", () => ({
  default: () => <div>Vista Productos Admin</div>,
}));

vi.mock("./admin/AdminUsuarios", () => ({
  default: () => <div>Vista Usuarios Admin</div>,
}));

vi.mock("./admin/AdminPedidos", () => ({
  default: () => <div>Vista Pedidos Admin</div>,
}));

vi.mock("./admin/AdminProductoDetalle", () => ({
  default: () => <div>Vista Detalle Producto</div>,
}));

vi.mock("./admin/AdminPedidoDetalle", () => ({
  default: () => <div>Vista Detalle Pedido</div>,
}));

vi.mock("./admin/AdminEstadisticas", () => ({
  default: () => <div>Vista Estadísticas</div>,
}));

function renderAdmin(ruta) {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route
          path="/admin/*"
          element={<Admin />}
        />
      </Routes>
    </MemoryRouter>
  );
}

describe("Admin", () => {
  it("renderiza el panel y sus enlaces de navegación", () => {
    renderAdmin("/admin/productos");

    expect(
      screen.getByRole("heading", {
        name: /panel de administración/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", { name: /productos/i })
    ).toHaveAttribute("href", "/admin/productos");

    expect(
      screen.getByRole("link", { name: /usuarios/i })
    ).toHaveAttribute("href", "/admin/usuarios");

    expect(
      screen.getByRole("link", { name: /pedidos/i })
    ).toHaveAttribute("href", "/admin/pedidos");
  });

  it("redirige /admin hacia productos", () => {
    renderAdmin("/admin");

    expect(
      screen.getByText("Vista Productos Admin")
    ).toBeInTheDocument();
  });

  it("muestra la administración de usuarios", () => {
    renderAdmin("/admin/usuarios");

    expect(
      screen.getByText("Vista Usuarios Admin")
    ).toBeInTheDocument();
  });

  it("muestra la administración de pedidos", () => {
    renderAdmin("/admin/pedidos");

    expect(
      screen.getByText("Vista Pedidos Admin")
    ).toBeInTheDocument();
  });

  it("muestra el detalle de un producto", () => {
    renderAdmin("/admin/productos/TEC001");

    expect(
      screen.getByText("Vista Detalle Producto")
    ).toBeInTheDocument();
  });

  it("muestra el detalle de un pedido", () => {
    renderAdmin("/admin/pedidos/PED-001");

    expect(
      screen.getByText("Vista Detalle Pedido")
    ).toBeInTheDocument();
  });

  it("muestra las estadísticas al administrador", () => {
    renderAdmin("/admin/estadisticas");

    expect(
      screen.getByRole("link", { name: /estadísticas/i })
    ).toHaveAttribute("href", "/admin/estadisticas");
    expect(screen.getByText("Vista Estadísticas")).toBeInTheDocument();
  });

  it("oculta los enlaces Usuarios y Estadísticas al vendedor", () => {
    sesion.usuario = { tipo: "Vendedor" };
    renderAdmin("/admin/productos");

    expect(
        screen.queryByRole("link", { name: /usuarios/i })
    ).not.toBeInTheDocument();
    expect(
        screen.queryByRole("link", { name: /estadísticas/i })
    ).not.toBeInTheDocument();

    sesion.usuario = { tipo: "Administrador" };
  });
});