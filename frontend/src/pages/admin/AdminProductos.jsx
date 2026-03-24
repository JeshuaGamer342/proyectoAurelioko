import { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE   = 'http://localhost:4000/api/productos';
const API_UPLOAD = 'http://localhost:4000/api/upload/imagen';

const EMPTY = { nombre: '', id_categoria: '', id_tipo: '', precio: '', descripcion: '', activo: true };
const VARIANTE_EMPTY = { talla: '', color: '', stock: 0 };

/* ── Field ── */
const Field = ({ id, label, type = 'text', form, setForm, errors, children }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-xs font-bold tracking-widest uppercase text-gray-500">{label}</label>
    {children || (
      <input
        type={type}
        value={form[id] ?? ''}
        onChange={e => setForm(prev => ({ ...prev, [id]: e.target.value }))}
        onKeyDown={e => { if (e.key === 'Enter') e.stopPropagation(); }}
        className="border-2 px-4 py-2.5 text-sm outline-none transition-all w-full rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
        style={{ borderColor: errors?.[id] ? '#dc2626' : '#d1d5db' }}
      />
    )}
    {errors?.[id] && <p className="text-xs text-red-500 mt-1">Campo requerido o inválido</p>}
  </div>
);

/* ── Modal ── */
const Modal = ({ producto, onSave, onClose, categorias, tipos }) => {
  const [form, setForm] = useState(
    producto ? { ...producto, precio: producto.precio?.toString() || '' } : EMPTY
  );
  const [variantes, setVariantes]         = useState(producto?.variantes?.length > 0 ? producto.variantes : []);
  const [errors, setErrors]               = useState({});
  const [imagenFile, setImagenFile]       = useState(null);
  const [imagenPreview, setImagenPreview] = useState(null);
  const [uploadingImg, setUploadingImg]   = useState(false);
  const [uploadMsg, setUploadMsg]         = useState('');

  const validate = () => {
    const e = {};
    if (!form.nombre?.trim()) e.nombre    = true;
    if (!form.id_categoria)   e.categoria = true;
    if (!form.id_tipo)        e.id_tipo   = true;
    if (!form.precio || isNaN(form.precio) || parseFloat(form.precio) <= 0) e.precio = true;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const agregarVariante  = () => setVariantes(prev => [...prev, { ...VARIANTE_EMPTY }]);
  const eliminarVariante = (i) => setVariantes(prev => prev.filter((_, idx) => idx !== i));
  const updateVariante   = (i, field, value) =>
    setVariantes(prev => prev.map((v, idx) =>
      idx === i ? { ...v, [field]: field === 'stock' ? parseInt(value) || 0 : value } : v
    ));

  // Sube automáticamente al seleccionar el archivo
  const handleImagenChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImagenFile(file);
    setImagenPreview(URL.createObjectURL(file));
    setUploadMsg('');
    setUploadingImg(true);
    try {
      const fd = new FormData();
      fd.append('imagen', file);
      const res = await axios.post(API_UPLOAD, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm(prev => ({ ...prev, imagen: res.data.filename }));
      setUploadMsg('ok');
    } catch {
      setUploadMsg('error');
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSave = () => {
    if (validate()) {
      onSave({
        ...form,
        precio:       parseFloat(form.precio),
        id_categoria: Number(form.id_categoria),
        id_tipo:      Number(form.id_tipo),
        variantes,
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">

        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white z-10">
          <h2 className="text-xl font-bold text-gray-900">
            {producto ? 'Editar Producto' : 'Nuevo Producto'}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800 text-3xl font-bold focus:outline-none">×</button>
        </div>

        <div className="p-6 space-y-6">

          {/* Nombre */}
          <Field id="nombre" label="Nombre del producto" form={form} setForm={setForm} errors={errors} />

          {/* Categoría / Tipo / Precio */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field id="categoria" label="Categoría" form={form} setForm={setForm} errors={errors}>
              <select value={form.id_categoria || ''}
                onChange={e => setForm(prev => ({ ...prev, id_categoria: e.target.value }))}
                className="border-2 px-4 py-2.5 text-sm outline-none rounded-lg w-full focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                style={{ borderColor: errors?.categoria ? '#dc2626' : '#d1d5db' }}>
                <option value="">Selecciona</option>
                {categorias.map(cat => (
                  <option key={cat.id_categoria} value={cat.id_categoria}>{cat.nombre}</option>
                ))}
              </select>
              {errors.categoria && <p className="text-xs text-red-500 mt-1">Requerido</p>}
            </Field>

            <Field id="id_tipo" label="Tipo de prenda" form={form} setForm={setForm} errors={errors}>
              <select value={form.id_tipo || ''}
                onChange={e => setForm(prev => ({ ...prev, id_tipo: e.target.value }))}
                className="border-2 px-4 py-2.5 text-sm outline-none rounded-lg w-full focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                style={{ borderColor: errors?.id_tipo ? '#dc2626' : '#d1d5db' }}>
                <option value="">Selecciona</option>
                {tipos.map(t => (
                  <option key={t.id_tipo} value={t.id_tipo}>{t.nombre}</option>
                ))}
              </select>
              {errors.id_tipo && <p className="text-xs text-red-500 mt-1">Requerido</p>}
            </Field>

            <Field id="precio" label="Precio (MXN)" type="number" form={form} setForm={setForm} errors={errors} />
          </div>

          {/* Descripción */}
          <Field id="descripcion" label="Descripción" form={form} setForm={setForm} errors={errors}>
            <textarea
              value={form.descripcion || ''}
              onChange={e => setForm(prev => ({ ...prev, descripcion: e.target.value }))}
              onKeyDown={e => { if (e.key === 'Enter') e.stopPropagation(); }}
              className="border-2 border-gray-200 px-4 py-2.5 text-sm outline-none resize-none w-full rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
              rows={3}
            />
          </Field>

          {/* Imagen */}
          <div className="space-y-2">
            <label className="text-xs font-bold tracking-widest uppercase text-gray-500">
              Imagen del producto
            </label>
            <div className="flex gap-4 items-start">
              {/* Preview */}
              <div className="w-24 h-28 rounded-xl border-2 border-dashed border-gray-200 overflow-hidden flex items-center justify-center bg-gray-50 flex-shrink-0">
                {imagenPreview
                  ? <img src={imagenPreview} alt="Preview" className="w-full h-full object-cover" />
                  : <span className="text-3xl">🖼️</span>
                }
              </div>
              <div className="flex-1 space-y-2">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImagenChange}
                  className="block w-full text-sm text-gray-500 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-bold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                />
                <p className="text-xs text-gray-400">JPG, PNG o WEBP · Máx. 5 MB · Se sube automáticamente</p>
                {producto?.imagen && !imagenFile && (
                  <p className="text-xs text-gray-400">Imagen actual: <span className="font-mono">{producto.imagen}</span></p>
                )}
                {uploadingImg && <p className="text-xs text-blue-600 font-medium">⏳ Subiendo imagen...</p>}
                {uploadMsg === 'ok'    && <p className="text-xs text-green-600 font-medium">✅ Imagen lista</p>}
                {uploadMsg === 'error' && <p className="text-xs text-red-500">❌ Error al subir. Intenta de nuevo.</p>}
              </div>
            </div>
          </div>

          {/* Variantes */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs font-bold tracking-widest uppercase text-gray-500">
                Variantes (Talla / Color / Stock)
              </label>
              <button onClick={agregarVariante}
                className="text-xs font-bold text-blue-700 border border-blue-200 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-all">
                + Agregar variante
              </button>
            </div>
            {variantes.length === 0 ? (
              <p className="text-sm text-gray-400 italic text-center py-4 border-2 border-dashed border-gray-200 rounded-lg">
                Sin variantes — haz clic en "+ Agregar variante"
              </p>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-[1fr_1fr_80px_40px] gap-3 px-2">
                  {['Talla', 'Color', 'Stock', ''].map(h => (
                    <p key={h} className="text-xs font-bold tracking-widest uppercase text-gray-400">{h}</p>
                  ))}
                </div>
                {variantes.map((v, i) => (
                  <div key={i} className="grid grid-cols-[1fr_1fr_80px_40px] gap-3 items-center bg-gray-50 p-3 rounded-lg border border-gray-200">
                    <input type="text" placeholder="Ej: M, L, XL" value={v.talla}
                      onChange={e => updateVariante(i, 'talla', e.target.value)}
                      className="border border-gray-300 px-3 py-2 text-sm rounded-lg outline-none focus:border-blue-500 w-full" />
                    <input type="text" placeholder="Ej: Negro" value={v.color}
                      onChange={e => updateVariante(i, 'color', e.target.value)}
                      className="border border-gray-300 px-3 py-2 text-sm rounded-lg outline-none focus:border-blue-500 w-full" />
                    <input type="number" min="0" value={v.stock}
                      onChange={e => updateVariante(i, 'stock', e.target.value)}
                      className="border border-gray-300 px-3 py-2 text-sm rounded-lg outline-none focus:border-blue-500 w-full text-center" />
                    <button onClick={() => eliminarVariante(i)}
                      className="w-9 h-9 flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg border border-transparent hover:border-red-200 transition-all font-bold">
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Toggle activo */}
          <div className="pt-2 border-t border-gray-100">
            <p className="text-xs font-bold tracking-widest uppercase text-gray-500 mb-3">Estado del producto</p>
            <button type="button" onClick={() => setForm(prev => ({ ...prev, activo: !prev.activo }))}
              className="flex items-center gap-4">
              <div className={`w-14 h-7 rounded-full transition-all duration-300 relative flex-shrink-0 shadow-inner ${form.activo ? 'bg-blue-600' : 'bg-gray-300'}`}>
                <span className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all duration-300 shadow-md ${form.activo ? 'left-7' : 'left-1'}`} />
              </div>
              <div className="text-left">
                <p className={`text-sm font-bold ${form.activo ? 'text-blue-700' : 'text-gray-500'}`}>
                  {form.activo ? 'Producto activo' : 'Producto inactivo'}
                </p>
                <p className="text-xs text-gray-400">
                  {form.activo ? 'Visible en la tienda' : 'Oculto en la tienda'}
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-5 border-t border-gray-200 flex gap-4">
          <button onClick={onClose}
            className="flex-1 py-3 text-sm font-semibold text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all">
            Cancelar
          </button>
          <button onClick={handleSave}
            className="flex-1 py-3 text-sm font-semibold text-white bg-gradient-to-r from-blue-700 to-blue-900 rounded-lg hover:opacity-90 transition-all shadow-md">
            {producto ? 'Guardar Cambios' : 'Crear Producto'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── AdminProductos ── */
const AdminProductos = () => {
  const [productos, setProductos]   = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [tipos, setTipos]           = useState([]);
  const [modal, setModal]           = useState(null);
  const [filtro, setFiltro]         = useState('Todos');
  const [busqueda, setBusqueda]     = useState('');
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setLoading(true); setError(null);
        const [prodRes, catRes, tiposRes] = await Promise.all([
          axios.get(`${API_BASE}?todos=1`),
          axios.get(`${API_BASE}/categorias/todas`),
          axios.get(`${API_BASE}/tipos/todos`),
        ]);
        setProductos(prodRes.data   || []);
        setCategorias(catRes.data   || []);
        setTipos(tiposRes.data      || []);
      } catch (err) {
        console.error('Error cargando datos:', err);
        setError('No se pudieron cargar los productos. Verifica que el backend esté corriendo.');
      } finally {
        setLoading(false);
      }
    };
    cargarDatos();
  }, []);

  const productosFiltrados = productos.filter(p => {
    const coincideCategoria = filtro === 'Todos' || p.categoria?.toLowerCase() === filtro.toLowerCase();
    const coincideBusqueda  = p.nombre?.toLowerCase().includes(busqueda.toLowerCase());
    return coincideCategoria && coincideBusqueda;
  });

  const handleSave = async (formData) => {
    try {
      if (modal === 'nuevo') {
        const res = await axios.post(API_BASE, {
          id_categoria: formData.id_categoria,
          id_tipo:      formData.id_tipo,
          nombre:       formData.nombre,
          descripcion:  formData.descripcion,
          precio:       formData.precio,
          imagen:       formData.imagen || null,
          variantes:    formData.variantes || [],
        });
        const nuevoRes = await axios.get(`${API_BASE}/${res.data.id_producto}`);
        setProductos(prev => [...prev, nuevoRes.data]);
      } else {
        await axios.put(`${API_BASE}/${modal.id_producto}`, {
          nombre:       formData.nombre,
          descripcion:  formData.descripcion,
          precio:       formData.precio,
          id_categoria: formData.id_categoria,
          id_tipo:      formData.id_tipo,
          activo:       formData.activo,
          imagen:       formData.imagen || null,
        });
        for (const v of formData.variantes) {
          if (v.id_variante) {
            await axios.put(`${API_BASE}/variantes/${v.id_variante}`, {
              talla: v.talla, color: v.color, stock: v.stock,
            });
          } else {
            await axios.post(`${API_BASE}/${modal.id_producto}/variantes`, {
              talla: v.talla, color: v.color, stock: v.stock,
            });
          }
        }
        const editRes = await axios.get(`${API_BASE}/${modal.id_producto}`);
        setProductos(prev => prev.map(p => p.id_producto === modal.id_producto ? editRes.data : p));
      }
      setModal(null);
    } catch (err) {
      console.error('Error al guardar:', err.response?.data || err);
      alert('Error al guardar: ' + (err.response?.data?.error || 'Revisa consola'));
    }
  };

  if (loading) return <div className="p-10 text-center text-gray-600 animate-pulse">Cargando productos...</div>;
  if (error)   return <div className="p-10 text-center text-red-600 font-medium bg-red-50 rounded-xl">{error}</div>;

  return (
    <div className="space-y-8 p-6 max-w-7xl mx-auto">

      <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Gestión de Productos</h1>

      {/* Filtros */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <div className="flex flex-wrap items-center gap-4">
          {['Todos', ...categorias.map(c => c.nombre)].map(f => (
            <button key={f} onClick={() => setFiltro(f)}
              className={`text-sm font-semibold px-6 py-2.5 rounded-full border transition-all shadow-sm ${
                filtro === f
                  ? 'bg-blue-900 text-white border-blue-900'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-blue-500 hover:bg-blue-50'
              }`}>
              {f}
            </button>
          ))}
          <input
            placeholder="Buscar por nombre..."
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            className="border border-gray-300 rounded-full px-5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[220px] shadow-sm"
          />
        </div>
        <button onClick={() => setModal('nuevo')}
          className="px-6 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-700 to-blue-900 rounded-full hover:opacity-90 transition-all shadow-md">
          + Nuevo Producto
        </button>
      </div>

      {/* Tabla */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="hidden md:grid grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr] gap-4 px-6 py-4 bg-gray-50 border-b border-gray-200">
          {['Producto', 'Categoría', 'Tipo', 'Precio', 'Estado', 'Acciones'].map(h => (
            <p key={h} className="text-xs font-bold tracking-widest uppercase text-gray-600">{h}</p>
          ))}
        </div>

        {productosFiltrados.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <p className="text-7xl mb-6">🔍</p>
            <p className="text-2xl font-medium">No se encontraron productos</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {productosFiltrados.map(p => (
              <div key={p.id_producto}
                className={`px-6 py-5 grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr] gap-4 items-center hover:bg-gray-50 transition-colors ${!p.activo ? 'opacity-50 bg-gray-50' : ''}`}>
                <div>
                  <p className={`text-base font-bold ${p.activo ? 'text-gray-900' : 'text-gray-400 line-through'}`}>
                    {p.nombre}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">ID: {p.id_producto} · {p.variantes?.length || 0} variante(s)</p>
                </div>
                <span className="text-sm font-medium text-gray-700 bg-gray-100 px-3 py-1 rounded-full inline-block">
                  {p.categoria || '—'}
                </span>
                <span className="text-sm font-medium text-gray-700 bg-blue-50 text-blue-700 px-3 py-1 rounded-full inline-block">
                  {p.tipo || '—'}
                </span>
                <span className="text-lg font-extrabold text-blue-900">
                  ${Number(p.precio).toFixed(2)}
                </span>
                <span className={`text-xs font-bold px-3 py-1.5 rounded-full inline-block w-fit ${
                  p.activo
                    ? 'bg-green-100 text-green-700 border border-green-200'
                    : 'bg-gray-100 text-gray-500 border border-gray-200'
                }`}>
                  {p.activo ? '● Activo' : '○ Inactivo'}
                </span>
                <button onClick={() => setModal(p)}
                  className="text-sm font-medium text-blue-700 hover:text-blue-900 px-4 py-2 border border-blue-200 rounded-lg hover:bg-blue-50 transition-all w-fit">
                  Editar
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <Modal
          producto={modal === 'nuevo' ? null : modal}
          onSave={handleSave}
          onClose={() => setModal(null)}
          categorias={categorias}
          tipos={tipos}
        />
      )}
    </div>
  );
};

export default AdminProductos;