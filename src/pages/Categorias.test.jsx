import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Categorias from './Categorias';
import { CarritoProvider } from '../context/CarritoContext';
import { productosDeApi, simularApi } from '../testUtils';

// Dibuja la página y espera a que lleguen los productos de la API.
async function renderCategorias() {
  render(
    <CarritoProvider>
      <MemoryRouter>
        <Categorias />
      </MemoryRouter>
    </CarritoProvider>
  );
  await screen.findByRole('heading', { name: 'Categorías' });
}

describe('Categorias', () => {
  beforeEach(() => {
    localStorage.clear();
    simularApi(productosDeApi());
  });

  it('muestra una sección por cada categoría del catálogo', async () => {
    await renderCategorias();

    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(5);
  });

  it('indica cuántos productos tiene cada categoría', async () => {
    await renderCategorias();

    const encabezado = screen.getByRole('heading', { level: 2, name: /Accesorios/ });

    expect(within(encabezado).getByText('2')).toBeInTheDocument();
  });
});