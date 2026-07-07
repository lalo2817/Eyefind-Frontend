import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getSugerencias, enviarSolicitud } from '../../services/api'
import useRealtimeAmigos from '../../hooks/useRealtimeAmigos'
import iconInicio from '../../assets/emoticonos/inicio.png'
import iconBuscar from '../../assets/emoticonos/buscar.png'
import iconAgregar from '../../assets/emoticonos/agregar.png'
import iconRechazar from '../../assets/emoticonos/rechazar.png'
import mascota from '../../assets/mascota.jpeg'
import './Amigos.css'

function Toast({ mensaje, tipo }) {
  return <div className={`toast toast-${tipo}`}>{mensaje}</div>
}

// Detectar si el usuario es nuevo (menos de 7 días)
const esNuevo = (creado_at) => {
  if (!creado_at) return false
  const diff = (Date.now() - new Date(creado_at)) / (1000 * 60 * 60 * 24)
  return diff < 7
}

export default function Amigos() {
  const navigate = useNavigate()

  // ⭐ Realtime: solicitudes y amigos
  const { solicitudes, amigos } = useRealtimeAmigos()

  const [usuarios, setUsuarios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [enviados, setEnviados] = useState([])
  const [removiendo, setRemoviendo] = useState([])
  const [toasts, setToasts] = useState([])

  const cargar = async () => {
    try {
      const data = await getSugerencias()

      // ⭐ Filtrar usuarios que ya enviaron solicitud
      const filtrados = data.filter(u =>
        !solicitudes.some(s => s.origen_id === u.id) &&
        !amigos.some(a => a.id === u.id)
      )

      setUsuarios(filtrados)
    } catch (err) {
      console.log('Error sugerencias:', err)
    }

    setCargando(false)
  }

  useEffect(() => {
    cargar()
  }, [solicitudes, amigos]) // ⭐ Realtime: se actualiza cuando cambian

  // 🔥 Cuando quedan pocas sugerencias visibles, trae más gente nueva del
  // backend (getSugerencias ya excluye a quien tiene solicitud pendiente,
  // rechazada o ya es tu amigo, así que siempre trae gente distinta)
  const rellenarSiHacenFalta = async (restantes) => {
    if (restantes > 3) return
    try {
      const data = await getSugerencias()
      setUsuarios(prev => {
        const idsActuales = prev.map(u => u.id)
        const nuevos = data.filter(u => !idsActuales.includes(u.id))
        return [...prev, ...nuevos]
      })
    } catch (err) {
      console.log('Error trayendo más sugerencias:', err)
    }
  }

  const mostrarToast = (mensaje, tipo = 'success') => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, mensaje, tipo }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 2500)
  }

  const agregar = async (u) => {
    try {
      await enviarSolicitud(u.id)
      setEnviados(prev => [...prev, u.id])
      mostrarToast(`✅ Solicitud enviada a ${u.nombre}`, 'success')

      // Animación de remover
      setTimeout(() => {
        setRemoviendo(prev => [...prev, u.id])
        setTimeout(() => {
          setUsuarios(prev => {
            const nuevaLista = prev.filter(x => x.id !== u.id)
            rellenarSiHacenFalta(nuevaLista.length)
            return nuevaLista
          })
          setRemoviendo(prev => prev.filter(r => r !== u.id))
        }, 400)
      }, 800)
    } catch (err) {
      mostrarToast('Error al enviar solicitud', 'error')
    }
  }

  const ignorar = (u) => {
    mostrarToast(`Ignoraste a ${u.nombre}`, 'error')
    setRemoviendo(prev => [...prev, u.id])
    setTimeout(() => {
      setUsuarios(prev => {
        const nuevaLista = prev.filter(x => x.id !== u.id)
        rellenarSiHacenFalta(nuevaLista.length)
        return nuevaLista
      })
      setRemoviendo(prev => prev.filter(r => r !== u.id))
    }, 400)
  }

  const verPerfil = (u) => {
    navigate(`/perfil/${u.id}`)
  }

  return (
    <div className="amigos-viewport">

      <header className="amigos-navbar">
        <span className="amigos-logo">EYEFIND</span>
        <h1 className="amigos-slogan">Conoce nuevas personas</h1>
        <div className="amigos-nav-icons">
          <button className="icon-neon" onClick={() => navigate('/home')}>
            <img src={iconInicio} alt="Inicio" />
          </button>
          <button className="icon-neon" onClick={() => navigate('/buscar')}>
            <img src={iconBuscar} alt="Buscar" />
          </button>
        </div>
      </header>

      <main className="amigos-main">
        {cargando ? (
          <div className="amigos-empty">
            <div className="amigos-spinner" />
            <p>Buscando personas...</p>
          </div>
        ) : usuarios.length === 0 ? (
          <div className="amigos-empty">
            <span>👥</span>
            <p>No hay más sugerencias por ahora</p>
            <span className="amigos-empty-sub">
              Cuando se registren nuevos usuarios aparecerán aquí
            </span>
          </div>
        ) : (
          <ul className="user-list">
            {usuarios.map(u => (
              <li key={u.id} className={`user-item ${removiendo.includes(u.id) ? 'remove-animation' : ''}`}>

                {esNuevo(u.creado_at) && (
                  <span className="badge-nuevo">🆕 Nuevo en Eyefind</span>
                )}

                <div
                  className="avatar-container"
                  onClick={() => verPerfil(u)}
                  style={{ cursor: 'pointer' }}
                  title="Ver perfil"
                >
                  {u.avatar
                    ? <img src={u.avatar} alt={u.nombre} className="avatar-img" />
                    : <div className="avatar">{u.nombre?.charAt(0).toUpperCase()}</div>
                  }
                </div>

                <div
                  className="user-info"
                  onClick={() => verPerfil(u)}
                  style={{ cursor: 'pointer' }}
                  title="Ver perfil"
                >
                  <h2>{u.nombre}</h2>
                  <p>{esNuevo(u.creado_at) ? '¡Agrégalo, acaba de unirse!' : '¿Deseas conocer a un nuevo amigo?'}</p>
                </div>

                <div className="actions">
                  <button
                    className="btn btn-accept"
                    onClick={() => agregar(u)}
                    title="Agregar amigo"
                    disabled={enviados.includes(u.id)}
                  >
                    <img src={iconAgregar} alt="Agregar" />
                  </button>

                  <button
                    className="btn btn-reject"
                    onClick={() => ignorar(u)}
                    title="Ignorar"
                  >
                    <img src={iconRechazar} alt="Ignorar" />
                  </button>
                </div>

              </li>
            ))}
          </ul>
        )}
      </main>

      <div className="toast-container">
        {toasts.map(t => <Toast key={t.id} mensaje={t.mensaje} tipo={t.tipo} />)}
      </div>

    </div>
  )
}