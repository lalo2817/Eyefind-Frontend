import { useEffect, useState } from 'react'
import io from 'socket.io-client'
import { getSolicitudes, getAmigos } from '../services/api'

const socket = io(import.meta.env.VITE_API_URL)

export default function useRealtimeAmigos() {
  const [solicitudes, setSolicitudes] = useState([])
  const [amigos, setAmigos] = useState([])

  useEffect(() => {
    const usuario_id = localStorage.getItem('usuario_id')
    socket.emit('unirse', usuario_id)

    getSolicitudes().then(data => setSolicitudes(data))
    getAmigos().then(data => setAmigos(data))

    /* 🔥 Nueva solicitud */
    socket.on('notificacion', (noti) => {
      if (noti.tipo === 'solicitud') {
        getSolicitudes().then(data => setSolicitudes(data))
      }
    })

    /* 🔥 Solicitud aceptada */
    socket.on('notificacion', (noti) => {
      if (noti.tipo === 'aceptado') {
        getAmigos().then(data => setAmigos(data))
      }
    })

    return () => {
      socket.off('notificacion')
    }
  }, [])

  return { solicitudes, amigos, setSolicitudes, setAmigos }
}
