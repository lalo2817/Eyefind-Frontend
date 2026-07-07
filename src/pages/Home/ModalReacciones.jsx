import { useEffect, useState } from 'react'
import { getReacciones } from '../../services/api'
import './Home.css'

import likeIcon from '../../assets/reacciones/like.jpeg'
import corazonIcon from '../../assets/reacciones/corazon.jpeg'
import estiloIcon from '../../assets/reacciones/estilo.jpeg'
import risaIcon from '../../assets/reacciones/risa.jpeg'
import asombroIcon from '../../assets/reacciones/asombro.jpeg'
import shockIcon from '../../assets/reacciones/shock.jpeg'
import frioIcon from '../../assets/reacciones/frio.jpeg'
import tristeIcon from '../../assets/reacciones/triste.jpeg'

const ICONOS_REACCIONES = {
  like: likeIcon,
  corazon: corazonIcon,
  estilo: estiloIcon,
  risa: risaIcon,
  asombro: asombroIcon,
  shock: shockIcon,
  frio: frioIcon,
  triste: tristeIcon,
}

export default function ModalReacciones({ postId, onClose }) {
  const [lista, setLista] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    cargarReacciones()
  }, [])

  const cargarReacciones = async () => {
    try {
      const data = await getReacciones(postId)
      setLista(Array.isArray(data) ? data : [])
    } catch (err) {
      console.log("Error cargando reacciones:", err)
      setLista([])
    }
    setLoading(false)
  }

  const grupos = lista.reduce((acc, r) => {
    acc[r.tipo] = acc[r.tipo] ? [...acc[r.tipo], r] : [r]
    return acc
  }, {})

  const avatarFallback = (nombre) => {
    if (!nombre) return "?"
    return nombre.charAt(0).toUpperCase()
  }

  return (
    <div className="modal-overlay">
      <div className="modal-card reacciones-modal">

        {/* HEADER */}
        <div className="modal-header">
          <h3>Reacciones</h3>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        {/* LOADING */}
        {loading && (
          <p className="no-reacciones">Cargando reacciones...</p>
        )}

        {/* SIN REACCIONES */}
        {!loading && Object.keys(grupos).length === 0 && (
          <p className="no-reacciones">Nadie ha reaccionado aún</p>
        )}

        {/* LISTA DE REACCIONES */}
        {!loading && Object.keys(grupos).length > 0 && (
          Object.keys(grupos).map(tipo => (
            <div key={tipo} className="reaccion-grupo">

              {/* TÍTULO DEL GRUPO */}
              <h4>
                <img
                  src={ICONOS_REACCIONES[tipo]}
                  alt={tipo}
                  className="reaccion-icono-titulo"
                />
                {tipo} — {grupos[tipo].length}
              </h4>

              {/* LISTA DE USUARIOS */}
              {grupos[tipo].map(r => (
                <div key={r.id} className="reaccion-item">

                  {/* FOTO REAL DEL USUARIO (con la reacción como badge) */}
                  <div className="reaccion-avatar-wrap">
                    {r.avatar ? (
                      <img src={r.avatar} className="reaccion-avatar" alt={r.nombre} />
                    ) : (
                      <div className="reaccion-avatar reaccion-avatar-fallback">
                        {avatarFallback(r.nombre)}
                      </div>
                    )}
                    <img
                      src={ICONOS_REACCIONES[r.tipo]}
                      className="reaccion-badge"
                      alt={r.tipo}
                    />
                  </div>

                  {/* NOMBRE DEL USUARIO */}
                  <span className="reaccion-nombre">{r.nombre}</span>
                </div>
              ))}
            </div>
          ))
        )}

      </div>
    </div>
  )
}