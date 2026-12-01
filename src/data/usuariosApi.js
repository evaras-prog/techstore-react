import { api } from "./apiClient";

const TIPO_POR_ROL = {
    ADMIN: "Administrador",
    VENDEDOR: "Vendedor",
    CLIENTE: "Cliente",
};

const ROL_POR_TIPO = {
    Administrador: "ADMIN",
    Vendedor: "VENDEDOR",
    Cliente: "CLIENTE",
};

// La API usa email y rol; el panel usa correo y tipo. Los datos de contacto
// pueden venir vacíos (null) en usuarios creados antes de pedirlos.
export function aUsuario(dato) {
    return {
        id: dato.id,
        run: dato.run ?? "",
        nombre: dato.nombre,
        apellidos: dato.apellidos ?? "",
        correo: dato.email,
        tipo: TIPO_POR_ROL[dato.rol],
        region: dato.region ?? "",
        comuna: dato.comuna ?? "",
        direccion: dato.direccion ?? "",
    };
}

// Prepara el usuario con el formato que espera la API. La contraseña solo se
// envía si se escribió una: al editar, vacía significa "no cambiarla".
function aDatos({ correo, tipo, password, ...resto }) {
    return {
        ...resto,
        email: correo,
        rol: ROL_POR_TIPO[tipo],
        ...(password ? { password } : {}),
    };
}

export async function listarUsuarios() {
    const datos = await api("/usuarios");
    return datos.map(aUsuario);
}

export async function crearUsuario(usuario) {
    return aUsuario(
        await api("/usuarios", { metodo: "POST", cuerpo: aDatos(usuario) })
    );
}

export async function actualizarUsuario(id, usuario) {
    return aUsuario(
        await api(`/usuarios/${id}`, { metodo: "PUT", cuerpo: aDatos(usuario) })
    );
}

export function eliminarUsuario(id) {
    return api(`/usuarios/${id}`, { metodo: "DELETE" });
}
