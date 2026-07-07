import { useEffect, useState } from 'react'
import {
  getChats,
  getGrupos,
  compartirPorMensaje,
  compartirEnGrupo
} from '../../services/api'

import './Home.css'

export default function ModalCompartir({ post, onClose }) {
  const [chats, setChats] = useState([])
  const [grupos, setGrupos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    cargarOpciones()
  }, [])

  const cargarOpciones = async () => {
    try {
      const c = await getChats()
      const g = await getGrupos()

      setChats(Array.isArray(c) ? c : [])

      // 🔒 Solo mostrar grupos a los que el usuario pertenece.
      // getGrupos() trae TODOS los grupos que existen (para poder unirte
      // desde la pantalla de Grupos), pero para compartir aquí solo tiene
      // sentido mostrar los tuyos, porque el backend rechaza con 403 si
      // intentas compartir en un grupo del que no eres miembro.
      const gruposDelUsuario = Array.isArray(g)
        ? g.filter(grupo => parseInt(grupo.es_miembro) === 1)
        : []
      setGrupos(gruposDelUsuario)
    } catch (err) {
      console.log("Error cargando chats/grupos:", err)
      setChats([])
      setGrupos([])
    }

    setLoading(false)
  }

  const enviarMensaje = async (id) => {
    try {
      await compartirPorMensaje(post.id, id)
      onClose()
    } catch (err) {
      console.log("Error compartiendo por mensaje:", err)
      setError('No se pudo compartir, intenta de nuevo')
    }
  }

  const enviarGrupo = async (id) => {
    try {
      await compartirEnGrupo(post.id, id)
      onClose()
    } catch (err) {
      console.log("Error compartiendo en grupo:", err)
      setError('No se pudo compartir en el grupo')
    }
  }

  const avatarFallback = (nombre) => {
    if (!nombre) return "?"
    return nombre.charAt(0).toUpperCase()
  }

  return (
    <div className="modal-overlay">
      <div className="modal-card compartir-modal">

        {/* HEADER */}
        <div className="modal-header">
          <h3>Compartir publicación</h3>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        {/* LOADING */}
        {loading && (
          <p className="no-chats">Cargando opciones...</p>
        )}

        {error && (
          <p className="no-chats" style={{ color: '#ff6b6b' }}>{error}</p>
        )}

        {/* CHATS */}
        {!loading && (
          <>
            <h4>Enviar por mensaje</h4>

            <div className="lista-chats">
              {chats.length === 0 ? (
                <p className="no-chats">No tienes chats aún</p>
              ) : (
                chats.map(c => (
                  <div
                    key={c.id}
                    className="chat-item"
                    onClick={() => enviarMensaje(c.id)}
                  >
                    {c.avatar ? (
                      <img src={c.avatar} className="chat-avatar" alt="avatar" />
                    ) : (
                      <div className="chat-avatar chat-fallback">
                        {avatarFallback(c.nombre)}
                      </div>
                    )}

                    <span>{c.nombre}</span>
                  </div>
                ))
              )}
            </div>

            {/* GRUPOS */}
            <h4>Compartir en grupo</h4>

            <div className="lista-grupos">
              {grupos.length === 0 ? (
                <p className="no-grupos">No perteneces a ningún grupo</p>
              ) : (
                grupos.map(g => (
                  <div
                    key={g.id}
                    className="grupo-item"
                    onClick={() => enviarGrupo(g.id)}
                  >
                    {g.imagen_url ? (
                      <img src={g.imagen_url} className="grupo-avatar" alt="grupo" />
                    ) : (
                      <div className="grupo-avatar chat-fallback">
                        {avatarFallback(g.nombre)}
                      </div>
                    )}

                    <span>{g.nombre}</span>
                  </div>
                ))
              )}
            </div>
          </>
        )}

      </div>
    </div>
  )
}