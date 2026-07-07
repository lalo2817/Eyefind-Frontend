import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useRealtimeNotificaciones from '../../hooks/useRealtimeNotificaciones'

import {
  marcarTodasLeidas,
  aceptarSolicitud,
  rechazarSolicitud,
  actualizarEstadoNoti
} from '../../services/api'

import mascota from '../../assets/mascota.jpeg'
import iconInicio from '../../assets/emoticonos/inicio.png'
import iconLogros from '../../assets/emoticonos/logros.png'

import './Notificaciones.css'

// Íconos por tipo
const ICONOS = {
  like: '👍',
  corazon: '❤️',
  risa: '😂',
  asombro: '😮',
  estilo: '✨',
  shock: '💀',
  frio: '🥶',
  triste: '😢',
  comentario: '💬',
  compartido: '🔁',
  solicitud: '👥',
  aceptado: '✅',
  invitacion: '👥',
  advertencia: '⚠️',
}

// Mensajes por tipo
const MENSAJES = {
  like: 'le gustó tu publicación 👍',
  corazon: 'le encantó tu publicación ❤️',
  risa: 'se rió de tu publicación 😂',
  asombro: 'se asombró con tu publicación 😮',
  estilo: 'encontró tu publicación con estilo ✨',
  shock: 'quedó en shock con tu publicación 💀',
  frio: 'sintió frío con tu publicación 🥶',
  triste: 'se entristeció con tu publicación 😢',
  comentario: 'comentó tu publicación 💬',
  compartido: 'compartió tu publicación 🔁',
  solicitud: 'te envió una solicitud de amistad 👥',
  aceptado: 'aceptó tu solicitud de amistad ✅',
  invitacion: 'te invitó a un grupo 👥',
  advertencia: 'recibiste una advertencia ⚠️',
}

// Tiempo relativo
function tiempoRelativo(fecha) {
  const diff = (Date.now() - new Date(fecha)) / 1000
  if (diff < 60) return 'Ahora'
  if (diff < 3600) return `Hace ${Math.floor(diff / 60)} min`
  if (diff < 86400) return `Hace ${Math.floor(diff / 3600)} h`
  return `Hace ${Math.floor(diff / 86400)} d`
}

