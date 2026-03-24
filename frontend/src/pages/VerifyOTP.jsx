import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import '../css/Auth.css';

const VerifyOTP = () => {
    const [otp, setOtp] = useState(new Array(6).fill(""));
    const location = useLocation();
    const navigate = useNavigate();
    
    // Obtenemos el email del estado de navegación o del localStorage
    const email = location.state?.email || localStorage.getItem('tempEmail');

    useEffect(() => {
        if (!email) {
            Swal.fire({
                title: 'Sesión expirada',
                text: 'No encontramos un correo para verificar.',
                icon: 'warning',
                confirmButtonColor: '#1e3a8a'
            }).then(() => navigate('/register'));
        }
    }, [email, navigate]);

    const handleChange = (element, index) => {
        if (isNaN(element.value)) return;

        let newOtp = [...otp];
        newOtp[index] = element.value;
        setOtp(newOtp);

        // Mover automáticamente al siguiente cuadro
        if (element.value && element.nextSibling) {
            element.nextSibling.focus();
        }
    };

    const handleKeyDown = (e, index) => {
        // Si presionas borrar y el campo está vacío, vuelve al anterior
        if (e.key === "Backspace" && !otp[index] && e.target.previousSibling) {
            e.target.previousSibling.focus();
        }
    };

    const handleVerify = async () => {
        const code = otp.join("");
        
        if (code.length < 6) {
            Swal.fire('Código incompleto', 'Debes ingresar los 6 dígitos.', 'info');
            return;
        }

        try {
            const res = await fetch('http://localhost:4000/api/verify-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, otp: code })
            });

            if (res.ok) {
                localStorage.removeItem('tempEmail');
                Swal.fire({
                    title: '¡Excelente!',
                    text: 'Tu cuenta ha sido activada correctamente.',
                    icon: 'success',
                    confirmButtonColor: '#1e3a8a'
                }).then(() => navigate('/login'));
            } else {
                Swal.fire('Error', 'El código es incorrecto o ya expiró.', 'error');
            }
        } catch (err) {
            Swal.fire('Error de conexión', 'No pudimos contactar con el servidor.', 'error');
        }
    };

    if (!email) return null;

    return (
        <div className="auth-wrapper">
            <div className="auth-card">
                <div className="auth-header">
                    <h2 className="auth-title">Verificar Cuenta</h2>
                    <p className="auth-subtitle">
                        Introduce el código de seguridad enviado a:
                    </p>
                    <p style={{ color: 'var(--text-main)', fontWeight: '700', marginTop: '10px', textAlign: 'center' }}>
                        {email}
                    </p>
                </div>

                {/* Contenedor de los 6 cuadritos */}
                <div className="otp-box-container">
                    {otp.map((digit, index) => (
                        <input
                            key={index}
                            className="otp-field"
                            type="text"
                            maxLength="1"
                            value={digit}
                            onChange={e => handleChange(e.target, index)}
                            onKeyDown={e => handleKeyDown(e, index)}
                            onFocus={e => e.target.select()}
                        />
                    ))}
                </div>

                {/* Botón con la clase primaria del CSS */}
                <button className="auth-btn-primary" onClick={handleVerify}>
                    ACTIVAR MI CUENTA
                </button>

                <div className="auth-switch">
                    <button 
                        className="auth-btn-back" 
                        onClick={() => navigate('/register')}
                    >
                        ← Volver al Registro
                    </button>
                </div>
            </div>
        </div>
    );
};

export default VerifyOTP;