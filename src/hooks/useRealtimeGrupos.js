import { useState, useEffect, useCallback } from 'react'
import { io } from 'socket.io-client'
import { getGrupos } from '../services/api'

const SOCKET_URL = import.meta.env.VITE_API_URL

// Mismo singleton que los demás hooks useRealtime*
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

export default function useRealtimeGrupos() {
  const [grupos, setGrupos] = useState([])
  const [cargando, setCargando] = useState(true)

  const cargarGrupos = useCallback(async () => {
    try {
      const data = await getGrupos()
      const lista = Array.isArray(data) ? data : []

      // 🛡️ Defensa extra: si por lo que sea llegan dos grupos con el
      // mismo id (duplicado real en la tabla, o un JOIN raro en el
      // backend), esto evita que React truene con "two children with
      // the same key" y se quede la pantalla en blanco.
      const sinDuplicados = Array.from(
        new Map(lista.map(g => [String(g.id), g])).values()
      )

      setGrupos(sinDuplicados)
    } catch (err) {
      console.log('Error cargando grupos:', err)
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    cargarGrupos()
  }, [cargarGrupos])

  useEffect(() => {
    const s = getSocket()

    const onGrupoCreado = (grupo) => {
      setGrupos(prev => {
        if (prev.some(g => g.id === grupo.id)) return prev
        return [grupo, ...prev]
      })
    }

    const onGrupoActualizado = (data) => {
      setGrupos(prev =>
        prev.map(g => (g.id === Number(data.id) ? { ...g, ...data } : g))
      )
    }

    // 🔥 Cuando el admin borra un grupo, el backend avisa a todos por
    // socket. Sin esto, el grupo sigue apareciendo en la lista aunque ya
    // no exista en la base de datos (y da error si intentas unirte/salir
    // de algo que ya no existe).
    const onGrupoEliminado = (data) => {
      setGrupos(prev => prev.filter(g => g.id !== Number(data.grupo_id)))
    }

    // 🔥 Este evento es SOLO para mí (unirse/salir de un grupo): actualiza
    // si "Unido"/"Unirse" debe mostrarse, sin necesidad de recargar
    const onMiMembresia = (data) => {
      setGrupos(prev =>
        prev.map(g => (g.id === Number(data.grupo_id) ? { ...g, es_miembro: data.es_miembro } : g))
      )
    }

    s.on('grupo_creado', onGrupoCreado)
    s.on('grupo_actualizado', onGrupoActualizado)
    s.on('grupo_eliminado', onGrupoEliminado)
    s.on('mi_membresia_grupo', onMiMembresia)

    return () => {
      s.off('grupo_creado', onGrupoCreado)
      s.off('grupo_actualizado', onGrupoActualizado)
      s.off('grupo_eliminado', onGrupoEliminado)
      s.off('mi_membresia_grupo', onMiMembresia)
    }
  }, [])

  return { grupos, setGrupos, cargando }
}