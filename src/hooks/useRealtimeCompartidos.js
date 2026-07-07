import { useEffect, useState } from 'react'
import io from 'socket.io-client'
import { getCompartidos } from '../services/api'

const socket = io(import.meta.env.VITE_API_URL)

export default function useRealtimeCompartidos(publicacion_id) {
  const [compartidos, setCompartidos] = useState([])

  useEffect(() => {
    getCompartidos(publicacion_id).then(data => setCompartidos(data))

    socket.on('compartido_mensaje', (data) => {
      if (data.publicacion_id === publicacion_id) {
        setCompartidos(prev => [data, ...prev])
      }
    })

    socket.on('compartido_grupo', (data) => {
      if (data.publicacion_id === publicacion_id) {
        setCompartidos(prev => [data, ...prev])
      }
    })

    return () => {
      socket.off('compartido_mensaje')
      socket.off('compartido_grupo')
    }
  }, [publicacion_id])

  return { compartidos, setCompartidos }
}
