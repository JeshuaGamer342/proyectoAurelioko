import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const todosLosAssets = import.meta.glob('../assets/*', { eager: true });
const getImagenPorFilename = (filename) => {
  if (!filename) return null;
  const key = `../assets/${filename}`;
  return todosLosAssets[key]?.default || null;
};

import playeraMujer1   from '../assets/playeraMujer1.jpeg';
import playeraMujer2   from '../assets/playeraMujer2.jpg';
import playeraMujer3   from '../assets/playeraMujer3.jpg';
import pantalonMujer1  from '../assets/pantalonMujer1.jpg';
import pantalonMujer2  from '../assets/pantalonMujer2.jpg';
import pantalonMujer3  from '../assets/pantalonMujer3.jpg';
import playeraHombre1  from '../assets/playeraHombre1.jpg';
import playeraHombre2  from '../assets/playeraHombre2.jpg';
import playeraHombre3  from '../assets/playeraHombre3.jpg';
import pantalonHombre1 from '../assets/pantalonHombre1.jpg';
import pantalonHombre2 from '../assets/pantalonHombre2.jpg';
import pantalonHombre3 from '../assets/pantalonHombre3.jpg';

const IMAGENES_FIJAS = {
  1: playeraMujer1,   2: playeraMujer2,   3: playeraMujer3,
  4: pantalonMujer1,  5: pantalonMujer2,  6: pantalonMujer3,
  7: playeraHombre1,  8: playeraHombre2,  9: playeraHombre3,
  10: pantalonHombre1, 11: pantalonHombre2, 12: pantalonHombre3,
};

const getImagen = (p) => {
  if (p.imagen) {
    const din = getImagenPorFilename(p.imagen);
    if (din) return din;
  }
  return IMAGENES_FIJAS[p.id_producto] || playeraMujer1;
};

const Buscar = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get('q') || '';

  const [productos, setProductos] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [inputVal,  setInputVal]  = useState(query);

  useEffect(() => {
    setInputVal(query);
    const cargar = async () => {
      setLoading(true);
      try {
        const [mujerRes, hombreRes] = await Promise.all([
          axios.get('http://localhost:4000/api/productos?categoria=1'),
          axios.get('http://localhost:4000/api/productos?categoria=2'),
        ]);
        setProductos([...(mujerRes.data || []), ...(hombreRes.data || [])]);
      } catch { setProductos([]); }
      finally { setLoading(false); }
    };
    cargar();
  }, []);

  const resultados = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return productos.filter(p =>
      p.nombre?.toLowerCase().includes(q)
    );
  }, [productos, query]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (inputVal.trim()) setSearchParams({ q: inputVal.trim() });
  };

  const irAProducto = (p) => {
    // Mujer = categoria 1, Hombre = categoria 2
    if (p.id_categoria === 1) navigate(`/producto/${p.id_producto}`);
    else navigate(`/producto-hombre/${p.id_producto}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-6 sm:px-10 py-12">

        {/* Barra de búsqueda */}
        <form onSubmit={handleSearch} className="flex gap-3 mb-10">
          <input
            type="text"
            value={inputVal}
            onChange={e => setInputVal(e.target.value)}
            placeholder="Buscar productos..."
            className="flex-1 border-2 border-gray-200 px-5 py-3 text-sm font-medium outline-none focus:border-blue-700 transition-colors bg-white"
          />
          <button type="submit"
            className="px-8 py-3 text-sm font-bold tracking-widest uppercase text-white transition-all hover:opacity-90 active:scale-95"
            style={{ background: 'linear-gradient(135deg, #1a3a6b 0%, #2a4f8f 100%)' }}>
            Buscar
          </button>
        </form>

        {/* Título resultado */}
        {query && (
          <div className="mb-8">
            <h1 className="text-2xl font-black text-blue-900 uppercase tracking-tight">
              Resultados para "{query}"
              <div className="h-0.5 w-12 mt-2" style={{ background: 'linear-gradient(90deg, #1a3a6b, #3b82f6)' }} />
            </h1>
            {!loading && (
              <p className="text-sm text-gray-500 mt-2">
                {resultados.length === 0 ? 'No se encontraron productos.' : `${resultados.length} producto${resultados.length !== 1 ? 's' : ''} encontrado${resultados.length !== 1 ? 's' : ''}`}
              </p>
            )}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="text-center py-20 text-gray-400 animate-pulse">Buscando productos...</div>
        )}

        {/* Sin resultados */}
        {!loading && query && resultados.length === 0 && (
          <div className="text-center py-20 space-y-4">
            <p className="text-5xl">😕</p>
            <p className="text-lg font-bold text-gray-700">No encontramos "{query}"</p>
            <p className="text-sm text-gray-500">Intenta con otro término o explora nuestros catálogos.</p>
            <div className="flex justify-center gap-4 mt-6">
              <button onClick={() => navigate('/mujer')}
                className="px-6 py-3 text-sm font-bold text-white transition-all hover:opacity-90"
                style={{ background: 'linear-gradient(135deg, #1a3a6b, #2a4f8f)' }}>
                Ver Mujer
              </button>
              <button onClick={() => navigate('/hombre')}
                className="px-6 py-3 text-sm font-bold border-2 text-blue-900 transition-all hover:bg-blue-50"
                style={{ borderColor: '#1a3a6b' }}>
                Ver Hombre
              </button>
            </div>
          </div>
        )}

        {/* Resultados */}
        {!loading && resultados.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {resultados.map(p => (
              <div key={p.id_producto}
                onClick={() => irAProducto(p)}
                className="bg-white border border-gray-100 overflow-hidden cursor-pointer group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <div className="aspect-[3/4] overflow-hidden bg-gray-100">
                  <img src={getImagen(p)} alt={p.nombre}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="p-4">
                  <p className="text-xs font-bold tracking-widest uppercase text-gray-400 mb-1">
                    {p.categoria} · {p.id_tipo === 1 ? 'Playera' : 'Pantalón'}
                  </p>
                  <h3 className="text-sm font-bold text-gray-900 leading-snug mb-2">{p.nombre}</h3>
                  <p className="text-lg font-black text-blue-900">${Number(p.precio).toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default Buscar;