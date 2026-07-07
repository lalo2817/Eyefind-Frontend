import { useEffect, useState } from 'react'
import io from 'socket.io-client'
import { getReacciones } from '../services/api'

const socket = io(import.meta.env.VITE_API_URL)

export default function useRealtimeReacciones(publicacion_id) {
  const [reacciones, setReacciones] = useState([])

  useEffect(() => {
    getReacciones(publicacion_id).then(data => setReacciones(data))

    socket.on('reaccion_actualizada', (data) => {
      if (data.publicacion_id !== publicacion_id) return

      setReacciones(prev => {
        const filtradas = prev.filter(r => r.usuario_id !== data.usuario_id)

        if (!data.tipo) return filtradas

        return [...filtradas, { usuario_id: data.usuario_id, tipo: data.tipo }]
      })
    })

    return () => socket.off('reaccion_actualizada')
  }, [publicacion_id])

  return { reacciones, setReacciones }
}
