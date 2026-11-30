import ProductList from '../components/ProductList';
import { useCarrito } from '../context/CarritoContext';
import { useProductos } from '../hooks/useProductos';
import EstadoCarga from '../components/EstadoCarga';

function Ofertas() {
  const { productos: todos, cargando, error } = useProductos();
  const productos = todos.filter((p) => p.oferta);
  const { agregar } = useCarrito();

  if (cargando || error) return <EstadoCarga error={error} />;

  return (
    <div className="container py-4">
      <h1 className="mb-4">Ofertas</h1>
      <ProductList
        productos={productos}
        onAgregar={agregar}
        mensajeVacio="Por ahora no hay productos en oferta."
      />
    </div>
  );
}

export default Ofertas;