import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTheme } from '../../context/ThemeContext'

import useRealtimeFeed from '../../hooks/useRealtimeFeed'
import useRealtimeChats from '../../hooks/useRealtimeChats'
import useRealtimeNotificaciones from '../../hooks/useRealtimeNotificaciones'
import useRealtimeAmigos from '../../hooks/useRealtimeAmigos'

import { reaccionar, eliminarPublicacion } from '../../services/api'

import mascota from '../../assets/mascota.jpeg'
import iconInicio from '../../assets/emoticonos/inicio.png'
import iconBuscar from '../../assets/emoticonos/buscar.png'
import iconAmigos from '../../assets/emoticonos/amigos.png'
import iconGrupo from '../../assets/emoticonos/grupo.png'
import iconMensaje from '../../assets/emoticonos/mensaje.png'
import iconVideos from '../../assets/emoticonos/videos.png'
import iconNotificacion from '../../assets/emoticonos/notificacion.png'
import iconConfig from '../../assets/emoticonos/connfi.png'
import iconPerfil from '../../assets/emoticonos/perfil.png'
import iconPublicar from '../../assets/emoticonos/publicar.png'

import ModalComentarios from './ModalComentarios'
import ModalReacciones from './ModalReacciones'
import NuevaPublicacion from './NuevaPublicacion'
import PostCard from './PostCard'

import './Home.css'

function Badge({ count }) {
  if (!count || count === 0) return null
  return <span className="badge">{count > 3 ? '+3' : count}</span>
}

