import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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

const ForgotPassword = () => {
    const navigate = useNavigate();
    const [step, setStep]                      = useState(1);
    const [email, setEmail]                    = useState('');
    const [otp, setOtp]                        = useState(new Array(6).fill(""));
    const [nuevaContrasena, setNuevaContrasena] = useState('');
    const [showPass, setShowPass]              = useState(false);
    const [loading, setLoading]                = useState(false);

    const handleOtpChange = (element, index) => {
        if (isNaN(element.value)) return;
        let newOtp = [...otp];
        newOtp[index] = element.value;
        setOtp(newOtp);
        if (element.value && element.nextSibling) element.nextSibling.focus();
    };

    const handleOtpKeyDown = (e, index) => {
        if (e.key === "Backspace" && !otp[index] && e.target.previousSibling)
            e.target.previousSibling.focus();
    };

    const handleSendCode = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch('http://localhost:4000/api/forgot-password', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email.trim() })
            });
            if (res.ok) { Swal.fire('Enviado', 'Codigo enviado al correo', 'success'); setStep(2); }
            else { const data = await res.json(); Swal.fire('Error', data.message, 'error'); }
        } catch { Swal.fire('Error', 'Error de conexion', 'error'); }
        finally { setLoading(false); }
    };

    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        const code = otp.join("");
        if (code.length < 6) return Swal.fire('Atencion', 'Ingresa el codigo completo', 'warning');
        setLoading(true);
        try {
            const res = await fetch('http://localhost:4000/api/validate-otp-reset', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email.trim(), codigo: code })
            });
            if (res.ok) { setStep(3); }
            else { const data = await res.json(); Swal.fire('Error', data.message || 'Codigo incorrecto', 'error'); }
        } catch { Swal.fire('Error', 'Error de red', 'error'); }
        finally { setLoading(false); }
    };

    const handleFinalReset = async (e) => {
        e.preventDefault();
        if (nuevaContrasena.length < 8)
            return Swal.fire('Seguridad', 'La contrasena debe tener al menos 8 caracteres', 'warning');
        setLoading(true);
        try {
            const res = await fetch('http://localhost:4000/api/reset-password', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, codigo: otp.join(""), nuevaContrasena })
            });
            if (res.ok) {
                Swal.fire('Exito', 'Contrasena actualizada correctamente', 'success').then(() => navigate('/login'));
            } else { const data = await res.json(); Swal.fire('Error', data.message, 'error'); }
        } catch { Swal.fire('Error', 'Error de conexion', 'error'); }
        finally { setLoading(false); }
    };

    return (
        <div className="auth-wrapper">
            <div className="auth-card">
                <div className="auth-header">
                    <h2 className="auth-title">Recuperar Acceso</h2>
                    <p className="auth-subtitle">
                        {step === 1 ? "Ingresa tu correo electronico" :
                         step === 2 ? "Ingresa el codigo enviado a tu email" :
                         "Establece tu nueva contrasena de 8 caracteres"}
                    </p>
                </div>

                {step === 1 && (
                    <form className="auth-form" onSubmit={handleSendCode}>
                        <div className="auth-input-group">
                            <label className="auth-label">Correo Electronico</label>
                            <input type="email" className="auth-input" value={email}
                                onChange={(e) => setEmail(e.target.value)} required />
                        </div>
                        <button type="submit" className="auth-btn-primary" disabled={loading}>SOLICITAR CODIGO</button>
                    </form>
                )}

                {step === 2 && (
                    <div className="auth-form">
                        <div className="otp-box-container">
                            {otp.map((digit, index) => (
                                <input key={index} className="otp-field" type="text" maxLength="1"
                                    value={digit}
                                    onChange={e => handleOtpChange(e.target, index)}
                                    onKeyDown={e => handleOtpKeyDown(e, index)}
                                />
                            ))}
                        </div>
                        <button onClick={handleVerifyOTP} className="auth-btn-primary" disabled={loading}>
                            {loading ? 'VALIDANDO...' : 'VERIFICAR CODIGO'}
                        </button>
                    </div>
                )}

                {step === 3 && (
                    <form className="auth-form" onSubmit={handleFinalReset}>
                        <div className="auth-input-group">
                            <label className="auth-label">Nueva Contrasena</label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    type={showPass ? 'text' : 'password'}
                                    className="auth-input"
                                    placeholder="Minimo 8 caracteres"
                                    value={nuevaContrasena}
                                    onChange={(e) => setNuevaContrasena(e.target.value)}
                                    required
                                    style={{ paddingRight: '2.8rem' }}
                                />
                                <button type="button" tabIndex={-1}
                                    onClick={() => setShowPass(p => !p)} style={eyeBtn}>
                                    {showPass ? <EyeOffIcon /> : <EyeIcon />}
                                </button>
                            </div>
                        </div>
                        <button type="submit" className="auth-btn-primary" disabled={loading}>
                            ACTUALIZAR CONTRASEÑA
                        </button>
                    </form>
                )}

                <button onClick={() => navigate('/login')} className="auth-btn-back">
                    Volver al Inicio
                </button>
            </div>
        </div>
    );
};

export default ForgotPassword;