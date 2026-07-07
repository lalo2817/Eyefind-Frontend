import { useState, useEffect, useCallback } from 'react'
import { io } from 'socket.io-client'
import { getNotificaciones } from '../services/api'

const SOCKET_URL = import.meta.env.VITE_API_URL

// Mismo singleton que los otros hooks useRealtime*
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

export default function useRealtimeNotificaciones() {
  const [notificaciones, setNotificaciones] = useState([])
  const [cargando, setCargando] = useState(true)

  const cargarNotificaciones = useCallback(async () => {
    try {
      const data = await getNotificaciones()
      setNotificaciones(Array.isArray(data) ? data : [])
    } catch (err) {
      console.log('Error cargando notificaciones:', err)
    } finally {
      setCargando(false)
    }
  }, [])

  // Carga inicial
  useEffect(() => {
    cargarNotificaciones()
  }, [cargarNotificaciones])

  // 🔥 Tiempo real
  useEffect(() => {
    const s = getSocket()

    const onNotificacion = (noti) => {
      setNotificaciones(prev => {
        // Evita duplicados si por algún motivo llega dos veces el mismo id
        if (noti.id && prev.some(n => n.id === noti.id)) return prev
        return [noti, ...prev]
      })
    }

    s.on('notificacion', onNotificacion)

    return () => {
      s.off('notificacion', onNotificacion)
    }
  }, [])

  return { notificaciones, setNotificaciones, cargando, recargarNotificaciones: cargarNotificaciones }
}
