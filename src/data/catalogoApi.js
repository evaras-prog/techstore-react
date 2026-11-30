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