export default function Notificaciones() {
  const navigate = useNavigate()

  // ⭐ Hook realtime
  const { notificaciones, setNotificaciones, cargando } = useRealtimeNotificaciones()

  const [procesando, setProcesando] = useState([])

  // Marcar todas como leídas
  const handleMarcarTodas = async () => {
    try {
      await marcarTodasLeidas()
      setNotificaciones(prev => prev.map(n => ({ ...n, leida: true })))
    } catch {}
  }

  // Aceptar solicitud
  const handleAceptar = async (noti) => {
    setProcesando(prev => [...prev, noti.id])

    try {
      const result = await aceptarSolicitud(noti.origen_id)
      if (result.message) {
        await actualizarEstadoNoti(noti.id, 'aceptado')
        setNotificaciones(prev =>
          prev.map(n =>
            n.id === noti.id ? { ...n, estado: 'aceptado', leida: true } : n
          )
        )
      }
    } catch (err) {
      console.log('Error aceptar:', err)
    }

    setProcesando(prev => prev.filter(id => id !== noti.id))
  }

  // Rechazar solicitud
  const handleRechazar = async (noti) => {
    setProcesando(prev => [...prev, noti.id])

    try {
      const result = await rechazarSolicitud(noti.origen_id)
      if (result.message) {
        await actualizarEstadoNoti(noti.id, 'rechazado')
        setNotificaciones(prev => prev.filter(n => n.id !== noti.id))
      }
    } catch (err) {
      console.log('Error rechazar:', err)
    }

    setProcesando(prev => prev.filter(id => id !== noti.id))
  }

  // Click en notificación
  const handleClickNoti = (noti) => {
    if (!noti.leida) {
      actualizarEstadoNoti(noti.id, 'leida')
      setNotificaciones(prev =>
        prev.map(n => (n.id === noti.id ? { ...n, leida: true } : n))
      )
    }

    if (['like','corazon','risa','asombro','estilo','shock','frio','triste'].includes(noti.tipo)) {
      window.openReacciones?.(noti.publicacion_id)
      return
    }

    if (noti.tipo === 'comentario') {
      window.openComentarios?.({ id: noti.publicacion_id })
      return
    }

    if (noti.tipo === 'compartido') {
      navigate(`/publicacion/${noti.publicacion_id}`)
      return
    }

    if (noti.tipo === 'aceptado') {
      navigate(`/perfil/${noti.origen_id}`)
      return
    }

    if (noti.tipo === 'invitacion') {
      navigate(`/grupos/${noti.grupo_id}`)
      return
    }

    if (noti.tipo === 'advertencia') {
      window.openAdvertencia?.(noti)
      return
    }
  }

  const noLeidas = notificaciones.filter(n => !n.leida).length

  return (
    <div className="noti-container">

      {/* Botones móviles */}
      <button className="mobile-btn mobile-home" onClick={() => navigate('/home')}>
        <img src={iconInicio} alt="Inicio" />
      </button>

      <button className="mobile-btn mobile-trophy" onClick={() => navigate('/logros')}>
        <img src={iconLogros} alt="Logros" />
      </button>

      {/* Sidebar */}
      <aside className="noti-sidebar">
        <h1 className="sidebar-title">NOTIFICACIONES</h1>

        <div className="menu-item" onClick={() => navigate('/logros')}>
          <div className="circle-icon trophy-glow">
            <img src={iconLogros} alt="Logros" />
          </div>
          <h2>VER LOGROS</h2>
        </div>

        <div className="menu-item" onClick={() => navigate('/configuracion')}>
          <div className="circle-icon brand-glow">
            <img src={mascota} alt="Eyefind" />
          </div>
          <h2>EYEFIND</h2>
        </div>
      </aside>

      {/* Panel */}
      <main className="noti-panel">

        <div className="noti-panel-header">
          <button className="home-box" onClick={() => navigate('/home')}>
            <img src={iconInicio} alt="Inicio" />
          </button>

          <div className="noti-titulo-wrapper">
            <h2 className="noti-titulo">Notificaciones</h2>
            {noLeidas > 0 && (
              <span className="noti-badge">{noLeidas > 3 ? '+3' : noLeidas}</span>
            )}
          </div>

          {noLeidas > 0 && (
            <button className="btn-marcar-todas" onClick={handleMarcarTodas}>
              Marcar todas como leídas
            </button>
          )}
        </div>

        <div className="noti-list">

          {cargando ? (
            <div className="noti-empty">
              <div className="noti-spinner" />
              <p>Cargando notificaciones...</p>
            </div>
          ) : notificaciones.length === 0 ? (
            <div className="noti-empty">
              <span className="noti-empty-icon">🔔</span>
              <p className="noti-empty-title">No tienes notificaciones aún</p>
              <p className="noti-empty-sub">
                Aquí aparecerán cuando alguien te dé like, comente tu publicación,
                te envíe una solicitud de amistad o interactúe contigo.
              </p>
            </div>
          ) : (
            notificaciones.map(noti => {

              const tipoClase =
                ['like','corazon','risa','asombro','estilo','shock','frio','triste'].includes(noti.tipo)
                  ? 'reaccion'
                  : noti.tipo === 'comentario'
                  ? 'comentario'
                  : noti.tipo === 'compartido'
                  ? 'compartido'
                  : noti.tipo === 'invitacion'
                  ? 'invitacion'
                  : noti.tipo === 'advertencia'
                  ? 'advertencia'
                  : ''

              return (
                <div
                  key={noti.id}
                  className={`noti-card ${tipoClase} ${!noti.leida ? 'no-leida' : ''} ${
                    noti.estado === 'aceptado' ? 'aceptada' : ''
                  }`}
                  onClick={() => handleClickNoti(noti)}
                >

                  {/* Avatar */}
                  <div className="noti-avatar">
                    {noti.origen_avatar ? (
                      <img src={noti.origen_avatar} alt={noti.origen_nombre} />
                    ) : (
                      noti.origen_nombre?.charAt(0).toUpperCase()
                    )}
                  </div>

                  {/* Contenido */}
                  <div className="noti-content">
                    <div className="noti-text">
                      <span className="noti-icon">{ICONOS[noti.tipo] || '🔔'}</span>
                      <span className="noti-user">{noti.origen_nombre}</span>{' '}
                      <span>{MENSAJES[noti.tipo] || noti.mensaje}</span>
                    </div>

                    <span className="noti-tiempo">{tiempoRelativo(noti.creado_at)}</span>

                    {/* Solicitudes */}
                    {noti.tipo === 'solicitud' &&
                      noti.estado !== 'aceptado' &&
                      noti.estado !== 'rechazado' && (
                        <div className="noti-acciones">
                          <button
                            className="btn-aceptar"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleAceptar(noti)
                            }}
                            disabled={procesando.includes(noti.id)}
                          >
                            {procesando.includes(noti.id) ? '...' : '✅ Aceptar'}
                          </button>

                          <button
                            className="btn-rechazar"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleRechazar(noti)
                            }}
                            disabled={procesando.includes(noti.id)}
                          >
                            {procesando.includes(noti.id) ? '...' : '❌ Rechazar'}
                          </button>
                        </div>
                      )}

                    {noti.tipo === 'solicitud' && noti.estado === 'aceptado' && (
                      <span className="noti-aceptada-label">✅ Solicitud aceptada</span>
                    )}
                  </div>

                  {!noti.leida && <div className="noti-punto" />}
                </div>
              )
            })
          )}
        </div>
      </main>
    </div>
  )
}
