import { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:4000/api/productos';

const StockBadge = ({ stock }) => {
  const { bg, color, label } =
    stock === 0 ? { bg: '#fee2e2', color: '#991b1b', label: 'Sin stock' } :
    stock <= 3  ? { bg: '#fef9c3', color: '#854d0e', label: 'Bajo'      } :
                  { bg: '#dcfce7', color: '#166534', label: 'OK'        };
  return (
    <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: bg, color }}>
      {label}
    </span>
  );
};

const AdminStock = () => {
  const [variantes,  setVariantes]  = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);
  const [filtro,     setFiltro]     = useState('Todos');
  const [editando,   setEditando]   = useState(null);
  const [nuevoStock, setNuevoStock] = useState('');

  const cargarDatos = async () => {
    try {
      setLoading(true);
      setError(null);
      const [prodRes, catRes] = await Promise.all([
        axios.get(`${API_BASE}?todos=1`),
        axios.get(`${API_BASE}/categorias/todas`),
      ]);
      setCategorias(catRes.data || []);
      const todasVariantes = [];
      (prodRes.data || []).forEach(p => {
        p.variantes?.forEach(v => {
          todasVariantes.push({
            id_variante: v.id_variante,
            productoId:  p.id_producto,
            nombre:      p.nombre,
            categoria:   p.categoria,
            talla:       v.talla || '-',
            color:       v.color || '-',
            stock:       v.stock || 0,
            activo:      p.activo,
          });
        });
      });
      setVariantes(todasVariantes);
    } catch (err) {
      setError('No se pudieron cargar las variantes. Verifica el servidor.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargarDatos(); }, []);

  const filtradas = filtro === 'Todos'      ? variantes
    : filtro === 'Sin stock'                ? variantes.filter(v => v.stock === 0)
    : filtro === 'Stock bajo'               ? variantes.filter(v => v.stock > 0 && v.stock <= 3)
    : variantes.filter(v => v.categoria === filtro);

  const guardarStock = async (id_variante) => {
    const val = parseInt(nuevoStock);
    if (isNaN(val) || val < 0) { alert('Ingresa un número válido ≥ 0'); return; }
    try {
      await axios.patch(`${API_BASE}/variantes/${id_variante}/stock`, { stock: val });
      setVariantes(prev => prev.map(v => v.id_variante === id_variante ? { ...v, stock: val } : v));
      setEditando(null);
      setNuevoStock('');
    } catch {
      alert('No se pudo guardar el stock');
    }
  };

  if (loading) return <div className="p-10 text-center text-gray-600 animate-pulse">Cargando stock...</div>;
  if (error)   return <div className="p-10 text-center text-red-600 font-medium">{error}</div>;

  return (
    <div className="space-y-8 p-6">

      {/* Título */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Gestión de Stock</h1>
        <button onClick={cargarDatos}
          className="px-5 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all">
          ↺ Actualizar
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total variantes',  valor: variantes.length,                                          color: '#1a3a6b' },
          { label: 'Sin stock',        valor: variantes.filter(v => v.stock === 0).length,               color: '#991b1b' },
          { label: 'Stock bajo (≤3)',  valor: variantes.filter(v => v.stock > 0 && v.stock <= 3).length, color: '#854d0e' },
          { label: 'Unidades totales', valor: variantes.reduce((s, v) => s + v.stock, 0),                color: '#166534' },
        ].map(({ label, valor, color }) => (
          <div key={label} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <p className="text-3xl font-extrabold" style={{ color }}>{valor}</p>
            <p className="text-sm text-gray-600 font-medium mt-2">{label}</p>
          </div>
        ))}
      </div>

      {/* Filtros */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <div className="flex flex-wrap gap-3">
          {['Todos', 'Sin stock', 'Stock bajo', ...categorias.map(c => c.nombre)].map(f => (
            <button key={f} onClick={() => setFiltro(f)}
              className={`text-sm font-semibold px-5 py-2 rounded-full border transition-all ${
                filtro === f ? 'bg-[#1a3a6b] text-white border-[#1a3a6b] shadow-md' : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400 hover:bg-gray-50'
              }`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Tabla */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        {/* Header */}
        <div className="hidden md:grid grid-cols-[2fr_1fr_80px_120px_120px_160px] gap-4 px-6 py-4 bg-gray-50 border-b border-gray-200">
          {['Producto', 'Categoría', 'Talla', 'Color', 'Stock', 'Acción'].map(h => (
            <p key={h} className="text-xs font-bold tracking-widest uppercase text-gray-600">{h}</p>
          ))}
        </div>

        <div className="divide-y divide-gray-100">
          {filtradas.length === 0 ? (
            <div className="text-center py-20 text-gray-500">
              <p className="text-6xl mb-4">📦</p>
              <p className="text-xl font-medium">No hay variantes en este filtro</p>
            </div>
          ) : filtradas.map(v => (
            <div key={v.id_variante}
              className={`px-6 py-4 grid grid-cols-1 md:grid-cols-[2fr_1fr_80px_120px_120px_160px] gap-4 items-center hover:bg-gray-50 transition-colors ${!v.activo ? 'opacity-60' : ''}`}>

              {/* Producto */}
              <div>
                <p className={`text-sm font-bold ${v.activo ? 'text-gray-900' : 'text-gray-500 line-through'}`}>{v.nombre}</p>
                <p className="text-xs text-gray-400 mt-0.5">ID variante: {v.id_variante}</p>
              </div>

              {/* Categoría */}
              <span className="text-xs font-medium text-gray-700 bg-gray-100 px-3 py-1 rounded-full inline-block w-fit">{v.categoria}</span>

              {/* Talla */}
              <span className="text-sm font-bold text-gray-700 text-center">{v.talla}</span>

              {/* Color */}
              <span className="text-sm text-gray-600">{v.color}</span>

              {/* Stock */}
              <div className="flex items-center gap-2">
                {editando === v.id_variante ? (
                  <input
                    type="number" min="0"
                    value={nuevoStock}
                    onChange={e => setNuevoStock(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && guardarStock(v.id_variante)}
                    className="w-20 border-2 border-blue-300 px-3 py-1.5 text-sm font-bold text-center outline-none rounded"
                    autoFocus
                  />
                ) : (
                  <>
                    <span className="text-lg font-extrabold text-blue-900 w-8 text-center">{v.stock}</span>
                    <StockBadge stock={v.stock} />
                  </>
                )}
              </div>

              {/* Acción */}
              <div className="flex items-center gap-2">
                {editando === v.id_variante ? (
                  <>
                    <button onClick={() => guardarStock(v.id_variante)}
                      className="text-xs bg-green-600 text-white px-3 py-1.5 rounded font-bold hover:bg-green-700 transition-all">
                      Guardar
                    </button>
                    <button onClick={() => { setEditando(null); setNuevoStock(''); }}
                      className="text-xs bg-gray-200 text-gray-600 px-3 py-1.5 rounded font-bold hover:bg-gray-300 transition-all">
                      Cancelar
                    </button>
                  </>
                ) : (
                  <button onClick={() => { setEditando(v.id_variante); setNuevoStock(String(v.stock)); }}
                    className="text-xs font-medium text-blue-700 hover:text-blue-900 px-3 py-1.5 border border-blue-200 rounded-lg hover:bg-blue-50 transition-all">
                    Editar
                  </button>
                )}
              </div>

            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminStock;