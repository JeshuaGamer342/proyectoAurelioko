import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import ProductCardHombre from './ProductCardHombre';

// Importa TODAS las imágenes de assets dinámicamente por nombre de archivo
const todosLosAssets = import.meta.glob('../assets/*', { eager: true });

const getImagenPorFilename = (filename) => {
  if (!filename) return null;
  const key = `../assets/${filename}`;
  return todosLosAssets[key]?.default || null;
};

import playeraHombre1  from '../assets/playeraHombre1.jpg';
import playeraHombre2  from '../assets/playeraHombre2.jpg';
import playeraHombre3  from '../assets/playeraHombre3.jpg';
import pantalonHombre1 from '../assets/pantalonHombre1.jpg';
import pantalonHombre2 from '../assets/pantalonHombre2.jpg';
import pantalonHombre3 from '../assets/pantalonHombre3.jpg';

const IMAGENES_FIJAS = {
  7:  playeraHombre1,
  8:  playeraHombre2,
  9:  playeraHombre3,
  10: pantalonHombre1,
  11: pantalonHombre2,
  12: pantalonHombre3,
};

const FALLBACK_PLAYERA  = playeraHombre1;
const FALLBACK_PANTALON = pantalonHombre1;
const ID_CATEGORIA_HOMBRE = 2;

const ProductGridHombre = ({ categoria = 'playeras' }) => {
  const [productos, setProductos]     = useState([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(null);
  const [filtroTalla, setFiltroTalla] = useState('Todas');
  const [filtroColor, setFiltroColor] = useState('Todos');
  const [precioMin, setPrecioMin]     = useState('');
  const [precioMax, setPrecioMax]     = useState('');

  useEffect(() => {
    const cargar = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`http://localhost:4000/api/productos?categoria=${ID_CATEGORIA_HOMBRE}`);
        setProductos(res.data || []);
      } catch (err) {
        console.error('Error al cargar productos hombre:', err);
        setError('No se pudieron cargar los productos.');
      } finally {
        setLoading(false);
      }
    };
    cargar();
  }, []);

  const productosPorCategoria = useMemo(() => {
    const idTipo = categoria === 'playeras' ? 1 : 2;
    return productos.filter(p => p.id_tipo === idTipo);
  }, [productos, categoria]);

  const ORDEN_TALLAS = ["S", "M", "L", "XL", "XXL"];

  const tallasUnicas = useMemo(() => {
    const set = new Set();
    productosPorCategoria.forEach(p => p.variantes?.forEach(v => v.talla && set.add(v.talla)));
    const sorted = Array.from(set).sort((a, b) => {
      const ia = ORDEN_TALLAS.indexOf(a);
      const ib = ORDEN_TALLAS.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
    return [...sorted, "Todas"];
  }, [productosPorCategoria]);

  const coloresUnicos = useMemo(() => {
    const set = new Set(['Todos']);
    productosPorCategoria.forEach(p => p.variantes?.forEach(v => v.color && set.add(v.color)));
    return Array.from(set).sort();
  }, [productosPorCategoria]);

  const productosFiltrados = useMemo(() => {
    return productosPorCategoria.filter(p => {
      const precio    = parseFloat(p.precio);
      const minOk     = !precioMin || precio >= parseFloat(precioMin);
      const maxOk     = !precioMax || precio <= parseFloat(precioMax);
      const tieneTalla = filtroTalla === 'Todas' || p.variantes?.some(v => v.talla === filtroTalla);
      const tieneColor = filtroColor === 'Todos'  || p.variantes?.some(v => v.color === filtroColor);
      return minOk && maxOk && tieneTalla && tieneColor;
    });
  }, [productosPorCategoria, filtroTalla, filtroColor, precioMin, precioMax]);

  const getImagen = (p) => {
    if (p.imagen) {
      const dinamica = getImagenPorFilename(p.imagen);
      if (dinamica) return dinamica;
    }
    if (IMAGENES_FIJAS[p.id_producto]) return IMAGENES_FIJAS[p.id_producto];
    return categoria === 'playeras' ? FALLBACK_PLAYERA : FALLBACK_PANTALON;
  };

  const limpiarFiltros = () => {
    setFiltroTalla('Todas');
    setFiltroColor('Todos');
    setPrecioMin('');
    setPrecioMax('');
  };

  if (loading) return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-6 text-center text-gray-400 animate-pulse py-20">Cargando productos...</div>
    </section>
  );
  if (error) return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-6 text-center text-red-500 py-20">{error}</div>
    </section>
  );

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">

        <div className="flex items-center gap-6 mb-10">
          <span className="flex-1 h-px bg-gray-300" />
          <h2 className="text-sm font-bold tracking-widest uppercase text-gray-900 whitespace-nowrap">Productos Destacados</h2>
          <span className="flex-1 h-px bg-gray-300" />
        </div>

        <div className="mb-12 bg-gray-50 p-6 rounded-xl border border-gray-200 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            <div>
              <label className="block text-xs font-bold tracking-widest uppercase text-gray-600 mb-2">Talla</label>
              <select value={filtroTalla} onChange={e => setFiltroTalla(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer">
                {tallasUnicas.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold tracking-widest uppercase text-gray-600 mb-2">Color</label>
              <select value={filtroColor} onChange={e => setFiltroColor(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer">
                {coloresUnicos.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold tracking-widest uppercase text-gray-600 mb-2">Precio desde ($)</label>
              <input type="number" min="0" value={precioMin} onChange={e => setPrecioMin(e.target.value)}
                placeholder="Ej: 50" className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" />
            </div>
            <div>
              <label className="block text-xs font-bold tracking-widest uppercase text-gray-600 mb-2">Precio hasta ($)</label>
              <input type="number" min="0" value={precioMax} onChange={e => setPrecioMax(e.target.value)}
                placeholder="Ej: 100" className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" />
            </div>
            <div className="flex items-end">
              <button onClick={limpiarFiltros}
                className="w-full sm:w-auto px-6 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all">
                Limpiar filtros
              </button>
            </div>
          </div>
        </div>

        {productosFiltrados.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <p className="text-5xl mb-4">😕</p>
            <p className="text-lg font-medium">No encontramos productos con esos filtros</p>
            <button onClick={limpiarFiltros}
              className="mt-6 px-6 py-3 bg-[#1a3a6b] text-white font-medium rounded-lg hover:bg-[#2a4f8f] transition-all">
              Ver todos los productos
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {productosFiltrados.map(p => (
              <ProductCardHombre
                key={p.id_producto}
                id={p.id_producto}
                image={getImagen(p)}
                title={categoria === 'playeras' ? 'PLAYERA' : 'PANTALÓN'}
                subtitle={p.nombre}
                description={p.descripcion}
                price={Number(p.precio).toFixed(2)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default ProductGridHombre;