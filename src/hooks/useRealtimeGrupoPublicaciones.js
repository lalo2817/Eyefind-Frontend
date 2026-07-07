import { useState, useEffect, useCallback } from 'react'
import { io } from 'socket.io-client'
import { getPublicacionesGrupo } from '../services/api'

const SOCKET_URL = import.meta.env.VITE_API_URL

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

export default function useRealtimeGrupoPublicaciones(grupoId) {
  const [publicaciones, setPublicaciones] = useState([])
  const [cargando, setCargando] = useState(true)

  const cargar = useCallback(async () => {
    if (!grupoId) return
    try {
      const data = await getPublicacionesGrupo(grupoId)
      setPublicaciones(Array.isArray(data) ? data : [])
    } catch (err) {
      console.log('Error cargando publicaciones del grupo:', err)
    } finally {
      setCargando(false)
    }
  }, [grupoId])

  useEffect(() => {
    cargar()
  }, [cargar])

  // 🔥 Tiempo real, con su propia sala de grupo
  useEffect(() => {
    if (!grupoId) return
    const s = getSocket()
    s.emit('unirse_grupo', grupoId)

    const onNueva = (post) => {
      if (Number(post.grupo_id) !== Number(grupoId)) return
      setPublicaciones(prev => {
        if (prev.some(p => p.id === post.id)) return prev
        return [post, ...prev]
      })
    }

    const onEliminada = ({ grupo_id, publicacion_id }) => {
      if (Number(grupo_id) !== Number(grupoId)) return
      setPublicaciones(prev => prev.filter(p => p.id !== Number(publicacion_id)))
    }

    // 🔥 Contadores actualizados (reacciones, comentarios, compartidos).
    // Este evento se manda global (no por sala de grupo), así que aquí
    // solo actualizamos si el post existe en nuestra lista actual.
    const onActualizada = (data) => {
      setPublicaciones(prev =>
        prev.map(p => (p.id === data.id ? { ...p, ...data } : p))
      )
    }

    s.on('grupo_publicacion', onNueva)
    s.on('grupo_publicacion_eliminada', onEliminada)
    s.on('publicacion_actualizada', onActualizada)

    return () => {
      s.off('grupo_publicacion', onNueva)
      s.off('grupo_publicacion_eliminada', onEliminada)
      s.off('publicacion_actualizada', onActualizada)
    }
  }, [grupoId])

  return { publicaciones, setPublicaciones, cargando }
}
