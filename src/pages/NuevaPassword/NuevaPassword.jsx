import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import iconPassword from '../../assets/logo_de_contraseña.png'
import './NuevaPassword.css'

const BASE_URL = `${import.meta.env.VITE_API_URL}/api`

export default function NuevaPassword() {
  const navigate = useNavigate()
  const location = useLocation()
  const email = location.state?.email || ''

  const [password, setPassword] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const validar = (pass) => {
    return /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/.test(pass)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validar(password)) {
      setError('Mínimo 8 caracteres, una letra, un número y un carácter especial (@$!%*#?&)')
      return
    }
    if (password !== confirmar) {
      setError('Las contraseñas no coinciden')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${BASE_URL}/auth/nueva-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      const data = await res.json()
      if (data.message) {
        navigate('/login')
      } else {
        setError(data.error || 'Error al cambiar la contraseña')
      }
    } catch {
      setError('Error al conectar con el servidor')
    }
    setLoading(false)
  }

  return (
    <div className="np-wrapper">
      <div className="np-card">
        <div className="np-icon">🔒</div>
        <h2 className="np-title">Nueva contraseña</h2>
        <p className="np-sub">Crea una contraseña segura. No la compartas con nadie.</p>

        <form onSubmit={handleSubmit}>
          <div className="np-input-group">
            <span className="np-icon-left">
              <img src={iconPassword} alt="Password" />
            </span>
            <input
              type={showPass ? 'text' : 'password'}
              placeholder="NUEVA CONTRASEÑA"
              value={password}
              onChange={e => { setPassword(e.target.value); setError('') }}
              required
            />
            <span className="np-lock" onClick={() => setShowPass(!showPass)}>
              <div className={`lock-icon ${showPass ? 'open' : ''}`}></div>
            </span>
          </div>

          <div className="np-input-group">
            <span className="np-icon-left">
              <img src={iconPassword} alt="Confirmar" />
            </span>
            <input
              type={showConfirm ? 'text' : 'password'}
              placeholder="CONFIRMAR CONTRASEÑA"
              value={confirmar}
              onChange={e => { setConfirmar(e.target.value); setError('') }}
              required
            />
            <span className="np-lock" onClick={() => setShowConfirm(!showConfirm)}>
              <div className={`lock-icon ${showConfirm ? 'open' : ''}`}></div>
            </span>
          </div>

          <p className="np-hint">Mínimo 8 caracteres, una letra, un número y un carácter especial (@$!%*#?&)</p>

          {error && <p className="np-error">{error}</p>}

          <button type="submit" className="np-btn" disabled={loading}>
            {loading ? 'GUARDANDO...' : 'GUARDAR CONTRASEÑA'}
          </button>
        </form>

        <p className="np-back" onClick={() => navigate('/login')}>
          ← Volver al inicio de sesión
        </p>
      </div>
    </div>
  )
}