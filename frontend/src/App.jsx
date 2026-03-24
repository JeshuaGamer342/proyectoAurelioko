import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { CartProvider } from './context/CartContext';

// Componentes Globales
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Layouts y Vistas Principales
import Inicio from './pages/Inicio';
import Mujer from './pages/Mujer';
import Hombre from './pages/Hombre';
import Checkout from './pages/Checkout';
import AdminLayout from './pages/admin/AdminLayout';
import Perfil from './pages/Perfil';
import Buscar from './pages/Buscar';

// Detalles de Producto
import ProductoDetalleMujer from './pages/ProductoDetalleMujer';
import ProductoDetalleHombre from './pages/ProductoDetalleHombre';

// Autenticación (Sistema Nuevo)
import Login from './pages/Login';
import Registro from './pages/Register';
import VerifyOTP from './pages/VerifyOTP';
import ForgotPassword from './pages/ForgotPassword'; // La pestaña unificada que creamos

function App() {
  return (
    <CartProvider>
      <Router>
        {/* Envolvemos las rutas en un fragmento para manejar el layout */}
        <Routes>
          {/* Ruta de Administración: Sin Navbar ni Footer de la tienda */}
          <Route path="/admin/*" element={<AdminLayout />} />

          {/* Rutas de la Tienda: Con Navbar y Footer */}
          <Route
            path="*"
            element={
              <>
                <Navbar />
                <main style={{ minHeight: '80vh' }}>
                  <Routes>
                    {/* --- RUTAS PÚBLICAS NAVEGACIÓN --- */}
                    <Route path="/" element={<Inicio />} />
                    <Route path="/mujer" element={<Mujer />} />
                    <Route path="/hombre" element={<Hombre />} />
                    <Route path="/checkout" element={<Checkout />} />
                    <Route path="/perfil" element={<Perfil />} />
                    <Route path="/buscar" element={<Buscar />} />

                    {/* --- RUTAS DE PRODUCTOS --- */}
                    <Route path="/producto/:id" element={<ProductoDetalleMujer />} />
                    <Route path="/producto-hombre/:id" element={<ProductoDetalleHombre />} />

                    {/* --- RUTAS DE AUTENTICACIÓN --- */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Registro />} />
                    <Route path="/verify-otp" element={<VerifyOTP />} />
                    
                    {/* --- NUEVA RUTA DE RECUPERACIÓN (3 PASOS EN UNO) --- */}
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                  </Routes>
                </main>
                <Footer />
              </>
            }
          />
        </Routes>
      </Router>
    </CartProvider>
  );
}

export default App;