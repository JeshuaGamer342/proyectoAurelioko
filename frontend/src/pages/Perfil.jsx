import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const BACKEND = 'http://localhost:4000';
const ESTADOS_MX = ['Aguascalientes','Baja California','Baja California Sur','Campeche','Chiapas','Chihuahua','Ciudad de México','Coahuila','Colima','Durango','Guanajuato','Guerrero','Hidalgo','Jalisco','México','Michoacán','Morelos','Nayarit','Nuevo León','Oaxaca','Puebla','Querétaro','Quintana Roo','San Luis Potosí','Sinaloa','Sonora','Tabasco','Tamaulipas','Tlaxcala','Veracruz','Yucatán','Zacatecas'];

const ESTADOS_STYLE = {
  pendiente: { bg: '#fef9c3', color: '#854d0e' },
  pagado:    { bg: '#dbeafe', color: '#1e40af' },
  enviado:   { bg: '#e0f2fe', color: '#0369a1' },
  entregado: { bg: '#dcfce7', color: '#166534' },
  cancelado: { bg: '#fee2e2', color: '#991b1b' },
};

const Badge = ({ estado }) => {
  const s = ESTADOS_STYLE[estado] || ESTADOS_STYLE.pendiente;
  return <span className="text-xs font-bold px-2.5 py-1 rounded-full capitalize" style={{ background: s.bg, color: s.color }}>{estado}</span>;
};

const inputCls = "w-full border border-gray-200 rounded-lg px-4 py-3 text-sm font-medium bg-white outline-none focus:border-blue-700 transition-colors";

