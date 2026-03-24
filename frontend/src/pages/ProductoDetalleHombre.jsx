import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext';

// Importa todas las imágenes de assets dinámicamente
const todosLosAssets = import.meta.glob('../assets/*', { eager: true });

const getImagenPorFilename = (filename) => {
  if (!filename) return null;
  const key = `../assets/${filename}`;
  return todosLosAssets[key]?.default || null;
};

// Imágenes fijas para productos originales
import playeraHombre1  from '../assets/playeraHombre1.jpg';
import playeraHombre2  from '../assets/playeraHombre2.jpg';
import playeraHombre3  from '../assets/playeraHombre3.jpg';
import pantalonHombre1 from '../assets/pantalonHombre1.jpg';
import pantalonHombre2 from '../assets/pantalonHombre2.jpg';
import pantalonHombre3 from '../assets/pantalonHombre3.jpg';

const IMAGENES_FIJAS = {
  7: playeraHombre1, 8: playeraHombre2, 9: playeraHombre3,
  10: pantalonHombre1, 11: pantalonHombre2, 12: pantalonHombre3,
};

const getImagen = (producto) => {
  if (!producto) return playeraHombre1;
  if (producto.imagen) {
    const din = getImagenPorFilename(producto.imagen);
    if (din) return din;
  }
  return IMAGENES_FIJAS[producto.id_producto] || playeraHombre1;
};

const RelatedCard = ({ prod, onClick }) => (
  <div className="group cursor-pointer block border border-gray-100 hover:border-transparent"
    style={{ transition: 'box-shadow 0.25s ease, transform 0.25s ease' }}
    onClick={() => onClick(prod.id_producto)}
    onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 28px rgba(26,58,107,0.12)'; e.currentTarget.style.transform = 'translateY(-3px)'; }}
    onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateY(0)'; }}>
    <div className="relative overflow-hidden bg-gray-100" style={{ aspectRatio: '3/4' }}>
      <img src={getImagen(prod)} alt={prod.nombre}
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
      <div className="absolute inset-0 bg-blue-900 bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-300 flex items-center justify-center">
        <span className="text-white text-xs font-bold tracking-widest uppercase border border-white border-opacity-80 px-5 py-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">Ver producto</span>
      </div>
    </div>
    <div className="p-4 space-y-1">
      <p className="text-xs font-semibold tracking-widest uppercase text-gray-400">
        {prod.id_tipo === 1 ? 'PLAYERA' : 'PANTALÓN'}
      </p>
      <h3 className="text-base font-bold text-gray-900">{prod.nombre}</h3>
    </div>
  </div>
);