export default function Home() {
  const navigate = useNavigate()
  const { darkMode, toggleTheme } = useTheme()

  const usuario = JSON.parse(localStorage.getItem('usuario') || '{}')

  const { feed: posts, setFeed: setPosts } = useRealtimeFeed()
  const { chats } = useRealtimeChats()
  const { notificaciones } = useRealtimeNotificaciones()
  const { solicitudes } = useRealtimeAmigos()

  const [sidebarAbierto, setSidebarAbierto] = useState(false)
  const [navActivo, setNavActivo] = useState('INICIO')

  const [modalComentarios, setModalComentarios] = useState(null)
  const [modalReacciones, setModalReacciones] = useState(null)

  const notifCount = notificaciones.filter(n => !n.leida).length
  const solicitudesCount = solicitudes.length
  const mensajesCount = chats.filter(c => !c.leido).length

  useEffect(() => {
    window.openComentarios = (post) => setModalComentarios(post)
    window.openReacciones = (postId) => setModalReacciones(postId)

    return () => {
      delete window.openComentarios
      delete window.openReacciones
    }
  }, [])

 
  const handleReaccion = async (postId, reaccion) => {
    try {
      const postActualizado = await reaccionar(postId, reaccion.nombre)

      setPosts(prev =>
        prev.map(p => (p.id === postId ? { ...p, ...postActualizado } : p))
      )
    } catch (err) {
      console.log('Error reaccion:', err)
    }
  }

  const handleEliminarPublicacion = async (postId) => {
    try {
      await eliminarPublicacion(postId)
      setPosts(prev => prev.filter(p => p.id !== postId))
    } catch (err) {
      console.log('Error eliminando publicación:', err)
    }
  }

  const navItems = [
    { label: 'INICIO', icon: iconInicio, accion: () => navigate('/home'), badge: 0 },
    { label: 'BUSCAR', icon: iconBuscar, accion: () => navigate('/buscar'), badge: 0 },
    { label: 'AMIGOS', icon: iconAmigos, accion: () => navigate('/amigos'), badge: solicitudesCount },
    { label: 'GRUPOS', icon: iconGrupo, accion: () => navigate('/grupos'), badge: 0 },
    { label: 'MENSAJES', icon: iconMensaje, accion: () => navigate('/mensajes'), badge: mensajesCount },
    { label: 'VIDEOS', icon: iconVideos, accion: () => navigate('/videos'), badge: 0 },
    { label: 'NOTIFICACIONES', icon: iconNotificacion, accion: () => navigate('/notificaciones'), badge: notifCount },
    { label: 'CONFIGURACIÓN', icon: iconConfig, accion: () => navigate('/configuracion'), badge: 0 }
  ]

  return (
    <div className="home-wrapper" data-theme={darkMode ? 'dark' : 'light'}>
      {/* BOTÓN MENU MOBILE */}
      <button
        className={`menu-toggle ${sidebarAbierto ? 'open' : ''}`}
        onClick={() => setSidebarAbierto(prev => !prev)}
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

      {/* HEADER MOBILE */}
      <header className="mobile-header">
        <div className="mobile-logo" onClick={() => navigate('/home')}>
          <img src={mascota} alt="logo" />
          <span>eyefind</span>
        </div>

        <div className="mobile-actions">
          <button className="mob-btn" onClick={() => navigate('/buscar')}>
            <img src={iconBuscar} alt="Buscar" />
          </button>

          <button className="mob-btn" onClick={() => navigate('/amigos')}>
            <img src={iconAmigos} alt="Amigos" />
            <Badge count={solicitudesCount} />
          </button>

          <button className="mob-btn" onClick={() => navigate('/mensajes')}>
            <img src={iconMensaje} alt="Mensajes" />
            <Badge count={mensajesCount} />
          </button>

          <button className="mob-btn" onClick={() => navigate('/notificaciones')}>
            <img src={iconNotificacion} alt="Notificaciones" />
            <Badge count={notifCount} />
          </button>
        </div>
      </header>

      {/* OVERLAY MOBILE */}
      {sidebarAbierto && (
        <div className="sidebar-overlay" onClick={() => setSidebarAbierto(false)} />
      )}

      {/* FAB PUBLICAR MOBILE */}
      <button
        className="fab-publicar"
        onClick={() => {
          const el = document.querySelector('.nueva-pub')
          if (el) el.scrollIntoView({ behavior: 'smooth' })
        }}
      >
        <img src={iconPublicar} alt="Publicar" />
      </button>

      {/* GRID PRINCIPAL */}
      <div className="app-container">

        {/* SIDEBAR */}
        <aside className={`sidebar ${sidebarAbierto ? 'active' : ''}`}>
          <div className="logo-container" onClick={() => navigate('/home')}>
            <div className="sidebar-avatar">
              {usuario.avatar ? (
                <img src={usuario.avatar} alt="yo" />
              ) : (
                <span className="avatar-fallback">
                  {usuario.nombre?.charAt(0).toUpperCase()}
                </span>
              )}
            </div>

            <div>
              <h2 className="brand-title">EYEFIND</h2>
              <p className="sidebar-user">{usuario.nombre || 'Usuario'}</p>
            </div>
          </div>

          <nav className="nav-menu">
            {navItems.map(item => (
              <button
                key={item.label}
                className={`nav-item ${navActivo === item.label ? 'active' : ''}`}
                onClick={() => {
                  setNavActivo(item.label)
                  setSidebarAbierto(false)
                  item.accion()
                }}
              >
                <div className="nav-icon-wrapper" style={{ position: 'relative' }}>
                  <img src={item.icon} alt={item.label} />
                  <Badge count={item.badge} />
                </div>
                <span>{item.label}</span>
              </button>
            ))}

            <button className="nav-item dark-toggle" onClick={toggleTheme}>
              <span>{darkMode ? '☀️' : '🌙'}</span>
              <span>{darkMode ? 'MODO CLARO' : 'MODO OSCURO'}</span>
            </button>
          </nav>

          <div className="sidebar-footer">
            Eyefind — construyendo tu propia red social 🚀
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="main-content">
          <div className="top-bar">
            <h3 className="welcome-text">
              <span className="user-highlight">
                HEY, {usuario.nombre?.split(' ')[0]?.toUpperCase()} 👋
              </span>
            </h3>

            <div className="search-box" onClick={() => navigate('/buscar')}>
              <img src={iconBuscar} alt="Buscar" />
              <input type="text" placeholder="¿Qué deseas buscar?" readOnly />
            </div>

            <div className="profile-card" onClick={() => navigate('/perfil')}>
              <div className="avatar">
                {usuario.avatar ? (
                  <img src={usuario.avatar} alt="perfil" />
                ) : (
                  <img src={iconPerfil} alt="Foto" />
                )}
              </div>
              <span>MI PERFIL</span>
            </div>
          </div>

          {/* NUEVA PUBLICACIÓN */}
          <NuevaPublicacion />

          {/* FEED */}
          <section className="feed">
            {posts.length === 0 ? (
              <div className="feed-estado">
                <div className="feed-spinner"></div>
                <p>No hay publicaciones aún</p>
                <span className="feed-sub">¡Sé el primero en publicar algo!</span>
              </div>
            ) : (
              posts.map(post => (
                <PostCard
                  key={post.id}
                  post={post}
                  usuario={usuario}
                  onReaccion={handleReaccion}
                  onEliminar={handleEliminarPublicacion}
                />
              ))
            )}
          </section>
        </main>

        {/* SIDEBAR MENSAJES */}
        <aside className="messages-sidebar">
          <div className="msg-sidebar-header">
            <h3 className="sidebar-title">MENSAJES</h3>
          </div>

          <div className="chat-list">
            {chats.length === 0 ? (
              <div className="msg-empty-sidebar">
                <p>💬 No hay chats aún</p>
              </div>
            ) : (
              chats.slice(0, 6).map(chat => (
                <div
                  key={chat.id}
                  className="chat-item"
                  onClick={() => navigate('/mensajes')}
                >
                  <div className="mini-avatar">
                    {chat.avatar ? (
                      <img src={chat.avatar} alt={chat.nombre} />
                    ) : (
                      <span className="chat-fallback">
                        {chat.nombre?.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div className="chat-info">
                    <div className="chat-header-row">
                      <span className="chat-name">{chat.nombre}</span>
                      <span className="chat-time">
                        {new Date(chat.creado_at).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>

                    <p className="chat-preview">
                      {chat.ultimo_mensaje || 'Sin mensajes'}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

          {chats.length > 0 && (
            <button className="msg-ver-todos" onClick={() => navigate('/mensajes')}>
              Ver todos
            </button>
          )}
        </aside>
      </div>

      {/* MODALES */}
      {modalComentarios && (
        <ModalComentarios
          post={modalComentarios}
          onClose={() => setModalComentarios(null)}
        />
      )}

      {modalReacciones && (
        <ModalReacciones
          postId={modalReacciones}
          onClose={() => setModalReacciones(null)}
        />
      )}
    </div>
  )
}