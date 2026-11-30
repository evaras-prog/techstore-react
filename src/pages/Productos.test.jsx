import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Productos from './Productos';
import { CarritoProvider } from '../context/CarritoContext';
import { productosDeApi, simularApi } from '../testUtils';

function dibujar() {
  return render(
    <CarritoProvider>
      <MemoryRouter>
        <Productos />
      </MemoryRouter>
    </CarritoProvider>
  );
}

// Dibuja la página y espera a que lleguen los productos de la API.
async function renderProductos() {
  dibujar();
  await screen.findByRole('heading', { name: 'Productos' });
}

describe('Productos', () => {
  beforeEach(() => {
    localStorage.clear();
    simularApi(productosDeApi());
  });

  it('avisa mientras carga y muestra un error si la API falla', async () => {
    simularApi({ mensaje: 'Error' }, 500);

    dibujar();

    expect(screen.getByRole('status')).toHaveTextContent('Cargando productos...');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudieron cargar los productos.'
    );
  });

  it('muestra todos los productos al inicio', async () => {
    await renderProductos();

    expect(screen.getAllByRole('button', { name: /agregar al carrito/i })).toHaveLength(6);
  });

  it('filtra los productos por el texto buscado', async () => {
    await renderProductos();

    fireEvent.change(screen.getByPlaceholderText(/buscar producto/i), {
      target: { value: 'lap' },
    });

    expect(screen.getAllByRole('button', { name: /agregar al carrito/i })).toHaveLength(1);
    expect(screen.getByText('Laptop Ultrabook Pro')).toBeInTheDocument();
  });

  it('filtra los productos por categoría', async () => {
    await renderProductos();

    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: 'Accesorios' },
    });

    expect(screen.getAllByRole('button', { name: /agregar al carrito/i })).toHaveLength(2);
    expect(screen.queryByText('Laptop Ultrabook Pro')).not.toBeInTheDocument();
  });

  it('muestra un aviso cuando ningún producto coincide', async () => {
    await renderProductos();

    fireEvent.change(screen.getByPlaceholderText(/buscar producto/i), {
      target: { value: 'zzz' },
    });

    expect(screen.getByText('No se encontraron productos.')).toBeInTheDocument();
  });
});