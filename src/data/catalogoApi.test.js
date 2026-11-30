import { beforeEach, describe, expect, it } from "vitest";

import {
  actualizarProducto,
  aProducto,
  crearProducto,
  eliminarProducto,
  listarCategorias,
  listarProductos,
} from "./catalogoApi";
import { CATEGORIAS_DE_API, productosDeApi, simularApi } from "../testUtils";

const PRODUCTO = {
  codigo: "TEC007",
  nombre: "Mouse Gamer",
  precio: 29990,
  categoriaId: "3",
};

describe("catalogoApi", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("convierte la categoría de la API en texto y conserva su id", () => {
    const producto = aProducto({
      id: 5,
      codigo: "TEC005",
      categoria: { id: 5, nombre: "Monitores" },
    });

    expect(producto).toEqual({
      id: 5,
      codigo: "TEC005",
      categoria: "Monitores",
      categoriaId: 5,
    });
  });

  it("lista los productos adaptados", async () => {
    simularApi(productosDeApi());

    const productos = await listarProductos();

    expect(productos).toHaveLength(6);
    expect(productos[0].categoria).toBe("Computación");
  });

  it("lista las categorías", async () => {
    const fetchFalso = simularApi(CATEGORIAS_DE_API);

    await expect(listarCategorias()).resolves.toEqual(CATEGORIAS_DE_API);
    expect(fetchFalso.mock.calls[0][0]).toContain("/categorias");
  });

  it("crea un producto enviando la categoría como objeto", async () => {
    const fetchFalso = simularApi({ id: 7 }, 201);

    await crearProducto(PRODUCTO);

    const [url, opciones] = fetchFalso.mock.calls[0];
    expect(url).toMatch(/\/productos$/);
    expect(opciones.method).toBe("POST");
    expect(JSON.parse(opciones.body)).toEqual({
      codigo: "TEC007",
      nombre: "Mouse Gamer",
      precio: 29990,
      categoria: { id: 3 },
    });
  });

  it("actualiza un producto por su id", async () => {
    const fetchFalso = simularApi({ id: 7 });

    await actualizarProducto(7, PRODUCTO);

    const [url, opciones] = fetchFalso.mock.calls[0];
    expect(url).toMatch(/\/productos\/7$/);
    expect(opciones.method).toBe("PUT");
    expect(JSON.parse(opciones.body).categoria).toEqual({ id: 3 });
  });

  it("elimina un producto por su id", async () => {
    const fetchFalso = simularApi(null, 204);

    await eliminarProducto(7);

    const [url, opciones] = fetchFalso.mock.calls[0];
    expect(url).toMatch(/\/productos\/7$/);
    expect(opciones.method).toBe("DELETE");
  });
});
