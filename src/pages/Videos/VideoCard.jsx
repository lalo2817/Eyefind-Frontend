import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { reportarPublicacion } from '../../services/api'
import iconComentario from '../../assets/reacciones/comentario.png'

import reacLike from '../../assets/reacciones/like.jpeg'
import reacCorazon from '../../assets/reacciones/corazon.jpeg'
import reacEstilo from '../../assets/reacciones/estilo.jpeg'
import reacRisa from '../../assets/reacciones/risa.jpeg'
import reacAsombro from '../../assets/reacciones/asombro.jpeg'
import reacShock from '../../assets/reacciones/shock.jpeg'
import reacFrio from '../../assets/reacciones/frio.jpeg'
import reacTriste from '../../assets/reacciones/triste.jpeg'

const REACCIONES = [
  { nombre: 'like', emoji: '👍', img: reacLike },
  { nombre: 'corazon', emoji: '❤️', img: reacCorazon },
  { nombre: 'estilo', emoji: '✨', img: reacEstilo },
  { nombre: 'risa', emoji: '😂', img: reacRisa },
  { nombre: 'asombro', emoji: '😮', img: reacAsombro },
  { nombre: 'shock', emoji: '💀', img: reacShock },
  { nombre: 'frio', emoji: '🥶', img: reacFrio },
  { nombre: 'triste', emoji: '😢', img: reacTriste }
]

