import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Detalle from './Detalle';
import { CarritoProvider } from '../context/CarritoContext';
import { PRODUCTOS_BASE } from '../data/datos';
import { productosDeApi, simularApi } from '../testUtils';

// Dibuja la página y espera a que lleguen los productos de la API.
async function renderDetalle(ruta) {
  render(
    <CarritoProvider>
      <MemoryRouter initialEntries={[ruta]}>
        <Routes>
          <Route path="/producto/:codigo" element={<Detalle />} />
        </Routes>
      </MemoryRouter>
    </CarritoProvider>
  );
  await screen.findByRole('link', { name: /volver a productos/i });
}

describe('Detalle', () => {
  beforeEach(() => {
    localStorage.clear();
    simularApi(productosDeApi());
  });

  it('muestra los datos del producto indicado en la URL', async () => {
    await renderDetalle('/producto/TEC001');

    expect(
      screen.getByRole('heading', { name: 'Laptop Ultrabook Pro' })
    ).toBeInTheDocument();
    expect(screen.getByText('Computación')).toBeInTheDocument();
  });

  it('muestra un aviso y oculta el botón si el producto no existe', async () => {
    await renderDetalle('/producto/XXX');

    expect(screen.getByText('Producto no encontrado.')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /agregar al carrito/i })
    ).not.toBeInTheDocument();
  });

  it('muestra el precio de oferta y el aviso de stock bajo', async () => {
    await renderDetalle('/producto/TEC003');

    expect(screen.getByText(/99\.990/)).toBeInTheDocument();
    expect(screen.getByText(/Últimas 4 unidades/)).toBeInTheDocument();
  });

    it('agrega el producto al carrito al presionar el botón', async () => {
    await renderDetalle('/producto/TEC001');

    fireEvent.click(screen.getByRole('button', { name: /agregar al carrito/i }));

    expect(JSON.parse(localStorage.getItem('carrito'))).toHaveLength(1);
  });

  it('muestra "Sin stock" y deshabilita el botón cuando no quedan unidades', async () => {
    const sinStock = PRODUCTOS_BASE.map((p) =>
      p.codigo === 'TEC001' ? { ...p, stock: 0 } : p
    );
    simularApi(productosDeApi(sinStock));

    await renderDetalle('/producto/TEC001');

    expect(screen.getByText('Sin stock')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /agregar al carrito/i })).toBeDisabled();
  });
});