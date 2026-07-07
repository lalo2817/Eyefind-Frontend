import { useEffect, useState } from 'react'
import { getComentarios, comentar } from '../../services/api'
import './Home.css'

export default function ModalComentarios({ post, onClose }) {
  const [comentarios, setComentarios] = useState([])
  const [texto, setTexto] = useState('')
  const [cargando, setCargando] = useState(true)

  const usuario = JSON.parse(localStorage.getItem('usuario') || '{}')

  useEffect(() => {
    cargarComentarios()
  }, [])

  const cargarComentarios = async () => {
    try {
      const data = await getComentarios(post.id)
      setComentarios(Array.isArray(data) ? data : [])
    } catch (err) {
      console.log("Error cargando comentarios:", err)
      setComentarios([])
    } finally {
      setCargando(false)
    }
  }

  const enviarComentario = async () => {
    if (!texto.trim()) return

    try {
      const nuevo = await comentar(post.id, texto)

      if (nuevo && nuevo.id) {
        setComentarios(prev => [...prev, nuevo])
      }

      setTexto('')
    } catch (err) {
      console.log("Error enviando comentario:", err)
    }
  }

  const avatarFallback = (nombre) => {
    if (!nombre) return "?"
    return nombre.charAt(0).toUpperCase()
  }

  return (
    <div className="modal-overlay">
      <div className="modal-card comentarios-modal">

        {/* HEADER */}
        <div className="modal-header">
          <h3>Comentarios</h3>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        {/* PUBLICACIÓN */}
        <div className="modal-post">
          {post.contenido && <p>{post.contenido}</p>}

          {post.imagen_url && (
            <img
              src={post.imagen_url}
              alt="publicacion"
              className="modal-post-img"
            />
          )}

          {post.video_url && (
            <video
              src={post.video_url}
              className="modal-post-img"
              controls
            />
          )}
        </div>

        {/* LISTA DE COMENTARIOS */}
        <div className="comentarios-lista">
          {cargando ? (
            <p className="no-comentarios">Cargando...</p>
          ) : comentarios.length === 0 ? (
            <p className="no-comentarios">No hay comentarios aún</p>
          ) : (
            comentarios.map(c => (
              <div key={c.id} className="comentario-item">

                {/* AVATAR */}
                {c.avatar ? (
                  <img src={c.avatar} className="comentario-avatar" alt="avatar" />
                ) : (
                  <div className="comentario-avatar comentario-fallback">
                    {avatarFallback(c.nombre)}
                  </div>
                )}

                {/* INFO */}
                <div className="comentario-info">
                  <span className="comentario-nombre">{c.nombre}</span>
                  <p className="comentario-texto">{c.contenido}</p>
                  <span className="comentario-fecha">
                    {new Date(c.creado_at).toLocaleString()}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* INPUT PARA COMENTAR */}
        <div className="comentario-input-box">

          {/* AVATAR DEL USUARIO */}
          {usuario.avatar ? (
            <img src={usuario.avatar} className="comentario-avatar" alt="yo" />
          ) : (
            <div className="comentario-avatar comentario-fallback">
              {avatarFallback(usuario.nombre)}
            </div>
          )}

          <input
            type="text"
            placeholder="Escribe un comentario..."
            value={texto}
            onChange={e => setTexto(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && enviarComentario()}
            className="comentario-input"
          />

          <button className="btn-enviar" onClick={enviarComentario}>
            Enviar
          </button>
        </div>

      </div>
    </div>
  )
}
