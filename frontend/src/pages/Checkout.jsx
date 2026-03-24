import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useCart } from '../context/CartContext';
import axios from 'axios';

const stripePromise = loadStripe('pk_test_51QuHS2GkCzfh1risYqtHsTwJcKr0YY5sgAwZ665NoI5JZtsxJcsGJo1pYJQTP9qnvDqVag9Q1ksJz2nZZV391XAx00jpIGcFCs');
const BACKEND = 'http://localhost:4000';
const ENVIO   = 10;
const PASOS   = ['Carrito', 'Datos', 'Envío y Pago', 'Confirmación'];
const ESTADOS_MX = ['Aguascalientes','Baja California','Baja California Sur','Campeche','Chiapas','Chihuahua','Ciudad de México','Coahuila','Colima','Durango','Guanajuato','Guerrero','Hidalgo','Jalisco','México','Michoacán','Morelos','Nayarit','Nuevo León','Oaxaca','Puebla','Querétaro','Quintana Roo','San Luis Potosí','Sinaloa','Sonora','Tabasco','Tamaulipas','Tlaxcala','Veracruz','Yucatán','Zacatecas'];

/* ── Stepper ── */
const Stepper = ({ paso }) => (
  <div className="bg-white border-b border-gray-100">
    <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-center">
      {PASOS.map((label, i) => (
        <div key={label} className="flex items-center">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300"
              style={{ background: i < paso ? '#16a34a' : i === paso ? '#1a3a6b' : '#e5e7eb', color: i <= paso ? 'white' : '#9ca3af' }}>
              {i < paso ? '✓' : i + 1}
            </div>
            <span className="text-xs font-semibold tracking-widest uppercase hidden sm:block"
              style={{ color: i === paso ? '#1a3a6b' : i < paso ? '#16a34a' : '#9ca3af' }}>{label}</span>
          </div>
          {i < PASOS.length - 1 && (
            <div className="w-8 sm:w-16 h-px mx-2 sm:mx-3 transition-all duration-300"
              style={{ background: i < paso ? '#16a34a' : '#e5e7eb' }} />
          )}
        </div>
      ))}
    </div>
  </div>
);

/* ── Field (fuera de componentes para evitar bug de inputs) ── */
const Field = ({ label, placeholder, type = 'text', value, onChange, error }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-xs font-bold tracking-widest uppercase text-gray-500">{label}</label>
    <input type={type} placeholder={placeholder} value={value} onChange={onChange}
      className="border-2 px-4 py-3 text-sm font-medium outline-none transition-all duration-200 bg-white w-full"
      style={{ borderColor: error ? '#dc2626' : '#e5e7eb' }}
      onFocus={e => { e.target.style.borderColor = '#1a3a6b'; e.target.style.boxShadow = '0 0 0 3px rgba(26,58,107,0.1)'; }}
      onBlur={e => { e.target.style.borderColor = error ? '#dc2626' : '#e5e7eb'; e.target.style.boxShadow = 'none'; }}
    />
    {error && <p className="text-xs text-red-500">Este campo es requerido</p>}
  </div>
);

