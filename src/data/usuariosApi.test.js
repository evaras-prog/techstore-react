import { beforeEach, describe, expect, it } from "vitest";

import {
  actualizarUsuario,
  aUsuario,
  crearUsuario,
  eliminarUsuario,
  listarUsuarios,
} from "./usuariosApi";
import { guardarToken } from "./apiClient";
import { simularApi } from "../testUtils";

const DE_API = {
  id: 7,
  nombre: "Ana",
  email: "ana@correo.cl",
  rol: "VENDEDOR",
  run: "111111111",
  apellidos: "Pérez",
  region: "Región Metropolitana de Santiago",
  comuna: "Santiago",
  direccion: "Alameda 123",
};

const DEL_PANEL = {
  run: "111111111",
  nombre: "Ana",
  apellidos: "Pérez",
  correo: "ana@correo.cl",
  password: "secreta",
  tipo: "Vendedor",
  region: "Región Metropolitana de Santiago",
  comuna: "Santiago",
  direccion: "Alameda 123",
};

function cuerpoEnviado(fetchFalso) {
  return JSON.parse(fetchFalso.mock.calls[0][1].body);
}

describe("usuariosApi", () => {
  beforeEach(() => {
    localStorage.clear();
    guardarToken("token-de-prueba");
  });

  it("traduce email y rol al correo y tipo del panel", () => {
    expect(aUsuario(DE_API)).toEqual({
      id: 7,
      run: "111111111",
      nombre: "Ana",
      apellidos: "Pérez",
      correo: "ana@correo.cl",
      tipo: "Vendedor",
      region: "Región Metropolitana de Santiago",
      comuna: "Santiago",
      direccion: "Alameda 123",
    });
  });

  it("reemplaza los datos de contacto vacíos (null) por texto vacío", () => {
    const usuario = aUsuario({
      id: 1,
      nombre: "Administrador",
      email: "admin@techstore.cl",
      rol: "ADMIN",
      run: null,
      apellidos: null,
      region: null,
      comuna: null,
      direccion: null,
    });

    expect(usuario).toMatchObject({
      run: "",
      apellidos: "",
      region: "",
      comuna: "",
      direccion: "",
      tipo: "Administrador",
    });
  });

  it("lista los usuarios con GET /usuarios", async () => {
    const fetchFalso = simularApi([DE_API]);

    const usuarios = await listarUsuarios();

    expect(fetchFalso.mock.calls[0][0]).toContain("/usuarios");
    expect(fetchFalso.mock.calls[0][1].method).toBe("GET");
    expect(usuarios).toHaveLength(1);
    expect(usuarios[0].correo).toBe("ana@correo.cl");
  });

  it("crea un usuario con POST enviando email, rol y contraseña", async () => {
    const fetchFalso = simularApi(DE_API, 201);

    const creado = await crearUsuario(DEL_PANEL);

    expect(fetchFalso.mock.calls[0][1].method).toBe("POST");
    expect(cuerpoEnviado(fetchFalso)).toEqual({
      run: "111111111",
      nombre: "Ana",
      apellidos: "Pérez",
      email: "ana@correo.cl",
      rol: "VENDEDOR",
      password: "secreta",
      region: "Región Metropolitana de Santiago",
      comuna: "Santiago",
      direccion: "Alameda 123",
    });
    expect(creado.id).toBe(7);
  });

  it("al actualizar usa PUT con el id y no envía la contraseña si está vacía", async () => {
    const fetchFalso = simularApi(DE_API);

    await actualizarUsuario(7, { ...DEL_PANEL, password: "" });

    const [url, opciones] = fetchFalso.mock.calls[0];
    expect(url).toContain("/usuarios/7");
    expect(opciones.method).toBe("PUT");
    expect(cuerpoEnviado(fetchFalso)).not.toHaveProperty("password");
  });

  it("elimina un usuario con DELETE", async () => {
    const fetchFalso = simularApi(null, 204);

    await expect(eliminarUsuario(7)).resolves.toBeNull();

    const [url, opciones] = fetchFalso.mock.calls[0];
    expect(url).toContain("/usuarios/7");
    expect(opciones.method).toBe("DELETE");
  });
});
