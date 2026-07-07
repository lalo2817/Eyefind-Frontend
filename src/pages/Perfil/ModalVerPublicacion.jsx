import { useState } from 'react'
import { reaccionar } from '../../services/api'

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

export default function ModalVerPublicacion({ post, onClose, onActualizar }) {
  const [pub, setPub] = useState(post)
  const [showReacciones, setShowReacciones] = useState(false)

  const reaccionActual = pub.reaccion?.nombre ? pub.reaccion : null

  const handleReaccion = async (tipo) => {
    try {
      const actualizado = await reaccionar(pub.id, tipo)
      setPub(prev => ({ ...prev, ...actualizado }))
      onActualizar?.(actualizado)
    } catch (err) {
      console.log('Error reaccionando:', err)
    }
    setShowReacciones(false)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card modal-ver-pub" onClick={(e) => e.stopPropagation()}>

        <button className="modal-cerrar-x" onClick={onClose} aria-label="Cerrar">
          ✕
        </button>

        {/* CABECERA: autor */}
        <div className="ver-pub-header">
          <div className="ver-pub-avatar">
            {pub.avatar
              ? <img src={pub.avatar} alt={pub.nombre} />
              : (pub.nombre?.charAt(0) || 'U').toUpperCase()
            }
          </div>
          <div>
            <div className="ver-pub-nombre">{pub.nombre}</div>
            <div className="ver-pub-fecha">
              {pub.creado_at ? new Date(pub.creado_at).toLocaleString() : ''}
            </div>
          </div>
        </div>

        {/* CONTENIDO MULTIMEDIA */}
        {pub.imagen_url && (
          <img src={pub.imagen_url} alt="Publicación" className="ver-pub-media" />
        )}
        {pub.video_url && (
          <video src={pub.video_url} controls className="ver-pub-media" />
        )}

        {/* DESCRIPCIÓN */}
        {pub.contenido && (
          <p className="ver-pub-descripcion">{pub.contenido}</p>
        )}

        {/* REACCIONES + COMENTARIOS */}
        <div className="ver-pub-acciones">
          <div style={{ position: 'relative' }}>
            <button
              className="ver-pub-btn"
              onClick={() => setShowReacciones(prev => !prev)}
            >
              {reaccionActual?.emoji || '👍'} Reaccionar
            </button>

            {showReacciones && (
              <div className="ver-pub-picker">
                {REACCIONES.map(r => (
                  <button
                    key={r.nombre}
                    className="ver-pub-picker-btn"
                    onClick={() => handleReaccion(r.nombre)}
                    title={r.nombre}
                  >
                    <img src={r.img} alt={r.nombre} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            className="ver-pub-btn"
            onClick={() => window.openReacciones && window.openReacciones(pub.id)}
          >
            👁️ {pub.reacciones_count ?? 0} reacciones
          </button>

          <button
            className="ver-pub-btn"
            onClick={() => window.openComentarios && window.openComentarios(pub)}
          >
            💬 {pub.comentarios_count ?? 0} comentarios
          </button>
        </div>

      </div>
    </div>
  )
}