/* ── PASO 1 CARRITO ── */
const PasoCarrito = ({ onNext }) => {
  const { items, removeItem, updateQty, total } = useCart();
  if (items.length === 0) return (
    <div className="text-center py-24 space-y-4">
      <p className="text-5xl">🛒</p>
      <h2 className="text-2xl font-black text-blue-900 uppercase tracking-tight">Tu carrito está vacío</h2>
      <p className="text-gray-500 text-sm">Agrega productos desde nuestra tienda.</p>
      <Link to="/" className="inline-block mt-4 bg-blue-900 text-white text-xs font-bold tracking-widest uppercase px-8 py-3 hover:bg-blue-800 transition-colors">Ver productos</Link>
    </div>
  );
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-black text-blue-900 uppercase tracking-tight">Tu carrito
        <div className="h-0.5 w-12 mt-2" style={{ background: 'linear-gradient(90deg, #1a3a6b, #3b82f6)' }} />
      </h2>
      <div className="space-y-3">
        {items.map(item => (
          <div key={`${item.id}-${item.color}-${item.talla}`} className="bg-white border border-gray-100 p-4 flex gap-4 items-start">
            <div className="w-20 h-24 bg-gray-100 flex-shrink-0 overflow-hidden">
              <img src={item.image} alt={item.nombre} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold tracking-widest uppercase text-gray-400">{item.title}</p>
              <h3 className="text-sm font-bold text-gray-900 leading-snug">{item.nombre}</h3>
              <p className="text-xs text-gray-500 mt-1">
                {item.color && `Color: ${item.color}`}{item.color && item.talla && ' · '}{item.talla && `Talla: ${item.talla}`}
              </p>
              <div className="flex items-center gap-3 mt-3">
                <div className="flex items-center border border-gray-200">
                  <button className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-50 text-lg font-bold"
                    onClick={() => updateQty(item.id, item.color, item.talla, item.qty - 1)}>−</button>
                  <span className="w-8 text-center text-sm font-bold">{item.qty}</span>
                  <button className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-50 text-lg font-bold"
                    onClick={() => updateQty(item.id, item.color, item.talla, item.qty + 1)}>+</button>
                </div>
                <button className="text-xs text-red-400 hover:text-red-600 font-medium"
                  onClick={() => removeItem(item.id, item.color, item.talla)}>Eliminar</button>
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="text-base font-black text-blue-900">${(parseFloat(item.price) * item.qty).toFixed(2)}</p>
              {item.qty > 1 && <p className="text-xs text-gray-400">${item.price} c/u</p>}
            </div>
          </div>
        ))}
      </div>
      <div className="bg-white border border-gray-100 p-5 space-y-3">
        <div className="flex justify-between text-sm text-gray-500"><span>Subtotal</span><span>${total.toFixed(2)}</span></div>
        <div className="flex justify-between text-sm text-gray-500"><span>Envío estimado</span><span>${ENVIO.toFixed(2)}</span></div>
        <div className="h-px bg-gray-100" />
        <div className="flex justify-between font-black text-blue-900 text-lg"><span>Total</span><span>${(total + ENVIO).toFixed(2)} MXN</span></div>
      </div>
      <button onClick={onNext} className="w-full py-4 text-sm font-bold tracking-widest uppercase text-white hover:opacity-90 active:scale-95 transition-all"
        style={{ background: 'linear-gradient(135deg, #1a3a6b 0%, #2a4f8f 100%)' }}>Continuar con mis datos →</button>
    </div>
  );
};

/* ── PASO 2 DATOS ── */
const PasoDatos = ({ onNext, onBack, datos, setDatos }) => {
  const [errors, setErrors] = useState({});
  const validate = () => {
    const e = {};
    if (!datos.nombre.trim())   e.nombre   = true;
    if (!datos.apellido.trim()) e.apellido  = true;
    if (!datos.email.trim() || !datos.email.includes('@')) e.email = true;
    if (!datos.telefono.trim()) e.telefono  = true;
    setErrors(e);
    return Object.keys(e).length === 0;
  };
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-black text-blue-900 uppercase tracking-tight">Tus datos
        <div className="h-0.5 w-12 mt-2" style={{ background: 'linear-gradient(90deg, #1a3a6b, #3b82f6)' }} />
      </h2>
      <div className="bg-white border border-gray-100 p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Nombre"   placeholder="Tu nombre"   value={datos.nombre}   onChange={e => setDatos(p => ({ ...p, nombre:   e.target.value }))} error={errors.nombre} />
          <Field label="Apellido" placeholder="Tu apellido" value={datos.apellido} onChange={e => setDatos(p => ({ ...p, apellido: e.target.value }))} error={errors.apellido} />
        </div>
        <Field label="Correo electrónico" placeholder="correo@ejemplo.com" type="email" value={datos.email}    onChange={e => setDatos(p => ({ ...p, email:    e.target.value }))} error={errors.email} />
        <Field label="Teléfono"           placeholder="+52 55 0000 0000"   type="tel"   value={datos.telefono} onChange={e => setDatos(p => ({ ...p, telefono: e.target.value }))} error={errors.telefono} />
      </div>
      <div className="flex gap-3">
        <button onClick={onBack} className="flex-1 py-4 text-sm font-bold tracking-widest uppercase border-2 border-gray-200 text-gray-600 hover:border-blue-900 hover:text-blue-900 transition-all">← Volver</button>
        <button onClick={() => { if (validate()) onNext(); }} className="flex-1 py-4 text-sm font-bold tracking-widest uppercase text-white hover:opacity-90 active:scale-95 transition-all"
          style={{ background: 'linear-gradient(135deg, #1a3a6b 0%, #2a4f8f 100%)' }}>Continuar →</button>
      </div>
    </div>
  );
};

