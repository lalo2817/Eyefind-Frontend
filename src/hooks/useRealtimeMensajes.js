import { useEffect, useState, useRef } from 'react'
import io from 'socket.io-client'
import { getConversacion, enviarMensaje } from '../services/api'

const socket = io(import.meta.env.VITE_API_URL)

export default function useRealtimeMensajes(receptor_id) {
  const [mensajes, setMensajes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [escribiendo, setEscribiendo] = useState(false)

  const usuario_id = localStorage.getItem('usuario_id')
  const chatRef = useRef(null)

  // Auto-scroll
  const scrollAbajo = () => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight
    }
  }

  // Cargar mensajes iniciales
  const cargarMensajes = async () => {
    try {
      const data = await getConversacion(receptor_id)
      if (Array.isArray(data)) {
        setMensajes(data)
        setTimeout(scrollAbajo, 50)
      }
    } catch (err) {
      console.log('Error cargando mensajes:', err)
    }
    setCargando(false)
  }

  useEffect(() => {
    if (!receptor_id) return
    cargarMensajes()

    // Unirse a sala personal
    socket.emit('unirse', usuario_id)

    // Escuchar mensajes nuevos
    socket.on('nuevo_mensaje', (msg) => {
      if (msg.emisor_id === receptor_id || msg.receptor_id === receptor_id) {
        setMensajes(prev => [...prev, msg])
        scrollAbajo()
      }
    })

    // Escuchar "escribiendo"
    socket.on('escribiendo', (data) => {
      if (data.emisor_id === receptor_id) {
        setEscribiendo(true)
        setTimeout(() => setEscribiendo(false), 1500)
      }
    })

    return () => {
      socket.off('nuevo_mensaje')
      socket.off('escribiendo')
    }
  }, [receptor_id])

  // Enviar mensaje
  const enviar = async (contenido, imagen_url = null, publicacion_id = null) => {
    try {
      const msg = await enviarMensaje(receptor_id, contenido, imagen_url, publicacion_id)

      // Emitir realtime
      socket.emit('mensaje_privado', msg)

      setMensajes(prev => [...prev, msg])
      scrollAbajo()
    } catch (err) {
      console.log('Error enviando mensaje:', err)
    }
  }

  // Emitir "escribiendo"
  const emitirEscribiendo = () => {
    socket.emit('escribiendo', { emisor_id: usuario_id, receptor_id })
  }

  return {
    mensajes,
    cargando,
    escribiendo,
    enviar,
    emitirEscribiendo,
    chatRef
  }
}
