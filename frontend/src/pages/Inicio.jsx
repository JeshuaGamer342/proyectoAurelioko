import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import ProductCard from '../components/ProductCard';
import ProductCardHombre from '../components/ProductCardHombre';


import playeraMujer1 from '../assets/playeraMujer1.jpeg';
import playeraMujer2 from '../assets/playeraMujer2.jpg';
import playeraMujer3 from '../assets/playeraMujer3.jpg';
import playeraHombre1 from '../assets/playeraHombre1.jpg';

// Mapa 
const IMAGENES = {
  1: playeraMujer1,   // Top Azul Tank Performance
  2: playeraMujer2,   // Crop Naranja Cut-Out Active
  3: playeraMujer3,   // Top Naranja Full Coverage
  7: playeraHombre1,  // Polo Azul V-Neck Dry-Fit
};

const Inicio = () => {
  const [productosMujer,  setProductosMujer]  = useState([]);
  const [productosHombre, setProductosHombre] = useState([]);

  useEffect(() => {
    const cargar = async () => {
      try {
        const [mujerRes, hombreRes] = await Promise.all([
          axios.get('http://localhost:4000/api/productos?categoria=1'),
          axios.get('http://localhost:4000/api/productos?categoria=2'),
        ]);

        // Solo activos, solo playeras (id_tipo=1), máximo 2 mujer y 1 hombre
        const playesMujer  = (mujerRes.data  || []).filter(p => p.activo && p.id_tipo === 1).slice(0, 2);
        const playesHombre = (hombreRes.data || []).filter(p => p.activo && p.id_tipo === 1).slice(0, 1);

        setProductosMujer(playesMujer);
        setProductosHombre(playesHombre);
      } catch (err) {
        console.error('Error cargando productos inicio:', err);
      }
    };
    cargar();
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <main>

        {/* ── 1. HERO ── */}
        <section className="relative bg-gray-200 overflow-hidden" style={{ minHeight: '480px' }}>
          <div className="absolute inset-y-0 right-0 w-1/2 lg:w-3/5">
            <img
              src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=900&q=80&auto=format&fit=crop&crop=top"
              alt="Atleta Yaax"
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute inset-0"
              style={{ background: 'linear-gradient(to right, #e5e7eb 0%, rgba(229,231,235,0.65) 30%, transparent 70%)' }} />
          </div>
          <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 flex items-center" style={{ minHeight: '480px' }}>
            <div className="max-w-sm space-y-5">
              <h1 className="text-6xl lg:text-7xl font-black text-blue-900 leading-none tracking-tight uppercase">
                RENDIMIENTO<br />Y ESTILO
              </h1>
              <p className="text-xs font-semibold tracking-widest text-gray-500 uppercase">
                Descubre la nueva colección
              </p>
              <Link to="/mujer"
                className="inline-block bg-blue-900 text-white text-xs font-bold tracking-widest uppercase px-7 py-3 hover:bg-blue-800 transition-colors">
                COMPRAR AHORA
              </Link>
            </div>
          </div>
        </section>

        {/* ── 2. FEATURES BAR ── */}
        <section className="border-b border-gray-200">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-200">
              <div className="flex items-start gap-4 px-8 py-7">
                <svg className="flex-shrink-0 mt-0.5" width="42" height="42" viewBox="0 0 42 42" fill="none">
                  <rect x="1" y="15" width="26" height="14" rx="2" stroke="#1e3a8a" strokeWidth="1.7"/>
                  <path d="M27 21h7l4 5v4H27V21z" stroke="#1e3a8a" strokeWidth="1.7" strokeLinejoin="round"/>
                  <circle cx="9" cy="31" r="3" stroke="#1e3a8a" strokeWidth="1.7"/>
                  <circle cx="30" cy="31" r="3" stroke="#1e3a8a" strokeWidth="1.7"/>
                </svg>
                <div>
                  <p className="text-xs font-bold tracking-widest uppercase text-gray-900 mb-1">ENVÍO RÁPIDO</p>
                  <p className="text-sm text-gray-500 leading-relaxed">Entrega exprés en todo el país.</p>
                </div>
              </div>
              <div className="flex items-start gap-4 px-8 py-7">
                <svg className="flex-shrink-0 mt-0.5" width="42" height="42" viewBox="0 0 42 42" fill="none">
                  <path d="M21 3L3 10v12c0 10 8 16 18 17 10-1 18-7 18-17V10L21 3z" stroke="#1e3a8a" strokeWidth="1.7" strokeLinejoin="round"/>
                  <path d="M13 21l6 6 10-10" stroke="#1e3a8a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <div>
                  <p className="text-xs font-bold tracking-widest uppercase text-gray-900 mb-1">CALIDAD GARANTIZADA</p>
                  <p className="text-sm text-gray-500">Ropa deportiva de alto nivel</p>
                </div>
              </div>
              <div className="flex items-start gap-4 px-8 py-7">
                <svg className="flex-shrink-0 mt-0.5" width="42" height="42" viewBox="0 0 42 42" fill="none">
                  <path d="M21 3L3 10v12c0 10 8 16 18 17 10-1 18-7 18-17V10L21 3z" stroke="#1e3a8a" strokeWidth="1.7" strokeLinejoin="round"/>
                  <rect x="14" y="18" width="14" height="10" rx="1.5" stroke="#1e3a8a" strokeWidth="1.7"/>
                  <path d="M17 18v-4a4 4 0 018 0v4" stroke="#1e3a8a" strokeWidth="1.7" strokeLinecap="round"/>
                </svg>
                <div>
                  <p className="text-xs font-bold tracking-widest uppercase text-gray-900 mb-1">COMPRA SEGURA</p>
                  <p className="text-sm text-gray-500">Pagos 100% protegidos</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── 3. NUEVOS PRODUCTOS ── */}
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
            <div className="flex items-center gap-6 mb-12">
              <span className="flex-1 h-px bg-gray-300" />
              <h2 className="text-sm font-bold tracking-widest uppercase text-gray-900 whitespace-nowrap">
                NUEVOS PRODUCTOS
              </h2>
              <span className="flex-1 h-px bg-gray-300" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {productosMujer.map(p => (
                <ProductCard
                  key={p.id_producto}
                  id={p.id_producto}
                  image={IMAGENES[p.id_producto] || playeraMujer1}
                  title="PLAYERA"
                  subtitle={p.nombre}
                  description={p.descripcion}
                  price={Number(p.precio).toFixed(2)}
                />
              ))}
              {productosHombre.map(p => (
                <ProductCardHombre
                  key={p.id_producto}
                  id={p.id_producto}
                  image={IMAGENES[p.id_producto] || playeraHombre1}
                  title="PLAYERA"
                  subtitle={p.nombre}
                  description={p.descripcion}
                  price={Number(p.precio).toFixed(2)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* ── 4. BANNER PARA ELLA ── */}
        <section className="relative overflow-hidden" style={{ minHeight: '400px' }}>
          <div className="absolute inset-0">
            <img
              src="https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=1600&q=80&auto=format&fit=crop"
              alt="Colección mujer Yaax"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0"
              style={{ background: 'linear-gradient(90deg, rgba(8,16,50,0.80) 0%, rgba(8,16,50,0.50) 50%, transparent 100%)' }} />
          </div>
          <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 flex items-end"
            style={{ minHeight: '400px', paddingBottom: '52px' }}>
            <div className="space-y-3">
              <h2 className="text-7xl lg:text-8xl font-black text-white leading-none uppercase tracking-tight">
                PARA ELLA
              </h2>
              <p className="text-xs font-semibold tracking-widest text-gray-300 uppercase">NUEVA TEMPORADA</p>
              <Link to="/mujer"
                className="inline-block border border-white text-white text-xs font-bold tracking-widest uppercase px-6 py-3 hover:bg-white hover:text-blue-900 transition-colors">
                VER COLECCIÓN
              </Link>
            </div>
          </div>
        </section>

      </main>
    </div>
  );
};

export default Inicio;