function formatTiempo(segundos) {
  if (!segundos || isNaN(segundos)) return '0:00'
  const m = Math.floor(segundos / 60)
  const s = Math.floor(segundos % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

export default function VideoCard({ video, usuario, onReaccion, onEliminar, activo }) {
  const navigate = useNavigate()
  const videoRef = useRef(null)
  const barraRef = useRef(null)

  const [showReacciones, setShowReacciones] = useState(false)
  const [showOpciones, setShowOpciones] = useState(false)
  const [reaccionando, setReaccionando] = useState(false)
  const [yaReportado, setYaReportado] = useState(false)

  // Estado del reproductor personalizado
  const [reproduciendo, setReproduciendo] = useState(false)
  const [tiempoActual, setTiempoActual] = useState(0)
  const [duracion, setDuracion] = useState(0)
  const [mostrarControles, setMostrarControles] = useState(true)

  const esDueño = usuario && video.usuario_id === usuario.id
  const reaccionActual = video.reaccion?.nombre ? video.reaccion : null

  const handleReportar = async () => {
    setShowOpciones(false)
    if (!window.confirm('¿Reportar este video por contenido inapropiado?')) return
    try {
      await reportarPublicacion(video.id, 'Contenido inapropiado')
      setYaReportado(true)
      alert('Gracias. Los moderadores ya están revisando este video.')
    } catch (err) {
      console.log('Error reportando:', err)
    }
  }

  // 🔥 Si este video deja de estar "activo" (el usuario navegó a otro con
  // las flechas o hizo scroll), lo pausamos solo — como TikTok/Reels
  useEffect(() => {
    if (activo === false && videoRef.current) {
      videoRef.current.pause()
    }
  }, [activo])

  const togglePlay = () => {
    const v = videoRef.current
    if (!v) return
    if (v.paused) {
      v.play()
      setReproduciendo(true)
    } else {
      v.pause()
      setReproduciendo(false)
    }
  }

  const saltar = (segundos) => {
    const v = videoRef.current
    if (!v) return
    v.currentTime = Math.min(Math.max(v.currentTime + segundos, 0), v.duration || 0)
  }

  const handleTimeUpdate = () => {
    if (videoRef.current) setTiempoActual(videoRef.current.currentTime)
  }

  const handleLoadedMetadata = () => {
    if (videoRef.current) setDuracion(videoRef.current.duration)
  }

  const buscarEnBarra = (e) => {
    const v = videoRef.current
    const barra = barraRef.current
    if (!v || !barra || !duracion) return
    const rect = barra.getBoundingClientRect()
    const porcentaje = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1)
    v.currentTime = porcentaje * duracion
  }

  const seleccionarReaccion = (r) => {
    onReaccion(video.id, r)
    setShowReacciones(false)
    setReaccionando(true)
    setTimeout(() => setReaccionando(false), 500)
  }

  const handleEliminar = () => {
    setShowOpciones(false)
    if (window.confirm('¿Seguro que quieres eliminar este video?')) {
      onEliminar?.(video.id)
    }
  }

  const irAlPerfil = () => {
    if (video.usuario_id) navigate(`/perfil/${video.usuario_id}`)
  }

  const porcentajeProgreso = duracion ? (tiempoActual / duracion) * 100 : 0

  return (
    <section
      style={estilos.card}
      onMouseEnter={() => setMostrarControles(true)}
      onClick={() => setMostrarControles(prev => !prev)}
    >
      <video
        ref={videoRef}
        src={video.video_url}
        style={estilos.video}
        loop
        playsInline
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onPlay={() => setReproduciendo(true)}
        onPause={() => setReproduciendo(false)}
      />

      {/* Botón grande de play cuando está pausado (estilo YouTube/TikTok) */}
      {!reproduciendo && (
        <button
          type="button"
          style={estilos.btnPlayCentro}
          onClick={(e) => { e.stopPropagation(); togglePlay() }}
        >
          ▶
        </button>
      )}

      {esDueño && (
        <div style={estilos.opcionesWrap} onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            style={estilos.btnOpciones}
            onClick={() => setShowOpciones(prev => !prev)}
          >
            ⋯
          </button>

          {showOpciones && (
            <div style={estilos.menuOpciones}>
              <button type="button" style={estilos.btnEliminarMenu} onClick={handleEliminar}>
                🗑️ Eliminar video
              </button>
            </div>
          )}
        </div>
      )}

      {!esDueño && (
        <div style={estilos.opcionesWrap} onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            style={estilos.btnOpciones}
            onClick={() => setShowOpciones(prev => !prev)}
          >
            ⋯
          </button>

          {showOpciones && (
            <div style={estilos.menuOpciones}>
              <button
                type="button"
                style={{ ...estilos.btnEliminarMenu, color: yaReportado ? '#888' : '#ff6b6b' }}
                onClick={handleReportar}
                disabled={yaReportado}
              >
                🚩 {yaReportado ? 'Ya reportado' : 'Reportar video'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* INFO DEL AUTOR */}
      <div style={estilos.overlayInfo}>
        <div style={estilos.userRow} onClick={(e) => { e.stopPropagation(); irAlPerfil() }} title="Ver perfil">
          <div style={estilos.avatar}>
            {video.avatar ? (
              <img src={video.avatar} alt={video.nombre} style={estilos.avatarImg} />
            ) : (
              (video.nombre?.charAt(0) || 'U').toUpperCase()
            )}
          </div>
          <span style={estilos.nombre}>{video.nombre}</span>
        </div>
        {video.contenido && <p style={estilos.texto}>{video.contenido}</p>}
      </div>

      {/* ACCIONES: REACCIONAR / VER REACCIONES / COMENTAR */}
      <div style={estilos.acciones} onClick={(e) => e.stopPropagation()}>
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className={reaccionando ? 'vid-reaccion-pop' : ''}
            style={estilos.btnAccion}
            onClick={() => setShowReacciones(prev => !prev)}
          >
            <span style={estilos.emojiGrande}>{reaccionActual?.emoji || '👍'}</span>
          </button>

          {showReacciones && (
            <div className="vid-reaccion-picker" style={estilos.boxReacciones}>
              {REACCIONES.map((r, i) => (
                <button
                  key={r.nombre}
                  type="button"
                  className="vid-reaccion-btn"
                  style={{ ...estilos.iconoReaccion, animationDelay: `${i * 0.035}s` }}
                  onClick={() => seleccionarReaccion(r)}
                >
                  <img src={r.img} alt={r.nombre} style={estilos.iconoImg} />
                  <span className="vid-reaccion-tooltip">{r.nombre}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          style={estilos.btnAccion}
          onClick={() => window.openReacciones && window.openReacciones(video)}
        >
          <span style={estilos.contador}>👁️ {video.reacciones_count ?? 0}</span>
        </button>

        <button
          type="button"
          style={estilos.btnAccion}
          onClick={() => window.openComentarios && window.openComentarios(video)}
        >
          <img src={iconComentario} alt="Comentarios" style={estilos.iconoBtn} />
          <span style={estilos.contador}>{video.comentarios_count ?? 0}</span>
        </button>
      </div>

      {/* CONTROLES PERSONALIZADOS ESTILO PRO */}
      <div
        style={{
          ...estilos.controlesWrap,
          opacity: mostrarControles ? 1 : 0,
          pointerEvents: mostrarControles ? 'auto' : 'none'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Barra de progreso */}
        <div ref={barraRef} style={estilos.barraFondo} onClick={buscarEnBarra}>
          <div style={{ ...estilos.barraProgreso, width: `${porcentajeProgreso}%` }} />
          <div style={{ ...estilos.barraThumb, left: `${porcentajeProgreso}%` }} />
        </div>

        <div style={estilos.controlesFila}>
          <div style={estilos.controlesIzq}>
            <button type="button" style={estilos.btnControl} onClick={() => saltar(-5)} title="Retroceder 5s">
              ⏪ 5
            </button>
            <button type="button" style={estilos.btnControl} onClick={togglePlay}>
              {reproduciendo ? '⏸' : '▶'}
            </button>
            <button type="button" style={estilos.btnControl} onClick={() => saltar(5)} title="Adelantar 5s">
              5 ⏩
            </button>
          </div>

          <span style={estilos.tiempoTexto}>
            {formatTiempo(tiempoActual)} / {formatTiempo(duracion)}
          </span>
        </div>
      </div>
    </section>
  )
}

const estilos = {
  card: {
    position: 'relative',
    width: '100%',
    maxWidth: 480,
    margin: '0 auto 24px',
    borderRadius: 16,
    overflow: 'hidden',
    background: '#000',
    maxHeight: '85vh',
    aspectRatio: '9 / 16',
    cursor: 'pointer'
  },
  video: {
    width: '100%',
    height: '100%',
    maxHeight: '85vh',
    objectFit: 'contain',
    display: 'block',
    background: '#000'
  },
  btnPlayCentro: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 64,
    height: 64,
    borderRadius: '50%',
    background: 'rgba(0,0,0,0.55)',
    border: '2px solid rgba(255,255,255,0.8)',
    color: '#fff',
    fontSize: 24,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    zIndex: 4,
    backdropFilter: 'blur(2px)'
  },
  opcionesWrap: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 5
  },
  btnOpciones: {
    background: 'rgba(0,0,0,0.5)',
    border: 'none',
    color: '#fff',
    fontSize: 20,
    lineHeight: 1,
    borderRadius: '50%',
    width: 32,
    height: 32,
    cursor: 'pointer'
  },
  menuOpciones: {
    position: 'absolute',
    top: '110%',
    right: 0,
    background: '#1c1c1e',
    borderRadius: 10,
    overflow: 'hidden',
    boxShadow: '0 4px 14px rgba(0,0,0,0.4)',
    minWidth: 160
  },
  btnEliminarMenu: {
    display: 'block',
    width: '100%',
    background: 'transparent',
    border: 'none',
    color: '#ff6b6b',
    padding: '10px 14px',
    textAlign: 'left',
    cursor: 'pointer',
    fontSize: 14
  },
  overlayInfo: {
    position: 'absolute',
    left: 12,
    bottom: 130,
    right: 80,
    color: '#fff',
    textShadow: '0 1px 4px rgba(0,0,0,0.7)',
    zIndex: 3
  },
  userRow: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, cursor: 'pointer', width: 'fit-content' },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: '50%',
    background: '#444',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    overflow: 'hidden',
    flexShrink: 0
  },
  avatarImg: { width: '100%', height: '100%', objectFit: 'cover' },
  nombre: { fontWeight: 600 },
  texto: { margin: 0, fontSize: 14, pointerEvents: 'none' },
  acciones: {
    position: 'absolute',
    right: 8,
    bottom: 56,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 18,
    zIndex: 3
  },
  btnAccion: {
    background: 'transparent',
    border: 'none',
    color: '#fff',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
    cursor: 'pointer'
  },
  emojiGrande: { fontSize: 26 },
  iconoBtn: { width: 26, height: 26, filter: 'invert(1)' },
  contador: { fontSize: 12, fontWeight: 600 },
  boxReacciones: {
    position: 'absolute',
    bottom: '110%',
    right: 0,
    display: 'flex',
    gap: 6,
    background: 'rgba(28,28,30,0.92)',
    backdropFilter: 'blur(10px)',
    padding: '8px 10px',
    borderRadius: 24,
    border: '1px solid rgba(255,255,255,0.08)',
    boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
    zIndex: 6
  },
  iconoReaccion: { border: 'none', background: 'transparent', padding: 2, cursor: 'pointer', position: 'relative' },
  iconoImg: { width: 28, height: 28, borderRadius: '50%' },

  // Controles personalizados
  controlesWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: '10px 12px 12px',
    background: 'linear-gradient(to top, rgba(0,0,0,0.85), transparent)',
    transition: 'opacity 0.25s ease',
    zIndex: 4
  },
  barraFondo: {
    position: 'relative',
    width: '100%',
    height: 5,
    borderRadius: 3,
    background: 'rgba(255,255,255,0.25)',
    cursor: 'pointer',
    marginBottom: 8
  },
  barraProgreso: {
    position: 'absolute',
    left: 0,
    top: 0,
    height: '100%',
    borderRadius: 3,
    background: 'linear-gradient(90deg, #00d2ff, #7000ff)'
  },
  barraThumb: {
    position: 'absolute',
    top: '50%',
    width: 12,
    height: 12,
    borderRadius: '50%',
    background: '#fff',
    boxShadow: '0 0 6px rgba(0,0,0,0.5)',
    transform: 'translate(-50%, -50%)'
  },
  controlesFila: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  controlesIzq: {
    display: 'flex',
    alignItems: 'center',
    gap: 10
  },
  btnControl: {
    background: 'rgba(255,255,255,0.12)',
    border: 'none',
    color: '#fff',
    borderRadius: 8,
    padding: '6px 10px',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer'
  },
  tiempoTexto: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 600,
    textShadow: '0 1px 3px rgba(0,0,0,0.6)'
  }
}
