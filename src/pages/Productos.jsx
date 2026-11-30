import { useState } from 'react';
import ProductList from '../components/ProductList';
import FiltroProductos from '../components/FiltroProductos';
import { useCarrito } from '../context/CarritoContext';
import { useProductos } from '../hooks/useProductos';
import EstadoCarga from '../components/EstadoCarga';

function Productos() {
    const { productos, cargando, error } = useProductos();
    const [busqueda, setBusqueda] = useState('');
    const [categoria, setCategoria] = useState('Todas');
    const { agregar } = useCarrito();

    const categorias = ['Todas', ...new Set(productos.map((p) => p.categoria))];

    const filtrados = productos.filter((p) => {
      const coincideTexto = p.nombre.toLowerCase().includes(busqueda.toLowerCase());
      const coincideCategoria = categoria === 'Todas' || p.categoria === categoria;
      return coincideTexto && coincideCategoria;
    });

    if (cargando || error) return <EstadoCarga error={error} />;

    return (
    <div className="container py-4">
      <h1 className="mb-4">Productos</h1>

      <FiltroProductos
        busqueda={busqueda}
        categoria={categoria}
        categorias={categorias}
        onBusquedaChange={setBusqueda}
        onCategoriaChange={setCategoria}
      />

      <ProductList productos={filtrados} onAgregar={agregar} />
    </div>
  );
}

export default Productos;