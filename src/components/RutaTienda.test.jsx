import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import RutaTienda from './RutaTienda';
import { AuthProvider } from '../context/AuthContext';
import { sembrarSesion } from '../testUtils';

function renderTienda() {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/productos']}>
        <Routes>
          <Route element={<RutaTienda />}>
            <Route path="/productos" element={<p>Catálogo de la tienda</p>} />
          </Route>
          <Route path="/admin/productos" element={<p>Panel de productos</p>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );
}

describe('RutaTienda', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('deja entrar a la tienda a un visitante sin sesión', () => {
    renderTienda();

    expect(screen.getByText('Catálogo de la tienda')).toBeInTheDocument();
  });

  it('deja entrar a la tienda a un cliente', () => {
    sembrarSesion({ nombre: 'Ana', tipo: 'Cliente' });
    renderTienda();

    expect(screen.getByText('Catálogo de la tienda')).toBeInTheDocument();
  });

  it('deja entrar a la tienda a un administrador', () => {
    sembrarSesion({ nombre: 'Admin', tipo: 'Administrador' });
    renderTienda();

    expect(screen.getByText('Catálogo de la tienda')).toBeInTheDocument();
  });

  it('envía al vendedor a su panel', () => {
    sembrarSesion({ nombre: 'Vendedor', tipo: 'Vendedor' });
    renderTienda();

    expect(screen.getByText('Panel de productos')).toBeInTheDocument();
    expect(screen.queryByText('Catálogo de la tienda')).not.toBeInTheDocument();
  });
});
