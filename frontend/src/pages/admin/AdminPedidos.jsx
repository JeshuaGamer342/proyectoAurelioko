import { useState, useEffect } from 'react';
import axios from 'axios';

// Ajusta si tu backend usa otro puerto o ruta
const API_PEDIDOS = 'http://localhost:4000/api/pedidos';

const ESTADOS = ['pendiente', 'pagado', 'enviado', 'cancelado'];

const ESTADO_STYLE = {
  pendiente:  { bg: '#fef9c3', color: '#854d0e', border: '#fde047' },
  pagado:     { bg: '#dbeafe', color: '#1e40af', border: '#93c5fd' },
  enviado:    { bg: '#e0f2fe', color: '#0369a1', border: '#7dd3fc' },
  cancelado:  { bg: '#fee2e2', color: '#991b1b', border: '#fca5a5' },
};

const Badge = ({ estado }) => {
  const s = ESTADO_STYLE[estado] || ESTADO_STYLE.pendiente;
  return (
    <span
      className="text-xs font-bold px-2.5 py-1 rounded-full border capitalize"
      style={{ background: s.bg, color: s.color, borderColor: s.border }}
    >
      {estado}
    </span>
  );
};

const AdminPedidos = () => {
  const [pedidos, setPedidos] = useState([]);
  const [expanded, setExpanded] = useState(null);
  const [filtro, setFiltro] = useState('todos');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cargarPedidos = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await axios.get(API_PEDIDOS);
        setPedidos(res.data || []);
      } catch (err) {
        console.error('Error al cargar pedidos:', err);
        setError('No se pudieron cargar los pedidos. Verifica que el servidor esté corriendo.');
      } finally {
        setLoading(false);
      }
    };

    cargarPedidos();
  }, []);

  const pedidosFiltrados = filtro === 'todos'
    ? pedidos
    : pedidos.filter(p => p.estado === filtro);

  const cambiarEstado = async (id_pedido, nuevoEstado) => {
    // Confirmación simple para evitar cambios accidentales
    if (!window.confirm(`¿Cambiar estado a "${nuevoEstado}"?`)) return;

    try {
      const body = { estado: nuevoEstado };

      if (nuevoEstado === 'enviado') {
        const guia = prompt('Ingresa el número de guía (opcional):');
        if (guia?.trim()) body.numero_guia = guia.trim();
      }

      await axios.patch(`${API_PEDIDOS}/${id_pedido}/estado`, body);

      // Actualizar estado localmente
      setPedidos(prev =>
        prev.map(p =>
          p.id_pedido === id_pedido ? { ...p, estado: nuevoEstado } : p
        )
      );
    } catch (err) {
      console.error('Error al cambiar estado:', err.response?.data || err);
      alert('No se pudo actualizar: ' + (err.response?.data?.error || 'Error desconocido'));
    }
  };

  if (loading) return <div className="p-10 text-center text-gray-500 animate-pulse">Cargando pedidos...</div>;
  if (error) return <div className="p-10 text-center text-red-600 font-medium">{error}</div>;

  return (
    <div className="space-y-8 p-6">

      {/* Título de la página */}
      <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Gestión de Pedidos</h1>

      {/* Stats rápidas */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total pedidos', valor: pedidos.length, color: '#1a3a6b' },
          { label: 'Pendientes',    valor: pedidos.filter(p => p.estado === 'pendiente').length, color: '#854d0e' },
          { label: 'Enviados',      valor: pedidos.filter(p => p.estado === 'enviado').length, color: '#0369a1' },
          { label: 'Cancelados',    valor: pedidos.filter(p => p.estado === 'cancelado').length, color: '#991b1b' },
        ].map(({ label, valor, color }) => (
          <div key={label} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow transition-shadow">
            <p className="text-3xl font-extrabold" style={{ color }}>{valor}</p>
            <p className="text-sm text-gray-600 font-medium mt-2">{label}</p>
          </div>
        ))}
      </div>

      {/* Filtros */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <div className="flex flex-wrap gap-3">
          {['todos', ...ESTADOS].map(e => (
            <button
              key={e}
              onClick={() => setFiltro(e)}
              className={`text-sm font-semibold px-5 py-2 rounded-full border transition-all ${
                filtro === e
                  ? 'bg-[#1a3a6b] text-white border-[#1a3a6b] shadow-md'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400 hover:bg-gray-50'
              }`}
            >
              {e.charAt(0).toUpperCase() + e.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Lista de pedidos */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        {pedidosFiltrados.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <p className="text-6xl mb-4">📭</p>
            <p className="text-xl font-medium">No hay pedidos en este estado</p>
            {filtro !== 'todos' && (
              <button
                onClick={() => setFiltro('todos')}
                className="mt-6 px-6 py-3 bg-[#1a3a6b] text-white font-medium rounded-lg hover:bg-[#2a4f8f] transition-all"
              >
                Ver todos los pedidos
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {pedidosFiltrados.map((pedido) => (
              <div key={pedido.id_pedido}>
                {/* Fila principal */}
                <div className="px-6 py-5 flex flex-wrap items-center justify-between gap-6 hover:bg-gray-50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-base font-extrabold text-blue-900">
                        YAAX-{pedido.id_pedido.toString().padStart(6, '0')}
                      </span>
                      <Badge estado={pedido.estado} />
                    </div>
                    <p className="text-base font-medium text-gray-800">{pedido.cliente}</p>
                    <p className="text-sm text-gray-600">
                      {pedido.email} · {new Date(pedido.fecha_pedido).toLocaleDateString('es-MX', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>

                  <div className="text-right min-w-[140px]">
                    <p className="text-xl font-extrabold text-blue-900">
                      ${Number(pedido.total).toFixed(2)} MXN
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      {pedido.items?.length || 0} producto(s)
                    </p>
                  </div>

                  <select
                    value={pedido.estado}
                    onChange={(e) => cambiarEstado(pedido.id_pedido, e.target.value)}
                    className="text-sm font-semibold border-2 border-gray-300 px-4 py-2 rounded-lg outline-none cursor-pointer hover:border-blue-400 transition-all min-w-[160px]"
                  >
                    {ESTADOS.map((e) => (
                      <option key={e} value={e} className="capitalize">
                        {e.charAt(0).toUpperCase() + e.slice(1)}
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={() => setExpanded(expanded === pedido.id_pedido ? null : pedido.id_pedido)}
                    className="text-sm font-semibold text-blue-900 hover:text-blue-700 px-5 py-2 border border-blue-200 rounded-lg hover:bg-blue-50 transition-all"
                  >
                    {expanded === pedido.id_pedido ? 'Ocultar detalles ▲' : 'Ver detalles ▼'}
                  </button>
                </div>

                {/* Detalle expandido */}
                {expanded === pedido.id_pedido && (
                  <div className="px-6 py-8 bg-gray-50 border-t border-gray-100">
                    <div className="grid md:grid-cols-2 gap-8">
                      {/* Productos */}
                      <div>
                        <h3 className="text-base font-bold uppercase tracking-wide text-gray-700 mb-4">
                          Productos del pedido
                        </h3>
                        <div className="space-y-4">
                          {pedido.items?.length > 0 ? (
                            pedido.items.map((item, index) => (
                              <div
                                key={index}
                                className="flex justify-between items-start bg-white p-4 rounded-lg border border-gray-200 shadow-sm"
                              >
                                <div className="flex-1">
                                  <p className="font-semibold text-gray-800">{item.producto}</p>
                                  <p className="text-sm text-gray-600 mt-1">
                                    Talla: <span className="font-medium">{item.talla || '-'}</span> · 
                                    Color: <span className="font-medium">{item.color || '-'}</span> · 
                                    Cantidad: <span className="font-medium">{item.cantidad}</span>
                                  </p>
                                </div>
                                <p className="font-bold text-blue-900 whitespace-nowrap">
                                  ${Number(item.precio_unitario).toFixed(2)}
                                </p>
                              </div>
                            ))
                          ) : (
                            <p className="text-gray-500 italic text-center py-6">No hay detalles de productos</p>
                          )}
                        </div>
                      </div>

                      {/* Dirección y pago */}
                      <div className="space-y-6">
                        <div>
                          <h3 className="text-base font-bold uppercase tracking-wide text-gray-700 mb-3">
                            Dirección de envío
                          </h3>
                          <div className="bg-white p-4 rounded-lg border border-gray-200 text-gray-700">
                            <p>{pedido.calle || 'No especificada'}</p>
                            <p>
                              {pedido.ciudad || ''}, {pedido.estado_dir || ''} {pedido.codigo_postal || ''}
                            </p>
                            <p>{pedido.pais || 'México'}</p>
                            {pedido.telefono && <p className="mt-2">Tel: {pedido.telefono}</p>}
                          </div>
                        </div>

                        <div>
                          <h3 className="text-base font-bold uppercase tracking-wide text-gray-700 mb-3">
                            Información de pago
                          </h3>
                          <div className="bg-white p-4 rounded-lg border border-gray-200">
                            <p className="text-sm font-mono text-gray-700 break-all">
                              <strong>Stripe Payment Intent:</strong><br />
                              {pedido.stripe_payment_intent_id || 'No registrado'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPedidos;