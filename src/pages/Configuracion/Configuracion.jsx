import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTheme } from '../../context/ThemeContext'
import { getPerfilPropio, getContadorReportes } from '../../services/api'
import mascota from '../../assets/mascota.jpeg'
import iconAmigos from '../../assets/emoticonos/amigos.png'
import iconPerfil from '../../assets/emoticonos/perfil.png'
import iconGrupo from '../../assets/emoticonos/grupo.png'
import iconInicio from '../../assets/emoticonos/inicio.png'
import iconVideos from '../../assets/emoticonos/videos.png'
import iconBuscar from '../../assets/emoticonos/buscar.png'
import iconMensaje from '../../assets/emoticonos/mensaje.png'
import iconNotificacion from '../../assets/emoticonos/notificacion.png'
import iconCerrarSesion from '../../assets/emoticonos/cerrar_sesion.png'
import iconTema from '../../assets/emoticonos/connfi.png'
import './Configuracion.css'

export default function Configuracion() {
  const navigate = useNavigate()
  const { darkMode, toggleTheme } = useTheme()
  const [esAdmin, setEsAdmin] = useState(false)
  const [contadorReportes, setContadorReportes] = useState(0)

  // 🛡️ Solo se ve la opción de Moderación si de verdad eres admin
  // (chequeo fresco contra la BD, no confío en localStorage)
  useEffect(() => {
    getPerfilPropio()
      .then(data => {
        const admin = (data.rol || '').toLowerCase() === 'admin'
        setEsAdmin(admin)
        if (admin) {
          getContadorReportes()
            .then(r => setContadorReportes(r.total || 0))
            .catch(() => {})
        }
      })
      .catch(() => {})
  }, [])

  const handleCerrarSesion = () => {
    localStorage.removeItem('token')
    navigate('/login')
  }

  const opciones = [
    { label: 'AMIGOS', icon: iconAmigos, accion: () => navigate('/amigos') },
    { label: 'VER TU PERFIL', icon: iconPerfil, accion: () => navigate('/perfil') },
    { label: 'GRUPOS', icon: iconGrupo, accion: () => navigate('/grupos') },
    { label: 'INICIO', icon: iconInicio, accion: () => navigate('/home') },
    { label: 'VER VIDEOS', icon: iconVideos, accion: () => navigate('/videos') },
    { label: darkMode ? 'MODO CLARO' : 'MODO OSCURO', icon: iconTema, accion: toggleTheme, esTema: true },
    { label: 'BUSCAR', icon: iconBuscar, accion: () => navigate('/buscar') },
    { label: 'MENSAJES', icon: iconMensaje, accion: () => navigate('/mensajes') },
    { label: 'NOTIFICACIONES', icon: iconNotificacion, accion: () => navigate('/notificaciones') },
    { label: 'PANEL DE CONTROL', icon: iconPerfil, accion: () => navigate('/panel-control') },
    // 🛡️ Solo aparece para admins, con el numerito de reportes pendientes
    ...(esAdmin ? [{
      label: 'MODERACIÓN',
      esEmoji: true,
      emoji: '🛡️',
      accion: () => navigate('/moderacion'),
      badge: contadorReportes
    }] : []),
    { label: 'CERRAR SESIÓN', icon: iconCerrarSesion, accion: handleCerrarSesion, esLogout: true },
  ]

  return (
    <div className="confi-wrapper">
      <div className="menu-container">

        <header className="menu-header">
          <div className="logo-wrapper">
            <img src={mascota} alt="Eyefind" className="profile-logo" />
          </div>
          <div className="header-text">
            <h1>WELCOME, EYEFIND</h1>
            <h2>MENÚ</h2>
          </div>
        </header>

        <main className="grid-menu">
          {opciones.map((op, i) => (
            <button
              key={i}
              className={`btn-menu ${op.esLogout ? 'btn-logout' : ''} ${op.esTema ? 'btn-tema' : ''}`}
              onClick={op.accion}
            >
              <div className="icon-bg" style={{ position: 'relative' }}>
                {op.esEmoji
                  ? <span style={{ fontSize: 26, lineHeight: 1 }}>{op.emoji}</span>
                  : <img src={op.icon} alt={op.label} />
                }
                {op.badge > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: -4,
                    right: -4,
                    background: '#ff3b30',
                    color: '#fff',
                    fontSize: 11,
                    fontWeight: 700,
                    minWidth: 18,
                    height: 18,
                    borderRadius: 9,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0 4px'
                  }}>
                    {op.badge > 9 ? '9+' : op.badge}
                  </span>
                )}
              </div>
              <span className="btn-text">{op.label}</span>
              {op.esTema && (
                <div className={`tema-toggle ${darkMode ? 'dark' : 'light'}`}>
                  <div className="tema-ball" />
                </div>
              )}
            </button>
          ))}
        </main>

      </div>
    </div>
  )
}
