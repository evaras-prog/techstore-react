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

// Simula la API con una respuesta distinta por ruta. Las claves son la ruta
// ("/boletas") o método y ruta ("POST /boletas"); el valor es el cuerpo o
// { estado, datos }. Una ruta sin respuesta devuelve 404.
export function simularRutas(rutas) {
    const fetchFalso = vi.fn(async (url, opciones = {}) => {
        const ruta = url.replace(/^.*\/api\/v1/, "");
        const clave = `${opciones.method ?? "GET"} ${ruta}`;
        const respuesta = clave in rutas ? rutas[clave] : rutas[ruta];
        const { estado = 200, datos = respuesta } =
            respuesta?.estado !== undefined ? respuesta : {};
        const sinRuta = respuesta === undefined;

        return {
            ok: !sinRuta && estado < 400,
            status: sinRuta ? 404 : estado,
            json: async () => (sinRuta ? { mensaje: "No encontrado" } : datos),
        };
    });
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

// Boleta de ejemplo con el mismo formato que entrega la API.
export function boletaDeApi(cambios = {}) {
    return {
        id: 5,
        usuarioId: 3,
        usuarioNombre: "Ana Pérez",
        usuarioEmail: "ana@correo.cl",
        fecha: "2026-12-01T15:00:00Z",
        total: 159980,
        detalles: [
            {
                id: 9,
                productoId: 6,
                nombreProducto: "Teclado Mechanical K",
                cantidad: 2,
                precioUnitario: 59990,
                subtotal: 119980,
            },
            {
                id: 10,
                productoId: 1,
                nombreProducto: "Mouse Gamer",
                cantidad: 1,
                precioUnitario: 40000,
                subtotal: 40000,
            },
        ],
        ...cambios,
    };
}
