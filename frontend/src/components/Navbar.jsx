import { Search, ShoppingCart } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';

const Navbar = () => {
  const location = useLocation();
  const navigate  = useNavigate();
  const [scrolled,    setScrolled]    = useState(false);
  const [searchOpen,  setSearchOpen]  = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { count } = useCart();

  const [user, setUser] = useState(null);
  const token = localStorage.getItem('token');

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      try { setUser(JSON.parse(userData)); }
      catch { setUser(null); }
    } else {
      setUser(null);
    }
  }, [location, token]);

  const isAuthenticated = !!token;
  const nombreCorto = user?.nombre?.split(' ')[0] || '';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setSearchOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchOpen(false);
    setSearchQuery('');
    navigate(`/buscar?q=${encodeURIComponent(q)}`);
  };

  return (
    <>
      <div className="h-0.5 w-full" style={{
        background: 'linear-gradient(90deg, transparent 0%, #3b82f6 30%, #60a5fa 50%, #3b82f6 70%, transparent 100%)',
      }} />

      <nav className="bg-white border-b border-gray-100 sticky top-0 z-50 transition-all duration-300"
        style={{ boxShadow: scrolled ? '0 4px 24px rgba(26,58,107,0.10)' : 'none' }}>

        {/* Barra búsqueda expandible */}
        <div className={`overflow-hidden transition-all duration-300 ${searchOpen ? 'max-h-14 border-b border-gray-100' : 'max-h-0'}`}>
          <form onSubmit={handleSearch} className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-3 flex items-center gap-3">
            <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <input
              autoFocus={searchOpen}
              type="text"
              placeholder="Buscar productos..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="flex-1 text-sm outline-none text-gray-800 placeholder-gray-400 bg-transparent"
            />
            <button type="submit"
              className="text-xs font-bold text-blue-700 hover:text-blue-900 transition-colors px-2">
              Buscar
            </button>
            <button type="button" onClick={() => { setSearchOpen(false); setSearchQuery(''); }}
              className="text-xs text-gray-400 hover:text-gray-700 font-medium transition-colors">
              Cancelar
            </button>
          </form>
        </div>

        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
          <div className="flex justify-between items-center h-20">

            {/* LOGO */}
            <Link to="/" className="flex-shrink-0 group">
              <img src="/images/logo.svg" alt="Yáax"
                className="h-32 w-auto transition-all duration-200 group-hover:opacity-80 group-hover:scale-105" />
            </Link>

            {/* LINKS */}
            <div className="hidden md:flex items-center gap-10">
              {['Inicio', 'Mujer', 'Hombre'].map((label) => {
                const to = label === 'Inicio' ? '/' : `/${label.toLowerCase()}`;
                const active = location.pathname === to;
                return (
                  <Link key={to} to={to}
                    className="relative text-sm font-bold tracking-widest uppercase pb-1 group transition-colors duration-200"
                    style={{ color: active ? '#1a3a6b' : '#4b5563' }}>
                    {label}
                    <span className="absolute bottom-0 left-0 h-0.5 transition-all duration-300 group-hover:w-full"
                      style={{ width: active ? '100%' : '0%', background: 'linear-gradient(90deg, #1a3a6b, #3b82f6)' }} />
                  </Link>
                );
              })}
            </div>

            {/* ACCIONES */}
            <div className="flex items-center gap-1">

              {/* BÚSQUEDA */}
              <button onClick={() => setSearchOpen(p => !p)}
                className={`p-2 rounded-full transition-all duration-200 hover:bg-blue-50 active:scale-90 ${searchOpen ? 'text-blue-900 bg-blue-50' : 'text-gray-600 hover:text-blue-900'}`}>
                <Search className="w-5 h-5" />
              </button>

              {/* USUARIO */}
              {isAuthenticated ? (
                <button onClick={() => navigate('/perfil')}
                  className="flex items-center gap-2 text-sm font-bold text-blue-900 px-2 py-1.5 rounded-full transition-all duration-200 hover:bg-blue-50 active:scale-95 group">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-black text-white flex-shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:shadow-md"
                    style={{ background: 'linear-gradient(135deg, #1a3a6b, #3b82f6)' }}>
                    {nombreCorto.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden sm:inline group-hover:text-blue-700 transition-colors">{nombreCorto}</span>
                </button>
              ) : (
                <button onClick={() => navigate('/login')}
                  className="p-2 rounded-full transition-all duration-200 hover:bg-blue-50 hover:text-blue-900 active:scale-90 text-gray-600">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </button>
              )}

              {/* CARRITO */}
              <Link to="/checkout"
                className="relative p-2 rounded-full transition-all duration-200 hover:bg-blue-50 hover:text-blue-900 active:scale-90 text-gray-600 group">
                <ShoppingCart className="w-5 h-5 transition-transform duration-200 group-hover:scale-110" />
                {count > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#1a3a6b] text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                    {count}
                  </span>
                )}
              </Link>

            </div>
          </div>
        </div>
      </nav>
    </>
  );
};

export default Navbar;