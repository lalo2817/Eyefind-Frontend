import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getLogros } from '../../services/api'
import iconInicio from '../../assets/emoticonos/inicio.png'
import iconLogros from '../../assets/emoticonos/logros.png'
import './Logros.css'

export default function Logros() {
  const navigate = useNavigate()
  const [logros, setLogros] = useState([])
  const [cargando, setCargando] = useState(true)
  const [nuevoDesbloqueado, setNuevoDesbloqueado] = useState(null)

  useEffect(() => {
    getLogros()
      .then(data => {
        if (!Array.isArray(data)) return

        // 🔥 Comparar con lo que ya sabíamos que estaba desbloqueado
        // (guardado en localStorage) para detectar si algo se
        // desbloqueó justo ahora y mostrar una animación/aviso
        const vistosAntes = JSON.parse(localStorage.getItem('logros_vistos') || '[]')
        const nuevo = data.find(l => l.desbloqueado && !vistosAntes.includes(l.id))

        if (nuevo) setNuevoDesbloqueado(nuevo)

        localStorage.setItem(
          'logros_vistos',
          JSON.stringify(data.filter(l => l.desbloqueado).map(l => l.id))
        )

        setLogros(data)
      })
      .catch(err => console.log('Error cargando logros:', err))
      .finally(() => setCargando(false))
  }, [])

  return (
    <div className="logros-wrapper">

      <button className="logros-mobile-home" onClick={() => navigate('/home')}>
        <img src={iconInicio} alt="Inicio" />
      </button>

      {/* 🎉 Aviso de logro recién desbloqueado */}
      {nuevoDesbloqueado && (
        <div className="logro-toast" onClick={() => setNuevoDesbloqueado(null)}>
          <span className="logro-toast-emoji">{nuevoDesbloqueado.emoji}</span>
          <div>
            <strong>¡Logro desbloqueado!</strong>
            <p>{nuevoDesbloqueado.titulo}</p>
          </div>
        </div>
      )}

      <div className="logros-container">
        <header className="logros-header">
          <div className="logros-icon-big">
            <img src={iconLogros} alt="Logros" />
          </div>
          <div>
            <h1 className="logros-title">TUS LOGROS</h1>
            <p className="logros-sub">Desbloquea logros usando Eyefind</p>
          </div>
        </header>

        {cargando ? (
          <p style={{ textAlign: 'center', opacity: 0.7 }}>Cargando...</p>
        ) : (
          <div className="logros-grid">
            {logros.map(logro => (
              <div key={logro.id} className={`logro-card ${logro.desbloqueado ? 'desbloqueado' : 'bloqueado'}`}>
                <div className="logro-emoji">{logro.emoji}</div>
                <div className="logro-info">
                  <h3>{logro.titulo}</h3>
                  <p>{logro.desc}</p>
                </div>
                <div className="logro-estado">
                  {logro.desbloqueado ? '✅' : '🔒'}
                </div>
              </div>
            ))}
          </div>
        )}

        <button className="btn-volver" onClick={() => navigate('/notificaciones')}>
          ← Volver a notificaciones
        </button>
      </div>
    </div>
  )
}
