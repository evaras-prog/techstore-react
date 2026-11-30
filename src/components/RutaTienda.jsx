import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// El Vendedor solo ve productos y órdenes: cualquier página de la tienda
// lo devuelve a su panel.
function RutaTienda() {
  const { usuario } = useAuth();

  if (usuario?.tipo === 'Vendedor') {
    return <Navigate to="/admin/productos" replace />;
  }

  return <Outlet />;
}

export default RutaTienda;
