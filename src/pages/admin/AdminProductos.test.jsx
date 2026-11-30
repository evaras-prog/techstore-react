import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import AdminProductos from "./AdminProductos";
import { ApiError } from "../../data/apiClient";

const api = vi.hoisted(() => ({
  listarProductos: vi.fn(),
  listarCategorias: vi.fn(),
  crearProducto: vi.fn(),
  actualizarProducto: vi.fn(),
  eliminarProducto: vi.fn(),
}));

const sesion = vi.hoisted(() => ({
  usuario: { tipo: "Administrador" },
}));

vi.mock("../../data/catalogoApi", () => api);

vi.mock("../../context/AuthContext", () => ({
  useAuth: () => ({ usuario: sesion.usuario }),
}));

const CATEGORIAS = [
  { id: 1, nombre: "Computación" },
  { id: 3, nombre: "Accesorios" },
];

const PRODUCTO = {
  id: 1,
  codigo: "TEC001",
  nombre: "Notebook Gamer",
  descripcion: "Notebook para juegos",
  precio: 899990,
  stock: 2,
  stockCritico: 3,
  categoria: "Computación",
  categoriaId: 1,
  imagen: "/img/notebook.jpg",
  oferta: true,
  precioOferta: 799990,
};

const PRODUCTO_NUEVO = {
  codigo: "TEC007",
  nombre: "Mouse Gamer",
  descripcion: "Mouse RGB",
  precio: 29990,
  stock: 10,
  stockCritico: 2,
  categoriaId: "3",
  imagen: "/img/mouse.jpg",
  oferta: false,
  precioOferta: 0,
};

// Dibuja la página y espera a que carguen las categorías.
async function renderProductos() {
  render(
    <MemoryRouter>
      <AdminProductos />
    </MemoryRouter>
  );

  await waitFor(() => expect(api.listarCategorias).toHaveBeenCalled());

  if (sesion.usuario.tipo === "Administrador") {
    await screen.findByRole("option", { name: "Accesorios" });
  }
}

function escribir(etiqueta, valor) {
  fireEvent.change(screen.getByLabelText(etiqueta), {
    target: { value: valor },
  });
}

function completarFormulario({ precio = "29990", stock = "10" } = {}) {
  escribir("Código", "tec007");
  escribir("Nombre", "Mouse Gamer");
  escribir("Descripción", "Mouse RGB");
  escribir("Precio", precio);
  escribir("Stock", stock);
  escribir("Stock crítico", "2");
  escribir("Categoría", "3");
  escribir("Ruta de imagen", "/img/mouse.jpg");
}

function enviar(nombreBoton = /crear producto/i) {
  const boton = screen.getByRole("button", { name: nombreBoton });

  fireEvent.submit(boton.closest("form"));
}

