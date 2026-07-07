import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { reaccionar, eliminarVideo } from '../../services/api'
import useRealtimeVideos from '../../hooks/useRealtimeVideos'
import VideoCard from './VideoCard'
import ModalPublicar from './ModalPublicar'
import ModalComentarios from '../Home/ModalComentarios'
import ModalReacciones from '../Home/ModalReacciones'
import mascota from '../../assets/mascota.jpeg'
import iconInicio from '../../assets/emoticonos/inicio.png'
import iconPublicar from '../../assets/emoticonos/publicar.png'
import './Videos.css'

const BASE_URL = `${import.meta.env.VITE_API_URL}/api`
const getToken = () => localStorage.getItem('token')

export default function Videos() {
  const navigate = useNavigate()
  const usuario = JSON.parse(localStorage.getItem('usuario') || '{}')

  // ⭐ Realtime videos
  const { videos, setVideos } = useRealtimeVideos()

  const [cargando, setCargando] = useState(true)
  const [pagina, setPagina] = useState(1)
  const [mostrarModal, setMostrarModal] = useState(false)
  const [toast, setToast] = useState(null)
  const [theme, setTheme] = useState('dark')

  // 🔥 Índice del video actualmente visible, para las flechas arriba/abajo
  const [indiceActivo, setIndiceActivo] = useState(0)

  // Modales reutilizados de Home (mismo patrón: window.openX)
  const [modalComentarios, setModalComentarios] = useState(null)
  const [modalReacciones, setModalReacciones] = useState(null)

  useEffect(() => {
    window.openComentarios = (video) => setModalComentarios(video)
    window.openReacciones = (video) => setModalReacciones(video)

    return () => {
      delete window.openComentarios
      delete window.openReacciones
    }
  }, [])

  const observerRef = useRef(null)
  const loaderRef = useRef(null)
  const feedRef = useRef(null)
  const cardRefs = useRef([])

  const mostrarToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const cargarVideos = useCallback(
    async (pagReset = false) => {
      try {
        const pag = pagReset ? 1 : pagina
        const res = await fetch(`${BASE_URL}/videos/feed?pagina=${pag}`, {
          headers: { authorization: getToken() }
        })

        const data = await res.json()

        if (Array.isArray(data)) {
          if (pagReset) {
            setVideos(data)
            setPagina(2)
          } else {
            setVideos(prev => [
              ...prev,
              ...data.filter(v => !prev.find(p => p.id === v.id))
            ])
            setPagina(pag + 1)
          }
        }
      } catch {}

      setCargando(false)
    },
    [pagina, setVideos]
  )

  useEffect(() => {
    cargarVideos(true)
    const interval = setInterval(() => cargarVideos(true), 60000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && !cargando) cargarVideos()
      },
      { threshold: 0.1 }
    )

    if (loaderRef.current) observerRef.current.observe(loaderRef.current)
    return () => observerRef.current?.disconnect()
  }, [cargando, cargarVideos])

  // 🔥 Detectar cuál video está más visible en pantalla mientras se hace
  // scroll, para saber qué flecha mostrar activa y cuál video pausar
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting && entry.intersectionRatio > 0.6) {
            const idx = Number(entry.target.dataset.index)
            setIndiceActivo(idx)
          }
        })
      },
      { threshold: [0.6] }
    )

    cardRefs.current.forEach(el => el && observer.observe(el))
    return () => observer.disconnect()
  }, [videos.length])

  const irAVideo = (indice) => {
    const el = cardRefs.current[indice]
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const onPublicado = () => {
    // 🔥 No lo agregamos manualmente aquí: el backend emite
    // 'publicacion_nueva' por socket a todos (incluido quien publicó).
    // useRealtimeVideos ya lo inserta con protección contra duplicados.
    // Si lo agregábamos también aquí, terminaba dos veces con el mismo
    // id -> React truena con "two children with the same key".
    mostrarToast('✅ Video publicado en tu perfil')
  }

  // 🔥 Reaccionar a un video: usa el mismo endpoint /reacciones que los posts
  const handleReaccion = async (videoId, reaccion) => {
    try {
      const videoActualizado = await reaccionar(videoId, reaccion.nombre)
      setVideos(prev =>
        prev.map(v => (v.id === videoId ? { ...v, ...videoActualizado } : v))
      )
    } catch (err) {
      console.log('Error reaccion video:', err)
    }
  }

  // 🔥 Eliminar video: quita del estado local; el resto lo pierde solo
  // por el evento 'publicacion_eliminada' del hook
  const handleEliminarVideo = async (videoId) => {
    try {
      await eliminarVideo(videoId)
      setVideos(prev => prev.filter(v => v.id !== videoId))
    } catch (err) {
      console.log('Error eliminando video:', err)
    }
  }

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'))
  }

  return (
    <div className="vid-wrapper" data-theme={theme}>
      {mostrarModal && (
        <ModalPublicar
          onCerrar={() => setMostrarModal(false)}
          onPublicado={onPublicado}
        />
      )}

      {toast && <div className="vid-toast">{toast}</div>}

      <header className="vid-navbar">
        <div className="vid-logo-container">
          <img src={mascota} alt="Logo" className="vid-logo-img" />
          <span className="vid-logo-text">EYEFIND</span>
        </div>

        <div className="vid-nav-buttons">
          <button className="vid-nav-btn" onClick={() => navigate('/home')}>
            <img src={iconInicio} alt="Inicio" />
          </button>

          <button className="vid-nav-btn vid-nav-pub" onClick={() => setMostrarModal(true)}>
            <img src={iconPublicar} alt="Publicar" />
          </button>

          <button className="vid-nav-btn" onClick={toggleTheme}>
            {theme === 'dark' ? '🌙' : '☀️'}
          </button>
        </div>
      </header>

      <main className="vid-feed" ref={feedRef}>
        {cargando && videos.length === 0 ? (
          <div className="vid-loading">
            <div className="vid-spinner" />
            <p>Cargando videos...</p>
          </div>
        ) : videos.length === 0 ? (
          <div className="vid-empty">
            <h2 className="vid-title">Sin videos aún</h2>
            <p className="vid-desc">¡Sé el primero en publicar un video!</p>

            <button className="vid-btn-pub" onClick={() => setMostrarModal(true)}>
              📹 Publicar video
            </button>

            <button className="vid-btn-home" onClick={() => navigate('/home')}>
              Volver al inicio
            </button>
          </div>
        ) : (
          <>
            {videos.map((video, i) => (
              <div key={video.id} ref={el => (cardRefs.current[i] = el)} data-index={i}>
                <VideoCard
                  video={video}
                  usuario={usuario}
                  onReaccion={handleReaccion}
                  onEliminar={handleEliminarVideo}
                  activo={i === indiceActivo}
                />
              </div>
            ))}

            <div ref={loaderRef} className="vid-loader">
              {cargando && <div className="vid-spinner" />}
            </div>
          </>
        )}
      </main>

      {/* 🔥 FLECHAS ARRIBA/ABAJO para navegar entre videos (estilo Reels) */}
      {videos.length > 1 && (
        <div style={estilosFlechas.wrap}>
          <button
            type="button"
            style={{
              ...estilosFlechas.btn,
              opacity: indiceActivo === 0 ? 0.35 : 1,
              cursor: indiceActivo === 0 ? 'default' : 'pointer'
            }}
            onClick={() => indiceActivo > 0 && irAVideo(indiceActivo - 1)}
            disabled={indiceActivo === 0}
          >
            ▲
          </button>
          <button
            type="button"
            style={{
              ...estilosFlechas.btn,
              opacity: indiceActivo === videos.length - 1 ? 0.35 : 1,
              cursor: indiceActivo === videos.length - 1 ? 'default' : 'pointer'
            }}
            onClick={() => indiceActivo < videos.length - 1 && irAVideo(indiceActivo + 1)}
            disabled={indiceActivo === videos.length - 1}
          >
            ▼
          </button>
        </div>
      )}

      {modalComentarios && (
        <ModalComentarios
          post={modalComentarios}
          onClose={() => setModalComentarios(null)}
        />
      )}

      {modalReacciones && (
        <ModalReacciones
          postId={modalReacciones.id}
          onClose={() => setModalReacciones(null)}
        />
      )}
    </div>
  )
}

const estilosFlechas = {
  wrap: {
    position: 'fixed',
    right: 20,
    top: '50%',
    transform: 'translateY(-50%)',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    zIndex: 50
  },
  btn: {
    width: 42,
    height: 42,
    borderRadius: '50%',
    background: 'rgba(0,0,0,0.55)',
    border: '1px solid rgba(255,255,255,0.25)',
    color: '#fff',
    fontSize: 16,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backdropFilter: 'blur(4px)',
    transition: 'opacity 0.2s ease'
  }
}