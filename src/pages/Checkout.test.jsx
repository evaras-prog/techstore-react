import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Checkout from './Checkout';
import CompraExitosa from './CompraExitosa';
import PagoFallido from './PagoFallido';
import { AuthProvider } from '../context/AuthContext';
import { CarritoProvider } from '../context/CarritoContext';
import { boletaDeApi, sembrarSesion, simularRutas } from '../testUtils';

const producto = {
  id: 1,
  codigo: 'TEC001',
  nombre: 'Laptop Ultrabook Pro',
  precio: 100000,
  oferta: false,
  precioOferta: 0,
  imagen: '/img/laptop.jpg',
  cantidad: 1,
};

const productoEnOferta = {
  id: 3,
  codigo: 'TEC003',
  nombre: 'Audífonos Noise Pro',
  precio: 129990,
  oferta: true,
  precioOferta: 99990,
  imagen: '/img/audifonos.jpg',
  cantidad: 1,
};

const CLIENTE = {
  nombre: 'Ana',
  apellidos: 'Pérez',
  correo: 'ana@correo.cl',
  direccion: 'Av. Providencia 1234',
  region: 'Región Metropolitana de Santiago',
  comuna: 'Santiago',
  tipo: 'Cliente',
};

// Inicia sesión como cliente y simula /boletas; el resto de rutas devuelve 404.
function prepararApi(boleta = { estado: 201, datos: boletaDeApi() }) {
  sembrarSesion(CLIENTE);
  return simularRutas({
    'POST /auth/refresh': {
      token: 'token-renovado',
      nombre: 'Ana',
      email: 'ana@correo.cl',
      rol: 'CLIENTE',
    },
    'POST /boletas': boleta,
  });
}

function renderCheckout() {
  return render(
    <AuthProvider>
      <CarritoProvider>
        <MemoryRouter initialEntries={['/checkout']}>
          <Routes>
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/compra-exitosa" element={<CompraExitosa />} />
            <Route path="/pago-fallido" element={<PagoFallido />} />
          </Routes>
        </MemoryRouter>
      </CarritoProvider>
    </AuthProvider>
  );
}

function escribir(etiqueta, valor) {
  fireEvent.change(screen.getByLabelText(etiqueta), {
    target: { value: valor },
  });
}

function completarFormulario(tarjeta) {
  escribir('Nombre', 'Ana');
  escribir('Apellidos', 'Pérez');
  escribir('Correo', 'ana@correo.cl');
  escribir('Dirección', 'Av. Siempre Viva 123');
  escribir('Región', 'Región Metropolitana de Santiago');
  escribir('Comuna', 'Santiago');
  escribir('Número de tarjeta', tarjeta);
}

function presionarPagar() {
  fireEvent.click(screen.getByRole('button', { name: /pagar/i }));
}

function solicitudesA(fetchFalso, ruta) {
  return fetchFalso.mock.calls.filter(([url]) => url.endsWith(ruta));
}