const ProductoDetalleHombre = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [producto,       setProducto]      = useState(null);
  const [relacionados,   setRelacionados]  = useState([]);
  const [loading,        setLoading]       = useState(true);
  const [selectedColor,  setSelectedColor] = useState('');
  const [selectedSize,   setSelectedSize]  = useState('');
  const [agregado,       setAgregado]      = useState(false);
  const [sizeError,      setSizeError]     = useState(false);

  useEffect(() => {
    const cargar = async () => {
      try {
        setLoading(true);
        setSelectedColor('');
        setSelectedSize('');
        const [prodRes, relRes] = await Promise.all([
          axios.get(`http://localhost:4000/api/productos/${id}`),
          axios.get(`http://localhost:4000/api/productos?categoria=2`),
        ]);
        setProducto(prodRes.data);
        setRelacionados(relRes.data || []);
        const colores = [...new Set((prodRes.data.variantes || []).map(v => v.color))];
        if (colores.length > 0) setSelectedColor(colores[0]);
      } catch (err) {
        console.error('Error cargando producto:', err);
      } finally {
        setLoading(false);
      }
    };
    cargar();
  }, [id]);

  const handleSelectProducto = (newId) => {
    navigate(`/producto-hombre/${newId}`, { replace: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAgregar = () => {
    if (!selectedSize) { setSizeError(true); return; }
    setSizeError(false);
    const variante = producto.variantes.find(v => v.color === selectedColor && v.talla === selectedSize);
    addItem({
      id:          String(producto.id_producto),
      image:       getImagen(producto),
      title:       producto.id_tipo === 1 ? 'PLAYERA' : 'PANTALÓN',
      nombre:      producto.nombre,
      price:       String(producto.precio),
      color:       selectedColor,
      talla:       selectedSize,
      id_variante: variante?.id_variante,
    });
    setAgregado(true);
    setTimeout(() => setAgregado(false), 2000);
  };

  if (loading) return (
    <div className="min-h-screen bg-white flex items-center justify-center text-gray-400 animate-pulse">
      Cargando producto...
    </div>
  );
  if (!producto) return (
    <div className="min-h-screen bg-white flex items-center justify-center text-red-500">
      Producto no encontrado
    </div>
  );

  const coloresUnicos = [...new Set(producto.variantes.map(v => v.color))];
  const categoria     = producto.id_tipo === 1 ? 'PLAYERA' : 'PANTALÓN';

  // Relacionados: mismo tipo, diferente id. Pantalones para "Completa tu look"
  const tePodriaGustar = relacionados
    .filter(p => p.id_producto !== Number(id) && p.id_tipo === producto.id_tipo)
    .slice(0, 3);
  const completaTuLook = relacionados
    .filter(p => p.id_tipo !== producto.id_tipo)
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-white">
      <main className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-12">

        <nav className="flex items-center gap-2 text-xs text-gray-400 tracking-widest uppercase mb-10">
          <Link to="/" className="hover:text-blue-900 transition-colors">Inicio</Link>
          <span>/</span>
          <Link to="/hombre" className="hover:text-blue-900 transition-colors">Hombre</Link>
          <span>/</span>
          <span className="text-gray-600">{producto.nombre}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mb-24">
          {/* Imagen principal */}
          <div className="overflow-hidden bg-gray-100" style={{ aspectRatio: '4/5' }}>
            <img src={getImagen(producto)} alt={producto.nombre}
              className="w-full h-full object-cover" />
          </div>

          <div className="flex flex-col justify-center space-y-8">
            <div>
              <p className="text-xs font-semibold tracking-widest uppercase text-gray-400 mb-2">
                {categoria} · Hombre
              </p>
              <h1 className="text-4xl font-black text-blue-900 uppercase tracking-tight leading-none mb-3">
                {producto.nombre}
              </h1>
              <div className="h-0.5 w-16 mb-4" style={{ background: 'linear-gradient(90deg, #1a3a6b, #3b82f6)' }} />
              <p className="text-3xl font-black text-blue-900">${Number(producto.precio).toFixed(2)}</p>
            </div>

            <div className="h-px bg-gray-100" />

            {producto.descripcion && (
              <p className="text-sm text-gray-500 leading-relaxed">{producto.descripcion}</p>
            )}

            {/* Color */}
            {coloresUnicos.length > 0 && (
              <div>
                <p className="text-xs font-bold tracking-widest uppercase text-gray-500 mb-3">
                  Color: <span className="text-gray-900">{selectedColor}</span>
                </p>
                <div className="flex gap-2 flex-wrap">
                  {coloresUnicos.map(c => (
                    <button key={c} onClick={() => { setSelectedColor(c); setSelectedSize(''); }}
                      className="px-4 py-2 text-sm font-semibold border-2 rounded-lg transition-all duration-200"
                      style={{
                        borderColor: selectedColor === c ? '#1a3a6b' : '#e5e7eb',
                        color:       selectedColor === c ? '#1a3a6b' : '#6b7280',
                        background:  selectedColor === c ? '#eff6ff' : 'white',
                      }}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Talla */}
            <div>
              <p className="text-xs font-bold tracking-widest uppercase text-gray-500 mb-3">
                Talla {sizeError && <span className="text-red-500 normal-case font-normal ml-2">— Selecciona una talla</span>}
              </p>
              <div className="flex gap-2 flex-wrap">
                {producto.variantes
                  .filter(v => v.color === selectedColor)
                  .map(v => (
                    <button key={v.talla}
                      onClick={() => { if (v.stock > 0) { setSelectedSize(v.talla); setSizeError(false); } }}
                      disabled={v.stock === 0}
                      className="px-5 py-2.5 text-sm font-bold tracking-wide border-2 transition-all duration-200"
                      style={{
                        borderColor: sizeError ? '#dc2626' : selectedSize === v.talla ? '#1a3a6b' : '#e5e7eb',
                        color:       v.stock === 0 ? '#d1d5db' : selectedSize === v.talla ? '#1a3a6b' : '#6b7280',
                        background:  selectedSize === v.talla ? '#eff6ff' : 'white',
                        cursor:      v.stock === 0 ? 'not-allowed' : 'pointer',
                        textDecoration: v.stock === 0 ? 'line-through' : 'none',
                      }}>
                      {v.talla}
                    </button>
                  ))}
              </div>
            </div>

            <button onClick={handleAgregar}
              className="w-full py-4 text-sm font-bold tracking-widest uppercase text-white transition-all duration-300 hover:opacity-90 active:scale-95"
              style={{ background: agregado ? 'linear-gradient(135deg, #16a34a, #15803d)' : 'linear-gradient(135deg, #1a3a6b 0%, #2a4f8f 100%)' }}>
              {agregado ? '✓ Agregado al carrito' : 'Agregar al carrito'}
            </button>

            <div className="flex gap-6 text-xs text-gray-400 tracking-wide">
              <span>🚚 Envío gratis +$999</span>
              <span>🔄 Devolución 30 días</span>
              <span>🔒 Pago seguro</span>
            </div>
          </div>
        </div>

        {/* Te Podría Gustar */}
        {tePodriaGustar.length > 0 && (
          <section className="mb-16">
            <div className="flex items-center gap-6 mb-10">
              <span className="flex-1 h-px bg-gray-200" />
              <h2 className="text-sm font-bold tracking-widest uppercase text-gray-900 whitespace-nowrap">Te Podría Gustar</h2>
              <span className="flex-1 h-px bg-gray-200" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {tePodriaGustar.map(prod => (
                <RelatedCard key={prod.id_producto} prod={prod} onClick={handleSelectProducto} />
              ))}
            </div>
          </section>
        )}

        {/* Completa tu Look */}
        {completaTuLook.length > 0 && (
          <section className="mb-16">
            <div className="flex items-center gap-6 mb-10">
              <span className="flex-1 h-px bg-gray-200" />
              <h2 className="text-sm font-bold tracking-widest uppercase text-gray-900 whitespace-nowrap">Completa tu Look</h2>
              <span className="flex-1 h-px bg-gray-200" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {completaTuLook.map(prod => (
                <RelatedCard key={prod.id_producto} prod={prod} onClick={handleSelectProducto} />
              ))}
            </div>
          </section>
        )}

      </main>
    </div>
  );
};

export default ProductoDetalleHombre;