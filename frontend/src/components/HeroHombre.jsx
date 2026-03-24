import { useState, useEffect } from 'react';

const HeroHombre = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 80);
    return () => clearTimeout(t);
  }, []);

  return (
    <section className="relative bg-gray-200 overflow-hidden" style={{ minHeight: '380px' }}>

      <div className="absolute inset-y-0 right-0 w-1/2 lg:w-3/5">
        <img
          src="https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=900&q=80&auto=format&fit=crop"
          alt="Colección Hombre Yaax"
          className="w-full h-full object-cover object-top"
        />
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(to right, #e5e7eb 0%, rgba(229,231,235,0.65) 30%, transparent 70%)' }}
        />
      </div>

      <div
        className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 flex items-center"
        style={{ minHeight: '380px' }}
      >
        <div
          className="max-w-md space-y-5 transition-all duration-700"
          style={{ opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(16px)' }}
        >
          <p className="text-xs font-semibold tracking-widest text-gray-500 uppercase">
            Nueva temporada
          </p>
          <h1 className="text-6xl lg:text-7xl font-black text-blue-900 leading-none tracking-tight uppercase">
            HOMBRE
          </h1>
          <div className="h-0.5 w-16" style={{ background: 'linear-gradient(90deg, #1a3a6b, #3b82f6)' }} />
          <p className="text-gray-600 text-base leading-relaxed max-w-sm">
            Equípate para el máximo rendimiento. Playeras, shorts y joggers
            diseñados para la acción y fabricados para durar.
          </p>
        </div>
      </div>
    </section>
  );
};

export default HeroHombre;
