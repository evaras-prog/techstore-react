const CLAVE = "pedidosAdmin";

function leer() {
  const guardado = localStorage.getItem(CLAVE);

  return guardado
    ? JSON.parse(guardado)
    : [];
}

function escribir(lista) {
  localStorage.setItem(
    CLAVE,
    JSON.stringify(lista)
  );
}

// Fecha "AAAA-MM-DD" según la hora del navegador. No se usa toISOString porque
// entrega la fecha en UTC y en Chile, de noche, ya corresponde al día siguiente.
function fechaDeHoy() {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  const dia = String(hoy.getDate()).padStart(2, "0");

  return `${hoy.getFullYear()}-${mes}-${dia}`;
}

export function obtenerPedidos() {
  return leer();
}

export function crearPedido(datos) {
  const pedido = {
    ...datos,
    id: `PED-${Date.now()}`,
    fecha: fechaDeHoy(),
    estado: "Pagado",
  };

  escribir([
    ...leer(),
    pedido,
  ]);

  return pedido;
}

export function actualizarEstadoPedido(
  id,
  nuevoEstado
) {
  const lista = leer();

  const indice = lista.findIndex(
    (pedido) => pedido.id === id
  );

  if (indice === -1) {
    throw new Error(
      "Pedido no encontrado"
    );
  }

  lista[indice] = {
    ...lista[indice],
    estado: nuevoEstado,
  };

  escribir(lista);

  return lista[indice];
}

export function eliminarPedido(id) {
  const lista = leer();

  const existe = lista.some(
    (pedido) => pedido.id === id
  );

  if (!existe) {
    throw new Error(
      "Pedido no encontrado"
    );
  }

  escribir(
    lista.filter(
      (pedido) => pedido.id !== id
    )
  );
}