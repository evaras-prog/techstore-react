import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useProductos } from "./useProductos";
import { productosDeApi, simularApi } from "../testUtils";

// fetch que responde solo cuando la prueba lo decide.
function simularApiPendiente() {
  const control = {};

  vi.stubGlobal(
    "fetch",
    vi.fn(
      () =>
        new Promise((resolver, rechazar) => {
          control.responder = () =>
            resolver({
              ok: true,
              status: 200,
              json: async () => productosDeApi(),
            });
          control.fallar = () => rechazar(new Error("sin conexión"));
        })
    )
  );

  return control;
}

describe("useProductos", () => {
  it("empieza cargando y luego entrega los productos", async () => {
    simularApi(productosDeApi());

    const { result } = renderHook(() => useProductos());

    expect(result.current.cargando).toBe(true);
    await waitFor(() => expect(result.current.cargando).toBe(false));
    expect(result.current.productos).toHaveLength(6);
    expect(result.current.error).toBe("");
  });

  it("informa un error cuando la API falla", async () => {
    simularApi({ mensaje: "Error" }, 500);

    const { result } = renderHook(() => useProductos());

    await waitFor(() => expect(result.current.cargando).toBe(false));
    expect(result.current.error).toBe("No se pudieron cargar los productos.");
    expect(result.current.productos).toEqual([]);
  });

  it("ignora la respuesta si la página ya se cerró", async () => {
    const control = simularApiPendiente();
    const { result, unmount } = renderHook(() => useProductos());

    unmount();
    await act(async () => control.responder());

    expect(result.current.productos).toEqual([]);
    expect(result.current.cargando).toBe(true);
  });

  it("ignora el error si la página ya se cerró", async () => {
    const control = simularApiPendiente();
    const { result, unmount } = renderHook(() => useProductos());

    unmount();
    await act(async () => control.fallar());

    expect(result.current.error).toBe("");
  });
});
