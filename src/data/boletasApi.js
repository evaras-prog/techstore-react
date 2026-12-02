import { api } from "./apiClient";

// La API entrega la fecha como instante en UTC. Se muestra el día según la hora
// del navegador: en Chile, de noche, el día UTC ya sería el siguiente.
function fechaLocal(instante) {
    const fecha = new Date(instante);
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");

    return `${fecha.getFullYear()}-${mes}-${dia}`;
}

// La API habla de boletas y detalles; la interfaz, de pedidos e ítems.
export function aPedido(boleta) {
    return {
        id: boleta.id,
        fecha: fechaLocal(boleta.fecha),
        cliente: boleta.usuarioNombre,
        correo: boleta.usuarioEmail,
        total: boleta.total,
        items: boleta.detalles.map((detalle) => ({
            productoId: detalle.productoId,
            nombre: detalle.nombreProducto,
            cantidad: detalle.cantidad,
            precioUnitario: detalle.precioUnitario,
            subtotal: detalle.subtotal,
        })),
    };
}

// Solo Administrador y Vendedor pueden consultar las boletas.
export async function listarPedidos() {
    const datos = await api("/boletas");
    return datos.map(aPedido);
}

export async function obtenerPedido(id) {
    return aPedido(await api(`/boletas/${id}`));
}

// Registra la compra. La API toma el comprador del token, calcula los precios y
// descuenta el stock: solo se envía qué producto y cuántas unidades.
export async function crearPedido(items) {
    const cuerpo = {
        detalles: items.map((item) => ({
            productoId: item.id,
            cantidad: item.cantidad,
        })),
    };

    return aPedido(await api("/boletas", { metodo: "POST", cuerpo }));
}
