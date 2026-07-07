import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getSugerencias, enviarSolicitud } from '../../services/api'
import iconAgregar from '../../assets/emoticonos/agregar.png'
import mascota from '../../assets/mascota.jpeg'
import './AmigosSugerencias.css'

export default function AmigosSugerencias() {
  const navigate = useNavigate()
  const [usuarios, setUsuarios] = useState([])
  const [enviados, setEnviados] = useState([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    const cargar = async () => {
      try {
        const data = await getSugerencias()
        if (Array.isArray(data)) setUsuarios(data)
      } catch (err) {
        console.log('Error sugerencias:', err)
      }
      setCargando(false)
    }
    cargar()
  }, [])

  const handleAgregar = async (id) => {
    try {
      await enviarSolicitud(id)
      setEnviados(prev => [...prev, id])
    } catch (err) {
      console.log('Error solicitud:', err)
    }
  }

  const irAlHome = () => navigate('/home')

  return (
    <div className="as-wrapper">
      <div className="as-card">

        <div className="as-header">
          <div className="as-logo">
            <img src={mascota} alt="Eyefind" />
          </div>
          <h1 className="as-title">¡Bienvenido a Eyefind!</h1>
          <p className="as-sub">
            Envía solicitudes para tener nuevos amigos y ver sus publicaciones
          </p>
        </div>

        {cargando ? (
          <div className="as-loading">
            <div className="as-spinner" />
            <p>Buscando personas...</p>
          </div>
        ) : usuarios.length === 0 ? (
          <div className="as-empty">
            <span>👥</span>
            <p>Aún no hay otros usuarios registrados</p>
            <span className="as-empty-sub">Cuando se registren aparecerán aquí</span>
          </div>
        ) : (
          <div className="as-list">
            {usuarios.map(u => (
              <div key={u.id} className="as-item">
                <div className="as-avatar">
                  {u.avatar
                    ? <img src={u.avatar} alt={u.nombre} />
                    : u.nombre?.charAt(0).toUpperCase()
                  }
                </div>
                <div className="as-info">
                  <span className="as-nombre">{u.nombre}</span>
                  <span className="as-hint">¿Quieres conectar?</span>
                </div>
                <button
                  className={`as-btn ${enviados.includes(u.id) ? 'enviado' : ''}`}
                  onClick={() => handleAgregar(u.id)}
                  disabled={enviados.includes(u.id)}
                >
                  {enviados.includes(u.id) ? '✓ Enviado' : (
                    <><img src={iconAgregar} alt="Agregar" /> Agregar</>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="as-footer">
          <button className="as-btn-home" onClick={irAlHome}>
            Empezar a explorar 🚀
          </button>
          <button className="as-btn-omitir" onClick={irAlHome}>
            Omitir por ahora
          </button>
        </div>

      </div>
    </div>
  )
}
