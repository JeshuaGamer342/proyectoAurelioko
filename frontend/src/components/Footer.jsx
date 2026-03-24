import { useState } from 'react';
import { FaInstagram, FaFacebookF, FaWhatsapp } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';

const Modal = ({ onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center px-4"
    style={{ background: 'rgba(0,0,0,0.5)' }}
    onClick={onClose}>
    <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-xs w-full text-center space-y-4"
      onClick={e => e.stopPropagation()}>
      <div className="text-4xl">🚀</div>
      <h3 className="text-lg font-black text-blue-900 uppercase tracking-tight">Próximamente</h3>
      <p className="text-sm text-gray-500 leading-relaxed">Esta sección estará disponible muy pronto.</p>
      <button onClick={onClose}
        className="w-full py-3 text-sm font-bold tracking-widest uppercase text-white transition-all hover:opacity-90"
        style={{ background: 'linear-gradient(135deg, #1a3a6b 0%, #2a4f8f 100%)' }}>
        Entendido
      </button>
    </div>
  </div>
);

const Footer = () => {
  const [showModal, setShowModal] = useState(false);

  return (
    <footer
      style={{ background: 'linear-gradient(135deg, #0f2352 0%, #1a3a6b 40%, #1e4d8c 70%, #0d1f45 100%)' }}
      className="text-white"
    >
      {showModal && <Modal onClose={() => setShowModal(false)} />}

      <div className="h-1 w-full"
        style={{ background: 'linear-gradient(90deg, transparent 0%, #3b82f6 30%, #60a5fa 50%, #3b82f6 70%, transparent 100%)' }} />

      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-8">

        <div className="flex flex-col md:flex-row justify-between items-center md:items-start gap-8">

          {/* Logo + tagline */}
          <div className="flex flex-col items-center md:items-start gap-2">
            <img src="/images/logoBlanco.svg" alt="Yáax" className="h-20 w-auto" />
            <p className="text-xs text-blue-300 tracking-widest text-center md:text-left leading-relaxed">
              Rendimiento y estilo para cada entrenamiento.
            </p>
          </div>

          {/* Ayuda */}
          <div className="flex flex-col items-center md:items-start gap-3">
            <h3 className="text-xs font-bold tracking-widest uppercase text-blue-300">Ayuda</h3>
            {['Términos y condiciones', 'Términos de uso', 'Envíos'].map(label => (
              <button key={label} onClick={() => setShowModal(true)}
                className="text-sm text-blue-100 hover:text-white transition-colors relative group text-left">
                {label}
                <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-white transition-all duration-300 group-hover:w-full" />
              </button>
            ))}
          </div>

          {/* Síguenos */}
          <div className="flex flex-col items-center md:items-start gap-3">
            <h3 className="text-xs font-bold tracking-widest uppercase text-blue-300">Síguenos</h3>
            <div className="flex gap-3">
              {[
                { icon: <FaInstagram size={17} />, label: 'Instagram' },
                { icon: <FaFacebookF size={17} />, label: 'Facebook'  },
                { icon: <FaXTwitter  size={17} />, label: 'X'         },
                { icon: <FaWhatsapp  size={17} />, label: 'WhatsApp'  },
              ].map(s => (
                <button key={s.label} onClick={() => setShowModal(true)} aria-label={s.label}
                  className="w-9 h-9 rounded-full border border-blue-600 flex items-center justify-center text-blue-200 hover:bg-blue-600 hover:text-white transition-all duration-200">
                  {s.icon}
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="mt-8 pt-5 flex flex-col sm:flex-row justify-between items-center gap-2"
          style={{ borderTop: '1px solid rgba(59,130,246,0.25)' }}>
          <p className="text-xs text-blue-400 tracking-wide">© {new Date().getFullYear()} Yáax. Todos los derechos reservados.</p>
          <p className="text-xs text-blue-500 tracking-wide">Hecho con ♥ en México</p>
        </div>

      </div>
    </footer>
  );
};

export default Footer;