describe('Checkout', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('registra la compra en la API enviando solo producto y cantidad', async () => {
    localStorage.setItem('carrito', JSON.stringify([{ ...productoEnOferta, cantidad: 2 }]));
    const fetchFalso = prepararApi();
    renderCheckout();

    fireEvent.click(screen.getByLabelText('Retiro en tienda'));
    escribir('Número de tarjeta', '4111 1111 1111 1111');
    presionarPagar();

    expect(await screen.findByText(/¡Compra exitosa!/)).toBeInTheDocument();
    const [[, opciones]] = solicitudesA(fetchFalso, '/boletas');
    expect(opciones.method).toBe('POST');
    expect(JSON.parse(opciones.body)).toEqual({
      detalles: [{ productoId: 3, cantidad: 2 }],
    });
    // El total y los precios los entrega la API.
    expect(screen.getByText('Retiro en tienda')).toBeInTheDocument();
    expect(screen.getByText('Teclado Mechanical K')).toBeInTheDocument();
  });

  it('autocompleta los datos del formulario cuando hay sesión iniciada', () => {
    localStorage.setItem('carrito', JSON.stringify([producto]));
    prepararApi();
    renderCheckout();

    expect(screen.getByLabelText('Nombre')).toHaveValue('Ana');
    expect(screen.getByLabelText('Dirección')).toHaveValue('Av. Providencia 1234');
    expect(screen.getByLabelText('Comuna')).toHaveValue('Santiago');
  });

  it('pide iniciar sesión si el visitante tiene productos en el carrito', () => {
    localStorage.setItem('carrito', JSON.stringify([producto]));
    renderCheckout();

    expect(screen.getByText('Inicia sesión para completar tu compra.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toHaveAttribute('href', '/login');
    expect(screen.queryByRole('button', { name: /pagar/i })).not.toBeInTheDocument();
  });

  it('limpia la comuna al cambiar la región', () => {
    localStorage.setItem('carrito', JSON.stringify([producto]));
    prepararApi();
    renderCheckout();

    escribir('Región', 'Región Metropolitana de Santiago');
    escribir('Comuna', 'Santiago');
    escribir('Región', 'Región de Valparaíso');

    expect(screen.getByLabelText('Comuna')).toHaveValue('');
  });

  it('avisa cuando el carrito está vacío', () => {
    renderCheckout();

    expect(
      screen.getByText('No tienes productos en el carrito.')
    ).toBeInTheDocument();
  });

  it('muestra errores de validación al enviar el formulario vacío', () => {
    localStorage.setItem('carrito', JSON.stringify([producto]));
    prepararApi();
    renderCheckout();

    escribir('Nombre', '');
    escribir('Número de tarjeta', '');
    presionarPagar();

    expect(screen.getByText('Ingresa tu nombre.')).toBeInTheDocument();
    expect(
      screen.getByText('La tarjeta debe tener 16 dígitos.')
    ).toBeInTheDocument();
  });

  it('oculta los campos de dirección al elegir retiro en tienda', () => {
    localStorage.setItem('carrito', JSON.stringify([producto]));
    prepararApi();
    renderCheckout();

    expect(screen.getByLabelText('Dirección')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Retiro en tienda'));

    expect(screen.queryByLabelText('Dirección')).not.toBeInTheDocument();
  });

  it('completa la compra con una tarjeta aprobada y vacía el carrito', async () => {
    localStorage.setItem('carrito', JSON.stringify([producto]));
    prepararApi();
    renderCheckout();

    completarFormulario('4111 1111 1111 1111');
    presionarPagar();

    expect(await screen.findByText(/¡Compra exitosa!/)).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('carrito'))).toEqual([]);
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('rechaza una tarjeta terminada en 0000, conserva el carrito y no llama a la API', async () => {
    localStorage.setItem('carrito', JSON.stringify([producto]));
    const fetchFalso = prepararApi();
    renderCheckout();

    completarFormulario('4111 1111 1111 0000');
    presionarPagar();

    expect(await screen.findByText(/No se pudo realizar el pago/)).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('carrito'))).toHaveLength(1);
    expect(solicitudesA(fetchFalso, '/boletas')).toHaveLength(0);
  });

  it('muestra el error de la API (stock insuficiente) y conserva el carrito', async () => {
    localStorage.setItem('carrito', JSON.stringify([producto]));
    prepararApi({
      estado: 409,
      datos: { mensaje: 'Stock insuficiente para: Laptop Ultrabook Pro' },
    });
    renderCheckout();

    completarFormulario('4111 1111 1111 1111');
    presionarPagar();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Stock insuficiente para: Laptop Ultrabook Pro'
    );
    expect(JSON.parse(localStorage.getItem('carrito'))).toHaveLength(1);
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /pagar/i })).toBeEnabled()
    );
  });
});
