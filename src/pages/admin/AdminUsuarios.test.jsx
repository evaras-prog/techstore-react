import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import AdminUsuarios from "./AdminUsuarios";
import { ApiError } from "../../data/apiClient";
import { regionesComunas } from "../../data/regiones";

const api = vi.hoisted(() => ({
  listarUsuarios: vi.fn(),
  crearUsuario: vi.fn(),
  actualizarUsuario: vi.fn(),
  eliminarUsuario: vi.fn(),
}));

vi.mock("../../data/usuariosApi", () => api);

const REGION = regionesComunas[0].region;
const COMUNA = regionesComunas[0].comunas[0];

// Usuario tal como lo entrega usuariosApi (sin contraseña).
const USUARIO = {
  id: 7,
  run: "111111111",
  nombre: "Victor",
  apellidos: "Cortez",
  correo: "victor@duoc.cl",
  tipo: "Cliente",
  region: REGION,
  comuna: COMUNA,
  direccion: "Alameda 123",
};

// Lo que el panel envía a la API al crear ese mismo usuario.
const DATOS_FORMULARIO = {
  run: "111111111",
  nombre: "Victor",
  apellidos: "Cortez",
  correo: "victor@duoc.cl",
  password: "123456",
  tipo: "Cliente",
  region: REGION,
  comuna: COMUNA,
  direccion: "Alameda 123",
};

async function renderUsuarios(usuarios = []) {
  api.listarUsuarios.mockResolvedValue(usuarios);
  render(<AdminUsuarios />);

  if (usuarios.length > 0) {
    await screen.findByText(`${usuarios[0].nombre} ${usuarios[0].apellidos}`);
  } else {
    await waitFor(() => expect(api.listarUsuarios).toHaveBeenCalled());
  }
}

function escribir(etiqueta, valor) {
  fireEvent.change(screen.getByLabelText(etiqueta), {
    target: { value: valor },
  });
}

function completarFormulario(cambios = {}) {
  const datos = { ...DATOS_FORMULARIO, ...cambios };

  escribir("RUN", datos.run);
  escribir("Nombre", datos.nombre);
  escribir("Apellidos", datos.apellidos);
  escribir("Correo", datos.correo);
  escribir("Contraseña", datos.password);
  escribir("Tipo de usuario", datos.tipo);
  escribir("Región", datos.region);
  escribir("Comuna", datos.comuna);
  escribir("Dirección", datos.direccion);
}

function enviarFormulario(nombreBoton = /crear usuario/i) {
  fireEvent.submit(
    screen.getByRole("button", { name: nombreBoton }).closest("form")
  );
}

