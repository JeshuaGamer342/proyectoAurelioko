import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import '../css/Auth.css';

const EyeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);

const EyeOffIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88L6.59 6.59m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
  </svg>
);

const eyeBtn = {
    position: 'absolute', right: '0.75rem', top: '50%',
    transform: 'translateY(-50%)', background: 'none',
    border: 'none', cursor: 'pointer', padding: 0,
    color: '#6b7280', display: 'flex', alignItems: 'center',
};

const Register = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        nombre: '', email: '', telefono: '', contrasena: '', confirmarContrasena: ''
    });
    const [showPass,    setShowPass]    = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (formData.contrasena.length < 8) {
            return Swal.fire({ icon: 'warning', title: 'Contrasena muy corta', text: 'La contrasena debe tener al menos 8 caracteres.', confirmButtonColor: '#1e3a8a' });
        }
        if (formData.contrasena !== formData.confirmarContrasena) {
            return Swal.fire({ icon: 'error', title: 'Ups!', text: 'Las contrasenas no coinciden.', confirmButtonColor: '#1e3a8a' });
        }

        Swal.fire({ title: 'Procesando registro...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

        try {
            const response = await fetch('http://localhost:4000/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nombre: formData.nombre, email: formData.email, telefono: formData.telefono, contrasena: formData.contrasena })
            });
            const data = await response.json();
            if (response.ok) {
                Swal.fire({ icon: 'success', title: 'Registro Exitoso!', text: 'Revisa tu correo para el codigo de activacion.', confirmButtonColor: '#1e3a8a' })
                    .then(() => navigate('/verify-otp', { state: { email: formData.email } }));
            } else {
                Swal.fire({ icon: 'warning', title: 'Error', text: data.message, confirmButtonColor: '#1e3a8a' });
            }
        } catch {
            Swal.fire({ icon: 'error', title: 'Error de red', text: 'No se pudo conectar con el servidor.', confirmButtonColor: '#1e3a8a' });
        }
    };

    return (
        <div className="auth-wrapper">
            <div className="auth-card">
                <div className="auth-header">
                    <h2 className="auth-title">Crear Cuenta</h2>
                    <p className="auth-subtitle">Registrate en <b>YAAX PERFORMANCE</b></p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="auth-input-group">
                        <label className="auth-label">Nombre Completo</label>
                        <input type="text" name="nombre" className="auth-input" placeholder="Tu nombre" onChange={handleChange} required />
                    </div>
                    <div className="auth-input-group">
                        <label className="auth-label">Correo Electronico</label>
                        <input type="email" name="email" className="auth-input" placeholder="correo@ejemplo.com" onChange={handleChange} required />
                    </div>
                    <div className="auth-input-group">
                        <label className="auth-label">Telefono</label>
                        <input type="tel" name="telefono" className="auth-input" placeholder="10 digitos" onChange={handleChange} required />
                    </div>

                    <div className="auth-input-group">
                        <label className="auth-label">Contrasena</label>
                        <div style={{ position: 'relative' }}>
                            <input type={showPass ? 'text' : 'password'} name="contrasena" className="auth-input"
                                placeholder="........" onChange={handleChange} required style={{ paddingRight: '2.8rem' }} />
                            <button type="button" tabIndex={-1} onClick={() => setShowPass(p => !p)} style={eyeBtn}>
                                {showPass ? <EyeOffIcon /> : <EyeIcon />}
                            </button>
                        </div>
                        <span className="auth-hint">Minimo 8 caracteres</span>
                    </div>

                    <div className="auth-input-group">
                        <label className="auth-label">Confirmar Contrasena</label>
                        <div style={{ position: 'relative' }}>
                            <input type={showConfirm ? 'text' : 'password'} name="confirmarContrasena" className="auth-input"
                                placeholder="Repite tu contrasena" onChange={handleChange} required style={{ paddingRight: '2.8rem' }} />
                            <button type="button" tabIndex={-1} onClick={() => setShowConfirm(p => !p)} style={eyeBtn}>
                                {showConfirm ? <EyeOffIcon /> : <EyeIcon />}
                            </button>
                        </div>
                        {formData.confirmarContrasena && formData.contrasena !== formData.confirmarContrasena && (
                            <span className="auth-error-text">Las contrasenas no coinciden</span>
                        )}
                    </div>

                    <button type="submit" className="auth-btn-primary">REGISTRARME</button>
                </form>

                <p className="auth-switch">
                    Ya tienes cuenta? <Link to="/login">Inicia sesion</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;