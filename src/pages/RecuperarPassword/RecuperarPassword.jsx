import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import iconCorreo from '../../assets/logo_de_correo.png'
import './RecuperarPassword.css'

const BASE_URL = `${import.meta.env.VITE_API_URL}/api`

export default function RecuperarPassword() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email) { setError('Ingresa tu correo'); return }
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${BASE_URL}/auth/recuperar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })
      const data = await res.json()
      if (data.message) {
        navigate('/verificar-recuperar', { state: { email } })
      } else {
        setError(data.error || 'Error al enviar el código')
      }
    } catch {
      setError('Error al conectar con el servidor')
    }
    setLoading(false)
  }

  return (
    <div className="rp-wrapper">
      <div className="rp-card">
        <div className="rp-icon">🔑</div>
        <h2 className="rp-title">¿Olvidaste tu contraseña?</h2>
        <p className="rp-sub">No te preocupes, te enviaremos un código a tu correo para que puedas recuperarla.</p>

        <form onSubmit={handleSubmit}>
          <div className="rp-input-group">
            <span className="rp-icon-left">
              <img src={iconCorreo} alt="Email" />
            </span>
            <input
              type="email"
              placeholder="CORREO ELECTRÓNICO"
              value={email}
              onChange={e => { setEmail(e.target.value); setError('') }}
              required
            />
          </div>

          {error && <p className="rp-error">{error}</p>}

          <button type="submit" className="rp-btn" disabled={loading}>
            {loading ? 'ENVIANDO...' : 'ENVIAR CÓDIGO'}
          </button>
        </form>

        <p className="rp-back" onClick={() => navigate('/login')}>
          ← Volver al inicio de sesión
        </p>
      </div>
    </div>
  )
}