describe("AdminProductos", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    sesion.usuario = { tipo: "Administrador" };

    api.listarProductos.mockResolvedValue([PRODUCTO]);
    api.listarCategorias.mockResolvedValue(CATEGORIAS);

    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    vi.spyOn(window, "confirm").mockReturnValue(true);
  });

  it("muestra al administrador el formulario y la tabla de productos", async () => {
    await renderProductos();

    expect(
      screen.getByRole("heading", { name: /nuevo producto/i })
    ).toBeInTheDocument();
    expect(await screen.findByText("TEC001")).toBeInTheDocument();
    expect(screen.getByText("Notebook Gamer")).toBeInTheDocument();
    expect(screen.getByText("Sí")).toBeInTheDocument();
    expect(
      screen.getByText("2", { selector: ".badge.bg-danger" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /ver detalle/i })
    ).toHaveAttribute("href", "/admin/productos/TEC001");
  });

  it("muestra al vendedor la tabla en solo lectura", async () => {
    sesion.usuario = { tipo: "Vendedor" };

    await renderProductos();

    expect(await screen.findByText("TEC001")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Código")).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /ver detalle/i })
    ).toBeInTheDocument();
  });

  it("muestra un error si no se pueden cargar los datos", async () => {
    api.listarProductos.mockRejectedValue(new Error("sin conexión"));

    render(
      <MemoryRouter>
        <AdminProductos />
      </MemoryRouter>
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No se pudieron cargar los datos."
    );
  });

  it("crea un producto y vuelve a cargar el listado", async () => {
    await renderProductos();
    api.listarProductos.mockResolvedValue([
      PRODUCTO,
      { ...PRODUCTO_NUEVO, id: 7, categoria: "Accesorios" },
    ]);

    completarFormulario();
    enviar();

    expect(
      await screen.findByText("Producto creado correctamente.")
    ).toBeInTheDocument();
    expect(api.crearProducto).toHaveBeenCalledWith(PRODUCTO_NUEVO);
    expect(await screen.findByText("Mouse Gamer")).toBeInTheDocument();
  });

  it("valida que el precio sea mayor a cero", async () => {
    await renderProductos();

    completarFormulario({ precio: "0" });
    enviar();

    expect(screen.getByRole("alert")).toHaveTextContent(
      "El precio debe ser mayor a 0."
    );
    expect(api.crearProducto).not.toHaveBeenCalled();
  });

  it("valida que el stock no sea negativo", async () => {
    await renderProductos();

    completarFormulario({ stock: "-1" });
    enviar();

    expect(screen.getByRole("alert")).toHaveTextContent(
      "El stock no puede ser negativo."
    );
    expect(api.crearProducto).not.toHaveBeenCalled();
  });

  it("valida el precio cuando el producto está en oferta", async () => {
    const user = userEvent.setup();
    await renderProductos();

    completarFormulario();
    await user.click(screen.getByLabelText("Producto en oferta"));
    escribir("Precio oferta", "0");
    enviar();

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Debes ingresar un precio de oferta válido."
    );
    expect(api.crearProducto).not.toHaveBeenCalled();
  });

  it("crea un producto en oferta", async () => {
    const user = userEvent.setup();
    await renderProductos();

    completarFormulario();
    await user.click(screen.getByLabelText("Producto en oferta"));
    escribir("Precio oferta", "19990");
    enviar();

    await screen.findByText("Producto creado correctamente.");
    expect(api.crearProducto).toHaveBeenCalledWith({
      ...PRODUCTO_NUEVO,
      oferta: true,
      precioOferta: 19990,
    });
  });

  it("muestra el mensaje de la API si el código está repetido", async () => {
    api.crearProducto.mockRejectedValue(
      new ApiError(409, "Ya existe un producto con el código TEC007", {})
    );
    await renderProductos();

    completarFormulario();
    enviar();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Ya existe un producto con el código TEC007"
    );
  });

  it("muestra los detalles de validación que envía la API", async () => {
    api.crearProducto.mockRejectedValue(
      new ApiError(400, "Datos de entrada inválidos", {
        precioOfertaValido: "El precio de oferta debe ser menor al precio",
      })
    );
    await renderProductos();

    completarFormulario();
    enviar();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "El precio de oferta debe ser menor al precio"
    );
  });

  it("carga los datos de un producto al editar", async () => {
    const user = userEvent.setup();
    await renderProductos();

    await user.click(await screen.findByRole("button", { name: /editar/i }));

    expect(
      screen.getByRole("heading", { name: /editar producto TEC001/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Código")).toBeDisabled();
    expect(screen.getByLabelText("Nombre")).toHaveValue("Notebook Gamer");
    expect(screen.getByLabelText("Categoría")).toHaveValue("1");
    expect(screen.getByLabelText("Producto en oferta")).toBeChecked();
    expect(screen.getByLabelText("Precio oferta")).toHaveValue(799990);
    expect(window.scrollTo).toHaveBeenCalled();
  });

  it("deja vacío el precio de oferta al editar un producto sin oferta", async () => {
    const user = userEvent.setup();
    api.listarProductos.mockResolvedValue([
      { ...PRODUCTO, oferta: false, precioOferta: 0 },
    ]);
    await renderProductos();

    await user.click(await screen.findByRole("button", { name: /editar/i }));
    await user.click(screen.getByLabelText("Producto en oferta"));

    expect(screen.getByLabelText("Precio oferta")).toHaveValue(null);
  });

  it("actualiza un producto usando su id", async () => {
    const user = userEvent.setup();
    await renderProductos();

    await user.click(await screen.findByRole("button", { name: /editar/i }));
    escribir("Nombre", "Notebook Gamer Pro");
    enviar(/guardar cambios/i);

    expect(
      await screen.findByText("Producto actualizado correctamente.")
    ).toBeInTheDocument();
    expect(api.actualizarProducto).toHaveBeenCalledWith(
      1,
      expect.objectContaining({
        codigo: "TEC001",
        nombre: "Notebook Gamer Pro",
        categoriaId: "1",
      })
    );
  });

  it("cancela la edición y limpia el formulario", async () => {
    const user = userEvent.setup();
    await renderProductos();

    await user.click(await screen.findByRole("button", { name: /editar/i }));
    await user.click(screen.getByRole("button", { name: /cancelar/i }));

    expect(
      screen.getByRole("heading", { name: /nuevo producto/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Código")).toHaveValue("");
  });

  it("no elimina un producto si se cancela la confirmación", async () => {
    const user = userEvent.setup();
    window.confirm.mockReturnValue(false);
    await renderProductos();

    await user.click(await screen.findByRole("button", { name: /eliminar/i }));

    expect(window.confirm).toHaveBeenCalledWith(
      "¿Deseas eliminar el producto Notebook Gamer?"
    );
    expect(api.eliminarProducto).not.toHaveBeenCalled();
  });

  it("elimina un producto confirmado", async () => {
    const user = userEvent.setup();
    await renderProductos();
    const boton = await screen.findByRole("button", { name: /eliminar/i });
    api.listarProductos.mockResolvedValue([]);

    await user.click(boton);

    expect(
      await screen.findByText("Producto eliminado correctamente.")
    ).toBeInTheDocument();
    expect(api.eliminarProducto).toHaveBeenCalledWith(1);
    expect(screen.queryByText("Notebook Gamer")).not.toBeInTheDocument();
  });

  it("limpia el formulario al eliminar el producto que se estaba editando", async () => {
    const user = userEvent.setup();
    await renderProductos();

    await user.click(await screen.findByRole("button", { name: /editar/i }));
    await user.click(screen.getByRole("button", { name: /eliminar/i }));

    expect(
      await screen.findByRole("heading", { name: /nuevo producto/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Código")).toHaveValue("");
  });

  it("muestra un error si la API no permite eliminar", async () => {
    const user = userEvent.setup();
    api.eliminarProducto.mockRejectedValue(
      new ApiError(403, "No tienes permiso para esta operación")
    );
    await renderProductos();

    await user.click(await screen.findByRole("button", { name: /eliminar/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No tienes permiso para esta operación"
    );
  });
});