describe("AdminUsuarios", () => {
  beforeEach(() => {
    Object.values(api).forEach((mock) => mock.mockReset());

    window.scrollTo = vi.fn();
    window.confirm = vi.fn(() => true);
  });

  it("renderiza el formulario y los usuarios de la API", async () => {
    await renderUsuarios([
      USUARIO,
      { ...USUARIO, id: 8, nombre: "Admin", correo: "a@duoc.cl", tipo: "Administrador" },
      { ...USUARIO, id: 9, nombre: "Vendedor", correo: "v@duoc.cl", tipo: "Vendedor" },
    ]);

    expect(
      screen.getByRole("heading", { name: /gestión de usuarios/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /nuevo usuario/i })
    ).toBeInTheDocument();
    expect(screen.getByText("Victor Cortez")).toBeInTheDocument();
    expect(
      screen.getByText("Cliente", { selector: ".badge.bg-primary" })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Administrador", { selector: ".badge.bg-danger" })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Vendedor", { selector: ".badge.bg-warning" })
    ).toBeInTheDocument();
  });

  it("muestra un guion cuando el usuario no tiene RUN", async () => {
    await renderUsuarios([{ ...USUARIO, run: "" }]);

    expect(screen.getByText("—")).toBeInTheDocument();
  });

  it("avisa si no se pueden cargar los usuarios", async () => {
    api.listarUsuarios.mockRejectedValue(new ApiError(403, "Prohibido"));

    render(<AdminUsuarios />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No se pudieron cargar los usuarios."
    );
  });

  it("habilita las comunas al seleccionar una región", async () => {
    await renderUsuarios();

    const comuna = screen.getByLabelText("Comuna");
    expect(comuna).toBeDisabled();

    escribir("Región", REGION);

    expect(comuna).not.toBeDisabled();
    expect(screen.getByRole("option", { name: COMUNA })).toBeInTheDocument();
  });

  it.each([
    [{ run: "123456789" }, "Ingresa un RUN válido."],
    [{ nombre: "   " }, "Ingresa el nombre."],
    [{ apellidos: "   " }, "Ingresa los apellidos."],
    [{ correo: "correo-invalido" }, "Ingresa un correo válido."],
    [{ password: "123" }, "La contraseña debe tener entre 6 y 10 caracteres."],
    [{ password: "12345" }, "La contraseña debe tener entre 6 y 10 caracteres."],
    [{ password: "12345678901" }, "La contraseña debe tener entre 6 y 10 caracteres."],
    [{ direccion: "   " }, "Ingresa una dirección."],
  ])("valida los datos antes de enviarlos a la API (%j)", async (cambios, mensaje) => {
    await renderUsuarios();

    completarFormulario(cambios);
    enviarFormulario();

    expect(screen.getByRole("alert")).toHaveTextContent(mensaje);
    expect(api.crearUsuario).not.toHaveBeenCalled();
  });

  it("pide la región y la comuna", async () => {
    await renderUsuarios();

    completarFormulario({ region: "" });
    enviarFormulario();
    expect(screen.getByRole("alert")).toHaveTextContent("Selecciona una región.");

    completarFormulario({ comuna: "" });
    enviarFormulario();
    expect(screen.getByRole("alert")).toHaveTextContent("Selecciona una comuna.");
  });

  it("crea un usuario en la API y recarga la lista", async () => {
    api.listarUsuarios
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([USUARIO]);
    api.crearUsuario.mockResolvedValue(USUARIO);

    render(<AdminUsuarios />);
    await waitFor(() => expect(api.listarUsuarios).toHaveBeenCalledTimes(1));

    completarFormulario();
    enviarFormulario();

    expect(await screen.findByText("Usuario creado correctamente.")).toBeInTheDocument();
    expect(api.crearUsuario).toHaveBeenCalledWith(DATOS_FORMULARIO);
    expect(await screen.findByText("Victor Cortez")).toBeInTheDocument();
    expect(screen.getByLabelText("Nombre")).toHaveValue("");
  });

  it("muestra el mensaje de la API si no se puede crear", async () => {
    api.crearUsuario.mockRejectedValue(
      new ApiError(409, "El email ya esta registrado: victor@duoc.cl")
    );
    await renderUsuarios();

    completarFormulario();
    enviarFormulario();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "El email ya esta registrado: victor@duoc.cl"
    );
  });

  it("muestra los detalles de validación que entrega la API", async () => {
    api.crearUsuario.mockRejectedValue(
      new ApiError(400, "Datos de entrada inválidos", {
        email: "El email no es valido",
      })
    );
    await renderUsuarios();

    completarFormulario();
    enviarFormulario();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "El email no es valido"
    );
  });

  it("carga los datos del usuario al editar, con la contraseña en blanco", async () => {
    const user = userEvent.setup();
    await renderUsuarios([USUARIO]);

    await user.click(screen.getByRole("button", { name: /editar/i }));

    expect(
      screen.getByRole("heading", { name: /editar usuario victor@duoc.cl/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Nombre")).toHaveValue("Victor");
    expect(screen.getByLabelText("Correo")).toHaveValue("victor@duoc.cl");
    expect(screen.getByLabelText("Tipo de usuario")).toHaveValue("Cliente");
    expect(screen.getByLabelText("Contraseña")).toHaveValue("");
    expect(screen.getByLabelText("Contraseña")).not.toBeRequired();
    expect(screen.getByText("Déjala en blanco para no cambiarla.")).toBeInTheDocument();
    expect(window.scrollTo).toHaveBeenCalled();
  });

  it("actualiza un usuario sin cambiar la contraseña", async () => {
    const user = userEvent.setup();
    const actualizado = { ...USUARIO, nombre: "Victor Manuel" };
    api.listarUsuarios
      .mockResolvedValueOnce([USUARIO])
      .mockResolvedValueOnce([actualizado]);
    api.actualizarUsuario.mockResolvedValue(actualizado);

    render(<AdminUsuarios />);
    await screen.findByText("Victor Cortez");

    await user.click(screen.getByRole("button", { name: /editar/i }));
    escribir("Nombre", "Victor Manuel");
    await user.click(screen.getByRole("button", { name: /guardar cambios/i }));

    expect(
      await screen.findByText("Usuario actualizado correctamente.")
    ).toBeInTheDocument();
    expect(api.actualizarUsuario).toHaveBeenCalledWith(7, {
      ...DATOS_FORMULARIO,
      nombre: "Victor Manuel",
      password: "",
    });
    expect(await screen.findByText("Victor Manuel Cortez")).toBeInTheDocument();
  });

  it("al editar valida la contraseña solo si se escribió una", async () => {
    const user = userEvent.setup();
    api.actualizarUsuario.mockResolvedValue(USUARIO);
    await renderUsuarios([USUARIO]);

    await user.click(screen.getByRole("button", { name: /editar/i }));
    escribir("Contraseña", "123");
    await user.click(screen.getByRole("button", { name: /guardar cambios/i }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "La contraseña debe tener entre 6 y 10 caracteres."
    );
    expect(api.actualizarUsuario).not.toHaveBeenCalled();

    escribir("Contraseña", "nueva123");
    await user.click(screen.getByRole("button", { name: /guardar cambios/i }));

    await waitFor(() =>
      expect(api.actualizarUsuario).toHaveBeenCalledWith(
        7,
        expect.objectContaining({ password: "nueva123" })
      )
    );
  });

  it("muestra el error de la API al actualizar", async () => {
    const user = userEvent.setup();
    api.actualizarUsuario.mockRejectedValue(
      new ApiError(409, "No puedes quitar tu propio rol de administrador")
    );
    await renderUsuarios([{ ...USUARIO, tipo: "Administrador" }]);

    await user.click(screen.getByRole("button", { name: /editar/i }));
    escribir("Tipo de usuario", "Cliente");
    await user.click(screen.getByRole("button", { name: /guardar cambios/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No puedes quitar tu propio rol de administrador"
    );
  });

  it("cancela la edición y vuelve al formulario vacío", async () => {
    const user = userEvent.setup();
    await renderUsuarios([USUARIO]);

    await user.click(screen.getByRole("button", { name: /editar/i }));
    await user.click(screen.getByRole("button", { name: /cancelar/i }));

    expect(
      screen.getByRole("heading", { name: /nuevo usuario/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText("RUN")).toHaveValue("");
    expect(screen.getByLabelText("Contraseña")).toBeRequired();
  });

  it("no elimina al usuario si se cancela la confirmación", async () => {
    const user = userEvent.setup();
    window.confirm = vi.fn(() => false);
    await renderUsuarios([USUARIO]);

    await user.click(screen.getByRole("button", { name: /eliminar/i }));

    expect(window.confirm).toHaveBeenCalledWith(
      "¿Deseas eliminar al usuario Victor Cortez?"
    );
    expect(api.eliminarUsuario).not.toHaveBeenCalled();
  });

  it("elimina un usuario en la API y recarga la lista", async () => {
    const user = userEvent.setup();
    api.listarUsuarios
      .mockResolvedValueOnce([USUARIO])
      .mockResolvedValueOnce([]);
    api.eliminarUsuario.mockResolvedValue(null);

    render(<AdminUsuarios />);
    await screen.findByText("Victor Cortez");

    await user.click(screen.getByRole("button", { name: /eliminar/i }));

    expect(
      await screen.findByText("Usuario eliminado correctamente.")
    ).toBeInTheDocument();
    expect(api.eliminarUsuario).toHaveBeenCalledWith(7);
    await waitFor(() =>
      expect(screen.queryByText("Victor Cortez")).not.toBeInTheDocument()
    );
  });

  it("muestra el error de la API si no se puede eliminar", async () => {
    const user = userEvent.setup();
    api.eliminarUsuario.mockRejectedValue(
      new ApiError(409, "No puedes eliminar tu propia cuenta")
    );
    await renderUsuarios([USUARIO]);

    await user.click(screen.getByRole("button", { name: /eliminar/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No puedes eliminar tu propia cuenta"
    );
    expect(screen.getByText("Victor Cortez")).toBeInTheDocument();
  });

  it("al eliminar al usuario que se estaba editando limpia el formulario", async () => {
    const user = userEvent.setup();
    api.listarUsuarios
      .mockResolvedValueOnce([USUARIO])
      .mockResolvedValueOnce([]);
    api.eliminarUsuario.mockResolvedValue(null);

    render(<AdminUsuarios />);
    await screen.findByText("Victor Cortez");

    await user.click(screen.getByRole("button", { name: /editar/i }));
    await user.click(screen.getByRole("button", { name: /eliminar/i }));

    expect(
      await screen.findByRole("heading", { name: /nuevo usuario/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText("RUN")).toHaveValue("");
  });
});
