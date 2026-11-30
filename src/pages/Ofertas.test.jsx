import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Ofertas from './Ofertas';
import { CarritoProvider } from '../context/CarritoContext';
import { PRODUCTOS_BASE } from '../data/datos';
import { productosDeApi, simularApi } from '../testUtils';

// Dibuja la página y espera a que lleguen los productos de la API.
async function renderOfertas() {
  render(
    <CarritoProvider>
      <MemoryRouter>
        <Ofertas />
      </MemoryRouter>
    </CarritoProvider>
  );
  await screen.findByRole('heading', { name: 'Ofertas' });
}

describe('Ofertas', () => {
  beforeEach(() => {
    localStorage.clear();
    simularApi(productosDeApi());
  });

  it('muestra solo los productos en oferta', async () => {
    await renderOfertas();

    expect(screen.getByText('Audífonos Noise Pro')).toBeInTheDocument();
    expect(screen.getByText('Teclado Mechanical K')).toBeInTheDocument();
    expect(screen.queryByText('Laptop Ultrabook Pro')).not.toBeInTheDocument();
  });

  it('muestra un aviso cuando no hay productos en oferta', async () => {
    const sinOfertas = PRODUCTOS_BASE.map((p) => ({ ...p, oferta: false }));
    simularApi(productosDeApi(sinOfertas));

    await renderOfertas();

    expect(screen.getByText('Por ahora no hay productos en oferta.')).toBeInTheDocument();
  });
});