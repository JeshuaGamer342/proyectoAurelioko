import { useState } from 'react';
import { Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import AdminProductos from './AdminProductos';
import AdminPedidos from './AdminPedidos';
import AdminStock from './AdminStock';

const NAV = [
  { to: '/admin/pedidos',   icon: '📦', label: 'Pedidos'   },
  { to: '/admin/productos', icon: '👕', label: 'Productos' },
  { to: '/admin/stock',     icon: '📊', label: 'Stock'     },
];

const Sidebar = ({ mobile, onClose }) => {
  const { pathname } = useLocation();

  return (
    <aside className={`${mobile ? 'fixed inset-0 z-50 flex' : 'hidden lg:flex'}`}>
      {mobile && (
        <div className="absolute inset-0 bg-black bg-opacity-40" onClick={onClose} />
      )}
      <div className="relative flex flex-col w-64 min-h-screen"
        style={{ background: 'linear-gradient(180deg, #0f1f3d 0%, #1a3a6b 100%)' }}>

        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-6 border-b border-white border-opacity-10">
          <img src="/images/logoBlanco.svg" alt="Yaax" className="h-10 w-auto brightness-0 invert" />
          <div>
            <p className="text-white font-black text-sm tracking-widest uppercase">Admin</p>
            <p className="text-blue-300 text-xs">Panel de control</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-6 space-y-1">
          {NAV.map(({ to, icon, label }) => {
            const active = pathname.startsWith(to);
            return (
              <Link key={to} to={to} onClick={onClose}
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold transition-all duration-200"
                style={{
                  background: active ? 'rgba(255,255,255,0.15)' : 'transparent',
                  color: active ? 'white' : 'rgba(255,255,255,0.6)',
                  borderLeft: active ? '3px solid #60a5fa' : '3px solid transparent',
                }}>
                <span className="text-lg">{icon}</span>
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white border-opacity-10">
          <Link to="/"
            className="flex items-center gap-2 text-xs text-blue-300 hover:text-white transition-colors">
            ← Volver a la tienda
          </Link>
        </div>
      </div>
    </aside>
  );
};

const AdminLayout = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  const titulo = pathname.includes('pedidos') ? 'Pedidos'
    : pathname.includes('productos') ? 'Productos'
    : pathname.includes('stock') ? 'Stock'
    : 'Panel';

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />
      {menuOpen && <Sidebar mobile onClose={() => setMenuOpen(false)} />}

      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-4 sticky top-0 z-30">
          <button className="lg:hidden text-gray-500 hover:text-blue-900"
            onClick={() => setMenuOpen(true)}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16"/>
            </svg>
          </button>
          <h1 className="text-xl font-black text-blue-900 uppercase tracking-tight">{titulo}</h1>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs text-gray-400">Modo</span>
            <span className="bg-yellow-100 border border-yellow-300 text-yellow-800 text-xs font-bold px-2 py-0.5 rounded-full">SANDBOX</span>
          </div>
        </header>

        {/* Contenido */}
        <main className="flex-1 p-6">
          <Routes>
            <Route index element={<Navigate to="pedidos" replace />} />
            <Route path="pedidos"   element={<AdminPedidos />} />
            <Route path="productos" element={<AdminProductos />} />
            <Route path="stock"     element={<AdminStock />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
