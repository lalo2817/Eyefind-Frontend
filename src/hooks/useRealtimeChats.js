import { useEffect, useState } from 'react'
import io from 'socket.io-client'
import { getChats } from '../services/api'

const socket = io(import.meta.env.VITE_API_URL)

export default function useRealtimeChats() {
  const [chats, setChats] = useState([])

  useEffect(() => {
    const usuario_id = localStorage.getItem('usuario_id')
    socket.emit('unirse', usuario_id)

    getChats().then(data => setChats(data))

    socket.on('nuevo_mensaje', (msg) => {
      setChats(prev => {
        const sinRepetidos = prev.filter(c => c.id !== msg.emisor_id && c.id !== msg.receptor_id)

        const nuevoChat = {
          id: msg.emisor_id === usuario_id ? msg.receptor_id : msg.emisor_id,
          nombre: msg.nombre_emisor,
          avatar: msg.avatar_emisor,
          ultimo_mensaje: msg.contenido,
          creado_at: msg.creado_at,
          leido: false
        }

        return [nuevoChat, ...sinRepetidos]
      })
    })

    return () => socket.off('nuevo_mensaje')
  }, [])

  return { chats, setChats }
}
