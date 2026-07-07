import { useEffect, useState } from 'react'
import io from 'socket.io-client'
import { getComentarios } from '../services/api'

const socket = io(import.meta.env.VITE_API_URL)

export default function useRealtimeComentarios(publicacion_id) {
  const [comentarios, setComentarios] = useState([])

  useEffect(() => {
    getComentarios(publicacion_id).then(data => setComentarios(data))

    socket.on('comentario_nuevo', (data) => {
      if (data.publicacion_id === publicacion_id) {
        setComentarios(prev => [...prev, data])
      }
    })

    socket.on('comentario_eliminado', (data) => {
      setComentarios(prev => prev.filter(c => c.id !== data.id))
    })

    return () => {
      socket.off('comentario_nuevo')
      socket.off('comentario_eliminado')
    }
  }, [publicacion_id])

  return { comentarios, setComentarios }
}