/* ── PASO 3 PAGO CON STRIPE ELEMENTS ── */
const PagoForm = ({ onNext, onBack, envio, setEnvio, onPagoExitoso }) => {
  const stripe   = useStripe();
  const elements = useElements();
  const { items, total } = useCart();

  const [errors,      setErrors]      = useState({});
  const [processing,  setProcessing]  = useState(false);
  const [stripeError, setStripeError] = useState('');
  const [cardNombre,  setCardNombre]  = useState('');
  const [dirGuardada, setDirGuardada] = useState(null);
  const [usarGuardada, setUsarGuardada] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) return;
    const user = JSON.parse(userData);
    axios.get(`${BACKEND}/api/direcciones/usuario/${user.id_usuario}`)
      .then(r => {
        if (r.data) {
          setDirGuardada(r.data);
          setUsarGuardada(true);
          setEnvio({
            direccion: r.data.calle,
            ciudad:    r.data.ciudad,
            estado:    r.data.estado,
            cp:        r.data.codigo_postal,
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleUsarGuardada = (usar) => {
    setUsarGuardada(usar);
    if (usar && dirGuardada) {
      setEnvio({ direccion: dirGuardada.calle, ciudad: dirGuardada.ciudad, estado: dirGuardada.estado, cp: dirGuardada.codigo_postal });
    } else {
      setEnvio({ direccion: '', ciudad: '', estado: '', cp: '' });
    }
  };

  const validateDireccion = () => {
    const e = {};
    if (!envio.direccion.trim()) e.direccion = true;
    if (!envio.ciudad.trim())    e.ciudad    = true;
    if (!envio.cp.trim())        e.cp        = true;
    if (!envio.estado)           e.estado    = true;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handlePay = async () => {
    if (!validateDireccion()) return;
    if (!stripe || !elements) return;
    setProcessing(true);
    setStripeError('');
    try {
      const res = await fetch(`${BACKEND}/api/pagos/crear-intent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          monto: total + ENVIO,
          items: items.map(i => ({ id: i.id, nombre: i.nombre, qty: i.qty, precio: parseFloat(i.price), talla: i.talla || null, color: i.color || null })),
        }),
      });
      const { clientSecret, error: backendError } = await res.json();
      if (backendError) throw new Error(backendError);

      const { error: stripeErr, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: { card: elements.getElement(CardElement), billing_details: { name: cardNombre } },
      });
      if (stripeErr) throw new Error(stripeErr.message);

      if (paymentIntent.status === 'succeeded') {
        const userStorage = JSON.parse(localStorage.getItem('user') || '{}');
        await fetch(`${BACKEND}/api/pedidos`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            stripe_payment_intent_id: paymentIntent.id,
            id_usuario:      userStorage.id_usuario || null,
            id_direccion:    usarGuardada ? dirGuardada.id_direccion : null,
            direccion_nueva: !usarGuardada ? {
              calle:         envio.direccion,
              ciudad:        envio.ciudad,
              estado:        envio.estado,
              codigo_postal: envio.cp,
              pais:          'México',
            } : null,
            items: items.map(i => ({ id_variante: i.id_variante || i.id, cantidad: i.qty, precio_unitario: parseFloat(i.price) })),
            metodo_pago: 'card',
          }),
        });
        onPagoExitoso(paymentIntent.id);
        onNext();
      }
    } catch (err) {
      setStripeError(err.message || 'Error al procesar el pago.');
    } finally {
      setProcessing(false);
    }
  };

  const inputClass = "border-2 px-4 py-3 text-sm font-medium outline-none transition-all duration-200 bg-white w-full";
  const inputStyle = err => ({ borderColor: err ? '#dc2626' : '#e5e7eb' });

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-black text-blue-900 uppercase tracking-tight">Envío y Pago
        <div className="h-0.5 w-12 mt-2" style={{ background: 'linear-gradient(90deg, #1a3a6b, #3b82f6)' }} />
      </h2>

      {/* Dirección */}
      <div className="bg-white border border-gray-100 p-6 space-y-4">
        <h3 className="text-xs font-bold tracking-widest uppercase text-blue-900 pb-3 border-b border-gray-100">📦 Dirección de entrega</h3>

        {/* Banner dirección guardada */}
        {dirGuardada && (
          <div className="rounded-xl border-2 p-4 space-y-3"
            style={{ borderColor: usarGuardada ? '#1a3a6b' : '#e5e7eb', background: usarGuardada ? '#f0f7ff' : '#f9fafb' }}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold tracking-widest uppercase mb-1" style={{ color: '#1a3a6b' }}>📍 Dirección guardada</p>
                <p className="text-sm font-semibold text-gray-800">{dirGuardada.calle}</p>
                <p className="text-xs text-gray-500">{dirGuardada.ciudad}, {dirGuardada.estado} {dirGuardada.codigo_postal}</p>
              </div>
              <button onClick={() => handleUsarGuardada(!usarGuardada)}
                className="text-xs font-bold px-3 py-1.5 rounded-lg border-2 transition-all flex-shrink-0"
                style={{ borderColor: usarGuardada ? '#1a3a6b' : '#d1d5db', color: usarGuardada ? '#1a3a6b' : '#6b7280', background: 'white' }}>
                {usarGuardada ? '✓ Usando esta' : 'Usar esta'}
              </button>
            </div>
          </div>
        )}

        {/* Campos de dirección */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold tracking-widest uppercase text-gray-500">Dirección</label>
          <input className={inputClass} style={inputStyle(errors.direccion)} placeholder="Calle, número exterior e interior"
            value={envio.direccion} onChange={e => { setUsarGuardada(false); setEnvio(p => ({ ...p, direccion: e.target.value })); }} />
          {errors.direccion && <p className="text-xs text-red-500">Requerido</p>}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold tracking-widest uppercase text-gray-500">Ciudad</label>
            <input className={inputClass} style={inputStyle(errors.ciudad)} placeholder="Ciudad"
              value={envio.ciudad} onChange={e => { setUsarGuardada(false); setEnvio(p => ({ ...p, ciudad: e.target.value })); }} />
            {errors.ciudad && <p className="text-xs text-red-500">Requerido</p>}
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold tracking-widest uppercase text-gray-500">C.P.</label>
            <input className={inputClass} style={inputStyle(errors.cp)} placeholder="00000" maxLength={5}
              value={envio.cp} onChange={e => { setUsarGuardada(false); setEnvio(p => ({ ...p, cp: e.target.value.replace(/\D/g,'') })); }} />
            {errors.cp && <p className="text-xs text-red-500">Requerido</p>}
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold tracking-widest uppercase text-gray-500">Estado</label>
          <select className={inputClass + ' appearance-none cursor-pointer'} style={inputStyle(errors.estado)}
            value={envio.estado} onChange={e => { setUsarGuardada(false); setEnvio(p => ({ ...p, estado: e.target.value })); }}>
            <option value="">Selecciona tu estado</option>
            {ESTADOS_MX.map(s => <option key={s}>{s}</option>)}
          </select>
          {errors.estado && <p className="text-xs text-red-500">Requerido</p>}
        </div>
      </div>

      {/* Pago con Stripe Elements */}
      <div className="bg-white border border-gray-100 p-6 space-y-4">
        <h3 className="text-xs font-bold tracking-widest uppercase text-blue-900 pb-3 border-b border-gray-100">💳 Pago seguro</h3>
        <div className="flex items-center gap-2 px-3 py-2 rounded border text-xs font-semibold"
          style={{ background: '#f5f4ff', borderColor: '#e0ddff', color: '#635bff' }}>
          <span>stripe</span>
          <span className="flex-1">Procesado por Stripe · Encriptado SSL</span>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold tracking-widest uppercase text-gray-500">Nombre en la tarjeta</label>
          <input className={inputClass} placeholder="Como aparece en tu tarjeta"
            value={cardNombre} onChange={e => setCardNombre(e.target.value.toUpperCase())}
            style={{ borderColor: '#e5e7eb' }}
            onFocus={e => { e.target.style.borderColor = '#1a3a6b'; e.target.style.boxShadow = '0 0 0 3px rgba(26,58,107,0.1)'; }}
            onBlur={e => { e.target.style.borderColor = '#e5e7eb'; e.target.style.boxShadow = 'none'; }}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold tracking-widest uppercase text-gray-500">Datos de tarjeta</label>
          <div className="border-2 border-gray-200 px-4 py-3 bg-white">
            <CardElement options={{
              style: {
                base: { fontSize: '14px', color: '#111827', fontFamily: 'inherit', '::placeholder': { color: '#9ca3af' } },
                invalid: { color: '#dc2626' },
              },
              hidePostalCode: true,
            }} />
          </div>
          <p className="text-xs text-gray-400">Número · Vencimiento · CVC</p>
        </div>
        {stripeError && (
          <div className="p-3 rounded border text-sm font-medium" style={{ background: '#fef2f2', borderColor: '#fecaca', color: '#dc2626' }}>
            ⚠️ {stripeError}
          </div>
        )}
      </div>

      <div className="flex gap-3">
        <button onClick={onBack} className="flex-1 py-4 text-sm font-bold tracking-widest uppercase border-2 border-gray-200 text-gray-600 hover:border-blue-900 hover:text-blue-900 transition-all">← Volver</button>
        <button onClick={handlePay} disabled={processing || !stripe}
          className="flex-1 py-4 text-sm font-bold tracking-widest uppercase text-white hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2"
          style={{ background: processing ? '#122a52' : 'linear-gradient(135deg, #1a3a6b 0%, #2a4f8f 100%)' }}>
          {processing ? (
            <><svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="white" strokeWidth="4"/>
              <path className="opacity-75" fill="white" d="M4 12a8 8 0 018-8v8H4z"/>
            </svg>Procesando...</>
          ) : '🔒 Finalizar pago'}
        </button>
      </div>
    </div>
  );
};

const PasoEnvioPago = (props) => (
  <Elements stripe={stripePromise}><PagoForm {...props} /></Elements>
);

/* ── PASO 4 CONFIRMACIÓN ── */
const PasoConfirmacion = ({ datos, envio, stripeIntentId }) => {
  const { items, total, clearCart } = useCart();
  const navigate = useNavigate();
  const ordenId  = `YAAX-${Math.floor(100000 + Math.random() * 900000)}`;
  const handleContinuar = () => { clearCart(); navigate('/'); };
  return (
    <div className="text-center space-y-6 py-8">
      <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto text-4xl">✅</div>
      <div>
        <h2 className="text-3xl font-black text-blue-900 uppercase tracking-tight">¡Pago exitoso!</h2>
        <div className="h-0.5 w-16 mx-auto mt-2" style={{ background: 'linear-gradient(90deg, #1a3a6b, #3b82f6)' }} />
      </div>
      <p className="text-gray-500 text-sm max-w-sm mx-auto leading-relaxed">
        Tu pedido ha sido procesado. Recibirás confirmación en <strong>{datos.email}</strong>.
      </p>
      <div className="inline-block bg-gray-100 px-8 py-3 font-mono font-bold text-blue-900 text-lg tracking-widest">{ordenId}</div>
      {stripeIntentId && <p className="text-xs text-gray-400 font-mono">Stripe ID: {stripeIntentId}</p>}
      <div className="bg-white border border-gray-100 p-5 text-left max-w-md mx-auto space-y-3">
        <p className="text-xs font-bold tracking-widest uppercase text-gray-400 pb-2 border-b border-gray-100">Resumen del pedido</p>
        {items.map(item => (
          <div key={`${item.id}-${item.color}-${item.talla}`} className="flex justify-between text-sm">
            <span className="text-gray-600">{item.nombre} × {item.qty}</span>
            <span className="font-bold text-blue-900">${(parseFloat(item.price) * item.qty).toFixed(2)}</span>
          </div>
        ))}
        <div className="h-px bg-gray-100" />
        <div className="flex justify-between text-sm text-gray-500"><span>Envío</span><span>${ENVIO.toFixed(2)}</span></div>
        <div className="flex justify-between font-black text-blue-900"><span>Total</span><span>${(total + ENVIO).toFixed(2)} MXN</span></div>
      </div>
      <div className="text-sm text-gray-500 space-y-1">
        <p>📦 <strong className="text-gray-800">{envio.direccion}, {envio.ciudad}, {envio.estado} {envio.cp}</strong></p>
        <p>👤 <strong className="text-gray-800">{datos.nombre} {datos.apellido}</strong> · {datos.telefono}</p>
      </div>
      <button onClick={handleContinuar} className="inline-block px-10 py-4 text-sm font-bold tracking-widest uppercase text-white hover:opacity-90 active:scale-95 transition-all"
        style={{ background: 'linear-gradient(135deg, #1a3a6b 0%, #2a4f8f 100%)' }}>Seguir comprando</button>
    </div>
  );
};

/* ── SIDEBAR ── */
const OrderSummary = ({ paso }) => {
  const { items, total } = useCart();
  if (paso === 3) return null;
  return (
    <div className="bg-white border border-gray-100 sticky top-24">
      <div className="flex justify-between items-center px-5 py-4 bg-gray-50 border-b border-gray-100">
        <h3 className="text-xs font-bold tracking-widest uppercase text-blue-900">Tu pedido</h3>
        <span className="bg-blue-900 text-white text-xs font-bold px-2 py-0.5 rounded-full">{items.reduce((s,i) => s + i.qty, 0)}</span>
      </div>
      <div className="p-5 space-y-3">
        {items.map(item => (
          <div key={`${item.id}-${item.color}-${item.talla}`} className="flex gap-3 items-start">
            <div className="w-12 h-14 bg-gray-100 flex-shrink-0 overflow-hidden">
              <img src={item.image} alt={item.nombre} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-gray-900 leading-snug truncate">{item.nombre}</p>
              <p className="text-xs text-gray-400">{item.talla && `Talla: ${item.talla}`}</p>
              <p className="text-xs text-gray-400">× {item.qty}</p>
            </div>
            <p className="text-sm font-black text-blue-900 flex-shrink-0">${(parseFloat(item.price) * item.qty).toFixed(2)}</p>
          </div>
        ))}
        <div className="h-px bg-gray-100" />
        <div className="flex justify-between text-xs text-gray-500"><span>Subtotal</span><span>${total.toFixed(2)}</span></div>
        <div className="flex justify-between text-xs text-gray-500"><span>Envío</span><span>${ENVIO.toFixed(2)}</span></div>
        <div className="h-px bg-gray-100" />
        <div className="flex justify-between font-black text-blue-900"><span>Total</span><span>${(total + ENVIO).toFixed(2)} MXN</span></div>
      </div>
    </div>
  );
};

/* ── MAIN ── */
const Checkout = () => {
  const [paso,           setPaso]           = useState(0);
  const [datos,          setDatos]          = useState({ nombre: '', apellido: '', email: '', telefono: '' });
  const [envio,          setEnvio]          = useState({ direccion: '', ciudad: '', cp: '', estado: '' });
  const [stripeIntentId, setStripeIntentId] = useState('');
  return (
    <div className="min-h-screen bg-gray-50">
      <Stepper paso={paso} />
      <div className="max-w-5xl mx-auto px-6 sm:px-10 py-10">
        <div className={`grid gap-10 ${paso === 3 ? 'grid-cols-1 max-w-2xl mx-auto' : 'grid-cols-1 lg:grid-cols-[1fr_340px]'}`}>
          <div>
            {paso === 0 && <PasoCarrito onNext={() => setPaso(1)} />}
            {paso === 1 && <PasoDatos onNext={() => setPaso(2)} onBack={() => setPaso(0)} datos={datos} setDatos={setDatos} />}
            {paso === 2 && <PasoEnvioPago onNext={() => setPaso(3)} onBack={() => setPaso(1)} envio={envio} setEnvio={setEnvio} onPagoExitoso={id => setStripeIntentId(id)} />}
            {paso === 3 && <PasoConfirmacion datos={datos} envio={envio} stripeIntentId={stripeIntentId} />}
          </div>
          <OrderSummary paso={paso} />
        </div>
      </div>
    </div>
  );
};

export default Checkout;