const Perfil = () => {
  const navigate = useNavigate();
  const [user, setUser]           = useState(null);
  const [pedidos, setPedidos]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [expanded, setExpanded]   = useState(null);
  const [tab, setTab]             = useState('pedidos');
  const [direccion, setDireccion] = useState(null);
  const [editDir, setEditDir]     = useState(false);
  const [dirForm, setDirForm]     = useState({ calle: '', ciudad: '', estado: '', codigo_postal: '', pais: 'México' });
  const [savingDir, setSavingDir] = useState(false);
  const [dirMsg, setDirMsg]       = useState('');

  useEffect(() => {
    const userData = localStorage.getItem('user');
    const token    = localStorage.getItem('token');
    if (!userData || !token) { navigate('/login'); return; }
    const parsed = JSON.parse(userData);
    setUser(parsed);

    axios.get(`${BACKEND}/api/pedidos/usuario/${parsed.id_usuario}`)
      .then(r => setPedidos(r.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));

    axios.get(`${BACKEND}/api/direcciones/usuario/${parsed.id_usuario}`)
      .then(r => { if (r.data) { setDireccion(r.data); setDirForm(r.data); } })
      .catch(() => {});
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleSaveDir = async () => {
    if (!dirForm.calle.trim() || !dirForm.ciudad.trim() || !dirForm.estado || !dirForm.codigo_postal.trim()) {
      setDirMsg('error'); return;
    }
    setSavingDir(true); setDirMsg('');
    try {
      const method = direccion ? 'put' : 'post';
      const url    = direccion ? `${BACKEND}/api/direcciones/${direccion.id_direccion}` : `${BACKEND}/api/direcciones`;
      const res    = await axios[method](url, { ...dirForm, id_usuario: user.id_usuario });
      setDireccion(res.data); setDirForm(res.data);
      setEditDir(false); setDirMsg('ok');
      setTimeout(() => setDirMsg(''), 3000);
    } catch { setDirMsg('error'); }
    finally { setSavingDir(false); }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-6 py-12">

        {/* Header */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 mb-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-black text-white"
                style={{ background: 'linear-gradient(135deg, #1a3a6b, #3b82f6)' }}>
                {user.nombre?.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="text-2xl font-black text-gray-900">{user.nombre}</h1>
                <p className="text-sm text-gray-500">{user.email}</p>
                {user.rol === 'admin' && (
                  <span className="text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full mt-1 inline-block">
                    Administrador
                  </span>
                )}
              </div>
            </div>
            <div className="flex gap-3">
              {user.rol === 'admin' && (
                <Link to="/admin" className="flex items-center gap-2 px-4 py-2 text-sm font-bold border-2 transition-all hover:bg-gray-50"
                  style={{ borderColor: '#1a3a6b', color: '#1a3a6b' }}>Panel Admin</Link>
              )}
              <button onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-red-600 border-2 border-red-200 rounded-lg hover:bg-red-50 transition-all">
                Cerrar sesión
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-8 bg-white rounded-t-xl overflow-hidden">
          {[{ id: 'pedidos', label: '📦 Mis Pedidos' }, { id: 'datos', label: '👤 Mis Datos' }].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className="flex-1 py-4 text-sm font-bold tracking-wide transition-all"
              style={{ color: tab === t.id ? '#1a3a6b' : '#6b7280', borderBottom: tab === t.id ? '2px solid #1a3a6b' : '2px solid transparent', background: tab === t.id ? '#f0f7ff' : 'white' }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Pedidos */}
        {tab === 'pedidos' && (
          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-16 text-gray-400 animate-pulse">Cargando pedidos...</div>
            ) : pedidos.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-16 text-center">
                <p className="text-5xl mb-4">📭</p>
                <p className="text-lg font-bold text-gray-700 mb-2">Aún no tienes pedidos</p>
                <p className="text-sm text-gray-500 mb-6">Explora nuestra colección y haz tu primer compra.</p>
                <Link to="/mujer" className="inline-block px-6 py-3 text-sm font-bold text-white rounded-lg transition-all hover:opacity-90"
                  style={{ background: 'linear-gradient(135deg, #1a3a6b, #2a4f8f)' }}>Ver colección</Link>
              </div>
            ) : pedidos.map(pedido => (
              <div key={pedido.id_pedido} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-6 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="text-base font-extrabold text-blue-900">
                        YAAX-{pedido.id_pedido.toString().padStart(6, '0')}
                      </span>
                      <Badge estado={pedido.estado} />
                    </div>
                    <p className="text-sm text-gray-500">
                      {new Date(pedido.fecha_pedido).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className="text-xl font-extrabold text-blue-900">${Number(pedido.total).toFixed(2)} MXN</p>
                    <button onClick={() => setExpanded(expanded === pedido.id_pedido ? null : pedido.id_pedido)}
                      className="text-sm font-semibold text-blue-700 hover:text-blue-900 px-4 py-2 border border-blue-200 rounded-lg hover:bg-blue-50 transition-all">
                      {expanded === pedido.id_pedido ? 'Ocultar ▲' : 'Ver detalle ▼'}
                    </button>
                  </div>
                </div>
                {expanded === pedido.id_pedido && (
                  <div className="border-t border-gray-100 bg-gray-50 p-6 space-y-3">
                    {pedido.items?.length > 0 ? pedido.items.map((item, i) => (
                      <div key={i} className="flex justify-between items-center bg-white p-4 rounded-xl border border-gray-200">
                        <div>
                          <p className="font-bold text-gray-800">{item.producto}</p>
                          <p className="text-sm text-gray-500 mt-0.5">
                            Talla: {item.talla || '-'} · Color: {item.color || '-'} · Cantidad: {item.cantidad}
                          </p>
                        </div>
                        <p className="font-bold text-blue-900">${Number(item.precio_unitario).toFixed(2)}</p>
                      </div>
                    )) : <p className="text-gray-400 italic text-center py-4">Sin detalles disponibles</p>}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Tab Datos */}
        {tab === 'datos' && (
          <div className="space-y-6">

            {/* Info cuenta */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 space-y-6">
              <h2 className="text-lg font-bold text-gray-900">Información de cuenta</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold tracking-widest uppercase text-gray-500 mb-2">Nombre</label>
                  <p className="text-base font-medium text-gray-800 border border-gray-200 rounded-lg px-4 py-3 bg-gray-50">{user.nombre}</p>
                </div>
                <div>
                  <label className="block text-xs font-bold tracking-widest uppercase text-gray-500 mb-2">Correo electrónico</label>
                  <p className="text-base font-medium text-gray-800 border border-gray-200 rounded-lg px-4 py-3 bg-gray-50">{user.email}</p>
                </div>
              </div>
              <div className="pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-400">
                  Para cambiar tu contraseña usa la opción{' '}
                  <Link to="/forgot-password" className="text-blue-600 hover:underline">¿Olvidaste tu contraseña?</Link>
                  {' '}en el login.
                </p>
              </div>
            </div>

            {/* Dirección */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Dirección de envío</h2>
                  <p className="text-xs text-gray-400 mt-0.5">Se autocompletará en tu próxima compra</p>
                </div>
                {!editDir && (
                  <button
                    onClick={() => { setEditDir(true); if (!direccion) setDirForm({ calle: '', ciudad: '', estado: '', codigo_postal: '', pais: 'México' }); }}
                    className="text-sm font-bold px-4 py-2 rounded-lg border-2 transition-all hover:bg-blue-50"
                    style={{ borderColor: '#1a3a6b', color: '#1a3a6b' }}>
                    {direccion ? '✏️ Editar' : '+ Agregar dirección'}
                  </button>
                )}
              </div>

              {!editDir && direccion && (
                <div className="bg-gray-50 rounded-xl border border-gray-200 p-5 space-y-1">
                  <p className="font-semibold text-gray-800">📍 {direccion.calle}</p>
                  <p className="text-sm text-gray-600">{direccion.ciudad}, {direccion.estado} {direccion.codigo_postal}</p>
                  <p className="text-sm text-gray-600">{direccion.pais}</p>
                </div>
              )}

              {!editDir && !direccion && (
                <div className="bg-gray-50 rounded-xl border border-dashed border-gray-300 p-6 text-center">
                  <p className="text-2xl mb-2">📦</p>
                  <p className="text-sm text-gray-500">No tienes una dirección guardada.</p>
                  <p className="text-xs text-gray-400 mt-1">Agrégala para agilizar tus compras.</p>
                </div>
              )}

              {dirMsg === 'ok' && !editDir && (
                <p className="text-sm text-green-600 font-medium">✅ Dirección guardada correctamente.</p>
              )}

              {editDir && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold tracking-widest uppercase text-gray-500 mb-1.5">Calle y número</label>
                    <input className={inputCls} placeholder="Calle, número exterior e interior"
                      value={dirForm.calle} onChange={e => setDirForm(p => ({ ...p, calle: e.target.value }))} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold tracking-widest uppercase text-gray-500 mb-1.5">Ciudad</label>
                      <input className={inputCls} placeholder="Ciudad"
                        value={dirForm.ciudad} onChange={e => setDirForm(p => ({ ...p, ciudad: e.target.value }))} />
                    </div>
                    <div>
                      <label className="block text-xs font-bold tracking-widest uppercase text-gray-500 mb-1.5">C.P.</label>
                      <input className={inputCls} placeholder="00000" maxLength={5}
                        value={dirForm.codigo_postal} onChange={e => setDirForm(p => ({ ...p, codigo_postal: e.target.value.replace(/\D/g,'') }))} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold tracking-widest uppercase text-gray-500 mb-1.5">Estado</label>
                    <select className={inputCls} value={dirForm.estado} onChange={e => setDirForm(p => ({ ...p, estado: e.target.value }))}>
                      <option value="">Selecciona tu estado</option>
                      {ESTADOS_MX.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold tracking-widest uppercase text-gray-500 mb-1.5">País</label>
                    <input className={inputCls} value={dirForm.pais} onChange={e => setDirForm(p => ({ ...p, pais: e.target.value }))} />
                  </div>

                  {dirMsg === 'error' && <p className="text-sm text-red-500">Completa todos los campos requeridos.</p>}

                  <div className="flex gap-3 pt-2">
                    <button onClick={() => { setEditDir(false); setDirMsg(''); if (direccion) setDirForm(direccion); }}
                      className="flex-1 py-3 text-sm font-bold border-2 border-gray-200 text-gray-600 rounded-lg hover:border-gray-400 transition-all">
                      Cancelar
                    </button>
                    <button onClick={handleSaveDir} disabled={savingDir}
                      className="flex-1 py-3 text-sm font-bold text-white rounded-lg hover:opacity-90 transition-all"
                      style={{ background: 'linear-gradient(135deg, #1a3a6b, #2a4f8f)' }}>
                      {savingDir ? 'Guardando...' : 'Guardar dirección'}
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
};

export default Perfil;