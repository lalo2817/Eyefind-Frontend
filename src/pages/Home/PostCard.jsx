import { useState } from 'react'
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
  { nombre: 'like', emoji: '👍', img: reacLike, label: 'Me gusta' },
  { nombre: 'corazon', emoji: '❤️', img: reacCorazon, label: 'Me encanta' },
  { nombre: 'estilo', emoji: '✨', img: reacEstilo, label: 'Con estilo' },
  { nombre: 'risa', emoji: '😂', img: reacRisa, label: 'Me da risa' },
  { nombre: 'asombro', emoji: '😮', img: reacAsombro, label: 'Me asombra' },
  { nombre: 'shock', emoji: '💀', img: reacShock, label: 'En shock' },
  { nombre: 'frio', emoji: '🥶', img: reacFrio, label: 'Frío' },
  { nombre: 'triste', emoji: '😢', img: reacTriste, label: 'Triste' }
]

export default function PostCard({ post, usuario, onReaccion, onEliminar }) {
  const navigate = useNavigate()
  const [showReacciones, setShowReacciones] = useState(false)
  const [showOpciones, setShowOpciones] = useState(false)
  const [yaReportado, setYaReportado] = useState(false)

  const esDueño = usuario && post.usuario_id === usuario.id

  const handleReportar = async () => {
    setShowOpciones(false)
    if (!window.confirm('¿Reportar esta publicación por contenido inapropiado?')) return

    try {
      await reportarPublicacion(post.id, 'Contenido inapropiado')
      setYaReportado(true)
      alert('Gracias. Los moderadores ya están revisando esta publicación.')
    } catch (err) {
      console.log('Error reportando:', err)
    }
  }

  const irAlPerfil = () => {
    if (post.usuario_id) navigate(`/perfil/${post.usuario_id}`)
  }

  const reaccionActual = post.reaccion && post.reaccion.nombre
    ? post.reaccion
    : null

  const toggleReacciones = () => {
    setShowReacciones(prev => !prev)
  }

  const seleccionarReaccion = (reaccion) => {
    onReaccion(post.id, reaccion)
    setShowReacciones(false)
  }

  const handleEliminar = () => {
    setShowOpciones(false)
    if (window.confirm('¿Seguro que quieres eliminar esta publicación?')) {
      onEliminar?.(post.id)
    }
  }

  return (
    <div className="post-card">

      <div className="post-header">
        <div className="user-avatar" onClick={irAlPerfil} style={{ cursor: 'pointer' }} title="Ver perfil">
          {post.avatar ? (
            <img src={post.avatar} alt={post.nombre} />
          ) : (
            (post.nombre?.charAt(0) || 'U').toUpperCase()
          )}
        </div>

        <div className="post-meta" onClick={irAlPerfil} style={{ cursor: 'pointer' }} title="Ver perfil">
          <h4>{post.nombre}</h4>
          <span>{new Date(post.creado_at).toLocaleString()}</span>
        </div>

        {esDueño && (
          <div style={{ marginLeft: 'auto', position: 'relative' }}>
            <button
              type="button"
              onClick={() => setShowOpciones(prev => !prev)}
              style={{
                background: 'transparent',
                border: 'none',
                fontSize: 20,
                lineHeight: 1,
                cursor: 'pointer',
                padding: '4px 8px',
                color: 'inherit'
              }}
              aria-label="Opciones de la publicación"
            >
              ⋯
            </button>

            {showOpciones && (
              <div
                style={{
                  position: 'absolute',
                  right: 0,
                  top: '110%',
                  background: '#1c1c1e',
                  color: '#fff',
                  borderRadius: 10,
                  overflow: 'hidden',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.3)',
                  zIndex: 20,
                  minWidth: 160
                }}
              >
                <button
                  type="button"
                  onClick={handleEliminar}
                  style={{
                    display: 'block',
                    width: '100%',
                    background: 'transparent',
                    border: 'none',
                    color: '#ff6b6b',
                    padding: '10px 14px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    fontSize: 14
                  }}
                >
                  🗑️ Eliminar publicación
                </button>
              </div>
            )}
          </div>
        )}

        {!esDueño && (
          <div style={{ marginLeft: 'auto', position: 'relative' }}>
            <button
              type="button"
              onClick={() => setShowOpciones(prev => !prev)}
              style={{
                background: 'transparent',
                border: 'none',
                fontSize: 20,
                lineHeight: 1,
                cursor: 'pointer',
                padding: '4px 8px',
                color: 'inherit'
              }}
              aria-label="Opciones de la publicación"
            >
              ⋯
            </button>

            {showOpciones && (
              <div
                style={{
                  position: 'absolute',
                  right: 0,
                  top: '110%',
                  background: '#1c1c1e',
                  color: '#fff',
                  borderRadius: 10,
                  overflow: 'hidden',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.3)',
                  zIndex: 20,
                  minWidth: 180
                }}
              >
                <button
                  type="button"
                  onClick={handleReportar}
                  disabled={yaReportado}
                  style={{
                    display: 'block',
                    width: '100%',
                    background: 'transparent',
                    border: 'none',
                    color: yaReportado ? '#888' : '#ff6b6b',
                    padding: '10px 14px',
                    textAlign: 'left',
                    cursor: yaReportado ? 'default' : 'pointer',
                    fontSize: 14
                  }}
                >
                  🚩 {yaReportado ? 'Ya reportado' : 'Reportar publicación'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {post.contenido && <p className="post-text">{post.contenido}</p>}

      {post.imagen_url && (
        <img
          src={post.imagen_url}
          alt="publicación"
          className="post-imagen"
          style={{
            width: '100%',
            maxHeight: '70vh',
            height: 'auto',
            objectFit: 'contain',
            display: 'block',
            borderRadius: 12,
            background: '#000'
          }}
        />
      )}

      {post.video_url && (
        <video
          src={post.video_url}
          className="post-video"
          controls
          style={{
            width: '100%',
            maxHeight: '70vh',
            height: 'auto',
            objectFit: 'contain',
            display: 'block',
            borderRadius: 12,
            background: '#000'
          }}
        />
      )}

      <div className="post-stats">
        <span
          onClick={() => window.openReacciones && window.openReacciones(post.id)}
          style={{ cursor: 'pointer' }}
        >
          👁️ {post.reacciones_count ?? 0} reacciones
        </span>
        <span>{post.comentarios_count ?? 0} comentarios</span>
      </div>

      <div className="post-actions">

        <div className="like-container">
          <button
            className={`action-btn btn-like ${reaccionActual ? 'reaccionado' : ''}`}
            type="button"
            onClick={toggleReacciones}
          >
            <span className="like-icon">
              {reaccionActual?.emoji || '👍'}
            </span>
            <span className="like-text">
              {reaccionActual?.nombre?.toUpperCase() || 'ME GUSTA'}
            </span>
          </button>

          {showReacciones && (
            <div className="box-reacciones">
              {REACCIONES.map(r => (
                <button
                  key={r.nombre}
                  type="button"
                  className="icono-reaccion"
                  data-reaction={r.label}
                  onClick={() => seleccionarReaccion(r)}
                >
                  <img src={r.img} alt={r.nombre} />
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          className="action-btn"
          type="button"
          onClick={() => window.openComentarios(post)}
        >
          <img src={iconComentario} alt="Comentarios" className="btn-icon-img" />
          <span>COMENTAR</span>
        </button>

      </div>
    </div>
  )
}
