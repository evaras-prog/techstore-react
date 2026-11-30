import { vi } from "vitest";

import { PRODUCTOS_BASE } from "./data/datos";

const ROLES = {
    Administrador: "ADMIN",
    Vendedor: "VENDEDOR",
    Cliente: "CLIENTE",
};

// Simula la respuesta de fetch con el cuerpo y el estado indicados.
export function simularApi(datos, estado = 200) {
    const fetchFalso = vi.fn(async () => ({
        ok: estado < 400,
        status: estado,
        json: async () => datos,
    }));
    vi.stubGlobal("fetch", fetchFalso);
    return fetchFalso;
}

// Deja una sesión iniciada: token + usuario guardados y /auth/refresh simulado.
export function sembrarSesion(usuario) {
    localStorage.setItem("token", "token-de-prueba");
    localStorage.setItem("usuarioActivo", JSON.stringify(usuario));
    simularApi({
        token: "token-renovado",
        nombre: usuario.nombre,
        email: usuario.correo ?? "",
        rol: ROLES[usuario.tipo],
    });
}

export const CATEGORIAS_DE_API = [
    "Computación",
    "Telefonía",
    "Accesorios",
    "Tablets",
    "Monitores",
].map((nombre, indice) => ({ id: indice + 1, nombre }));

// Productos de ejemplo con el mismo formato que entrega la API.
export function productosDeApi(productos = PRODUCTOS_BASE) {
    return productos.map((producto, indice) => ({
        ...producto,
        id: indice + 1,
        categoria: CATEGORIAS_DE_API.find((c) => c.nombre === producto.categoria),
    }));
}
