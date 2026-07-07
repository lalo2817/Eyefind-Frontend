import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { login } from '../../services/api'
import mascota from '../../assets/mascota.jpeg'
import iconCorreo from '../../assets/logo_de_correo.png'
import iconPassword from '../../assets/logo_de_contraseña.png'
import './Login.css'

export default function Login() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await login(email, password)
      if (data.token) {
        localStorage.setItem('token', data.token)
        localStorage.setItem('usuario', JSON.stringify(data.usuario))
        navigate('/home')
      } else {
        setError(data.error || 'Error al iniciar sesión')
      }
    } catch {
      setError('Error al conectar con el servidor')
    }
    setLoading(false)
  }

  return (
    <div className="login-page">
      {/* Panel izquierdo */}
      <div className="left-panel">
        <div className="welcome-content">
          <div className="avatar-container">
            <img src={mascota} alt="Mascota Eyefind" className="avatar-img" />
          </div>
          <h1>¡Bienvenido, mi amigo!</h1>
          <p>Explora nuevas conexiones y mira el mundo con otros ojos. Todo comienza hoy en Eyefind.</p>
        </div>
      </div>

      {/* Panel derecho */}
      <div className="right-panel">
        <div className="form-container">
          <h2>Bienvenido</h2>

          <form onSubmit={handleLogin}>
            <div className="input-group">
              <span className="icon-left">
                <img src={iconCorreo} alt="Email" />
              </span>
              <input
                type="email"
                placeholder="EMAIL"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError('') }}
                required
              />
            </div>

            <div className="input-group">
              <span className="icon-left">
                <img src={iconPassword} alt="Contraseña" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="CONTRASEÑA"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError('') }}
                required
              />
              <span
                className={`icon-right-lock ${showPassword ? 'locked' : ''}`}
                onClick={() => setShowPassword(!showPassword)}
              >
                <div className="lock-icon"></div>
              </span>
            </div>

            {error && <p className="login-error">{error}</p>}

            <div className="forgot-password">
              <span onClick={() => navigate('/recuperar-password')}>
                OLVIDASTE<br />TU CONTRASEÑA?
              </span>
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'INICIANDO...' : 'INICIAR SESIÓN'}
            </button>
          </form>

          <div className="register-section">
            <p>NO TIENES CUENTA?</p>
            <button className="btn-register" onClick={() => navigate('/registro')}>
              REGÍSTRATE AQUÍ
            </button>
          </div>

        </div>
      </div>

    </div>
  )
}
