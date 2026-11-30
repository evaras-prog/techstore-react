import { api } from "./apiClient";

// La API devuelve la categoría como objeto; la tienda la usa como texto.
export function aProducto(dato) {
    return {
        ...dato,
        categoria: dato.categoria.nombre,
        categoriaId: dato.categoria.id,
    };
}

export async function listarProductos() {
    const datos = await api("/productos");
    return datos.map(aProducto);
}

export function listarCategorias() {
    return api("/categorias");
}

// Prepara el producto con el formato que espera la API.
function aDatos({ categoriaId, ...producto }) {
    return { ...producto, categoria: { id: Number(categoriaId) } };
}

export function crearProducto(producto) {
    return api("/productos", { metodo: "POST", cuerpo: aDatos(producto) });
}

export function actualizarProducto(id, producto) {
    return api(`/productos/${id}`, { metodo: "PUT", cuerpo: aDatos(producto) });
}

export function eliminarProducto(id) {
    return api(`/productos/${id}`, { metodo: "DELETE" });
}