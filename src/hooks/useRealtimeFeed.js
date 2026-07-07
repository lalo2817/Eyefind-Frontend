import { useState, useEffect, useCallback } from 'react'
import { io } from 'socket.io-client'
import { getFeed } from '../services/api'

// Cambia esto si tu backend corre en otra URL/puerto en producción
const SOCKET_URL = import.meta.env.VITE_API_URL

// 🔌 Singleton: si tus otros hooks (useRealtimeChats, useRealtimeAmigos,
// useRealtimeNotificaciones) también hacen su propio io(), cada uno abre
// una conexión aparte. Funciona, pero lo ideal a futuro es mover esto a
// un solo archivo (services/socket.js) y que todos los hooks lo importen.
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

export default function useRealtimeFeed() {
  const [feed, setFeed] = useState([])

  const cargarFeed = useCallback(async () => {
    try {
      const data = await getFeed(1)
      setFeed(Array.isArray(data) ? data : [])
    } catch (err) {
      console.log('Error cargando feed:', err)
    }
  }, [])

  // Carga inicial
  useEffect(() => {
    cargarFeed()
  }, [cargarFeed])

  // 🔥 Tiempo real
  useEffect(() => {
    const s = getSocket()

    // Publicación nueva (foto, video o texto) de cualquier usuario
    const onPublicacionNueva = (post) => {
      setFeed(prev => {
        if (prev.some(p => p.id === post.id)) return prev
        return [post, ...prev]
      })
    }

    // Contadores actualizados (reacciones, comentarios, compartidos)
    // Solo trae los contadores, nunca pisa el resto del post
    const onPublicacionActualizada = (data) => {
      setFeed(prev =>
        prev.map(p => (p.id === data.id ? { ...p, ...data } : p))
      )
    }

    // Por si en algún momento emites esto al borrar un post
    const onPublicacionEliminada = ({ id }) => {
      setFeed(prev => prev.filter(p => p.id !== id))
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

  return { feed, setFeed, recargarFeed: cargarFeed }
}