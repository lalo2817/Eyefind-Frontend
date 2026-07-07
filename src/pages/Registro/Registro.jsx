import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { registro } from '../../services/api'
import iconCorreo from '../../assets/logo_de_correo.png'
import iconPassword from '../../assets/logo_de_contraseña.png'
import './Registro.css'

export default function Registro() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [form, setForm] = useState({ nombre: '', email: '', password: '', confirmar: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const pupilRef = useRef(null)
  const eyeRef = useRef(null)

  // Ojo que persigue el ratón
  useEffect(() => {
    const mover = (e) => {
      const eye = eyeRef.current
      const pupil = pupilRef.current
      if (!eye || !pupil) return
      const rect = eye.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = e.clientX - cx
      const dy = e.clientY - cy
      const angle = Math.atan2(dy, dx)
      const dist = Math.min(Math.hypot(dx, dy), 28)
      const x = Math.cos(angle) * dist
      const y = Math.sin(angle) * dist
      pupil.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`
    }

    const moverTouch = (e) => {
      const touch = e.touches[0]
      mover({ clientX: touch.clientX, clientY: touch.clientY })
    }

    window.addEventListener('mousemove', mover)
    window.addEventListener('touchmove', moverTouch, { passive: true })
    return () => {
      window.removeEventListener('mousemove', mover)
      window.removeEventListener('touchmove', moverTouch)
    }
  }, [])

  const validarPassword = (pass) => {
    return /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/.test(pass)
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validarPassword(form.password)) {
      setError('Mínimo 8 caracteres, una letra, un número y un carácter especial (@$!%*#?&)')
      return
    }
    if (form.password !== form.confirmar) {
      setError('Las contraseñas no coinciden')
      return
    }
    setLoading(true)
    try {
      const data = await registro(form.nombre, form.email, form.password)
      if (data.message) {
        navigate('/onboarding', {
          state: { nombre: form.nombre, email: form.email, esGoogle: false }
        })
      } else {
        setError(data.error || 'Error al registrar')
      }
    } catch {
      setError('Error al conectar con el servidor')
    }
    setLoading(false)
  }

  return (
    <div className="registro-container">

      {/* Panel izquierdo - ojo gigante */}
      <div className="left-panel">
        <div className="eye-wrapper" ref={eyeRef}>
          <div className="eye-shape">
            <div className="eye-iris">
              <div className="eye-pupil" ref={pupilRef}></div>
            </div>
            <div className="eye-shine"></div>
          </div>
        </div>
        <h1 className="left-title">Únete a<br />Eyefind</h1>
        <p className="left-sub">Mira el mundo con otros ojos. Crea tu cuenta y empieza a conectar.</p>
      </div>

      {/* Panel derecho */}
      <div className="right-panel">
        <div className="form-container">
          <h2>Crear cuenta</h2>

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <span className="icon-left">👤</span>
              <input
                type="text"
                name="nombre"
                placeholder="NOMBRE COMPLETO"
                value={form.nombre}
                onChange={handleChange}
                required
              />
            </div>

            <div className="input-group">
              <span className="icon-left">
                <img src={iconCorreo} alt="Email" />
              </span>
              <input
                type="email"
                name="email"
                placeholder="CORREO ELECTRÓNICO"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="input-group">
              <span className="icon-left">
                <img src={iconPassword} alt="Contraseña" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="CONTRASEÑA"
                value={form.password}
                onChange={handleChange}
                required
              />
              <span className="icon-right-lock" onClick={() => setShowPassword(!showPassword)}>
                <div className={`lock-icon ${showPassword ? 'open' : ''}`}></div>
              </span>
            </div>

            <div className="input-group">
              <span className="icon-left">
                <img src={iconPassword} alt="Confirmar" />
              </span>
              <input
                type={showConfirm ? 'text' : 'password'}
                name="confirmar"
                placeholder="CONFIRMAR CONTRASEÑA"
                value={form.confirmar}
                onChange={handleChange}
                required
              />
              <span className="icon-right-lock" onClick={() => setShowConfirm(!showConfirm)}>
                <div className={`lock-icon ${showConfirm ? 'open' : ''}`}></div>
              </span>
            </div>

            <p className="password-hint">
              Mínimo 8 caracteres, una letra, un número y un carácter especial (@$!%*#?&)
            </p>

            {error && <p className="error-msg">{error}</p>}

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'CREANDO CUENTA...' : 'CREAR CUENTA'}
            </button>
          </form>

          <div className="login-link">
            <p>¿Ya tienes una cuenta?</p>
            <button className="btn-login" onClick={() => navigate('/login')}>
              INICIA SESIÓN
            </button>
          </div>

        </div>
      </div>
    </div>
  )
}