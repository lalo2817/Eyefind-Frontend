import { useState, useEffect, useCallback } from 'react'
import { io } from 'socket.io-client'

const SOCKET_URL = import.meta.env.VITE_API_URL

// Mismo singleton que useRealtimeFeed. Si ya tienes uno corriendo en la
// misma pestaña (Home abierto en otra pestaña, etc.) socket.io-client
// reutiliza la conexión por origen, así que no te preocupes por duplicados.
let socket = null

function getSocket() {
  if (!socket) {
    socket = io(SOCKET_URL)

    const usuario = JSON.parse(localStorage.getItem('usuario') || '{}')
    if (usuario.id) {
      socket.emit('unirse', usuario.id)
    }
  }
  return socket
}

export default function useRealtimeVideos() {
  const [videos, setVideos] = useState([])

  useEffect(() => {
    const s = getSocket()

    // Solo nos importan las publicaciones nuevas que sean de tipo video
    const onPublicacionNueva = (post) => {
      if (post.tipo !== 'video') return
      setVideos(prev => {
        if (prev.some(v => v.id === post.id)) return prev
        return [post, ...prev]
      })
    }

    const onPublicacionActualizada = (data) => {
      setVideos(prev =>
        prev.map(v => (v.id === data.id ? { ...v, ...data } : v))
      )
    }

    const onPublicacionEliminada = ({ id }) => {
      setVideos(prev => prev.filter(v => v.id !== id))
    }

    s.on('publicacion_nueva', onPublicacionNueva)
    s.on('publicacion_actualizada', onPublicacionActualizada)
    s.on('publicacion_eliminada', onPublicacionEliminada)

    return () => {
      s.off('publicacion_nueva', onPublicacionNueva)
      s.off('publicacion_actualizada', onPublicacionActualizada)
      s.off('publicacion_eliminada', onPublicacionEliminada)
    }
  }, [])

  return { videos, setVideos }
}
