import { useState, useRef, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAmigos, getChats, getConversacion, enviarMensaje, marcarLeido, subirMensaje } from '../../services/api'
import io from 'socket.io-client'
import iconInicio from '../../assets/emoticonos/inicio.png'
import iconBuscar from '../../assets/emoticonos/buscar.png'
import iconEnviar from '../../assets/emoticonos/enviar.png'
import iconGaleria from '../../assets/emoticonos/galeria.png'
import mascota from '../../assets/mascota.jpeg'
import './Mensajes.css'

const SOCKET_URL = import.meta.env.VITE_API_URL

function Toast({ nombre, texto, avatar, onClick }) {
  return (
    <div className="msg-toast" onClick={onClick}>
      <div className="msg-toast-avatar">
        {avatar ? <img src={avatar} alt={nombre} /> : nombre?.charAt(0).toUpperCase()}
      </div>
      <div className="msg-toast-texto">
        <strong>{nombre}</strong>
        <span>{texto}</span>
      </div>
    </div>
  )
}

export default function Mensajes() {
  const navigate = useNavigate()
  const usuario = JSON.parse(localStorage.getItem('usuario') || '{}')

  // "chats" = lo que se ve en el sidebar, ya ordenado por mensaje más reciente
  const [chats, setChats] = useState([])
  const [chatActivo, setChatActivo] = useState(null)
  const [mensajes, setMensajes] = useState([])
  const [texto, setTexto] = useState('')
  const [cargandoAmigos, setCargandoAmigos] = useState(true)
  const [cargandoMsgs, setCargandoMsgs] = useState(false)
  const [escribiendo, setEscribiendo] = useState(false)
  const [toasts, setToasts] = useState([])

  const messagesEndRef = useRef(null)
  const fileRef = useRef(null)
  const socketRef = useRef(null)
  const escribiendoTimer = useRef(null)
  const chatActivoRef = useRef(null)

  // Referencia siempre actualizada del chat activo (para usarla dentro
  // de los listeners de socket sin tener que reconectar el socket
  // cada vez que cambia chatActivo)
  useEffect(() => {
    chatActivoRef.current = chatActivo
  }, [chatActivo])

  const mostrarToast = (chat, texto) => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, nombre: chat.nombre, avatar: chat.avatar, texto }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000)
  }

  // Sube (o inserta) un chat al inicio de la lista con su último mensaje
  const moverArriba = useCallback((usuarioId, cambios) => {
    setChats(prev => {
      const existe = prev.find(c => c.id === usuarioId)
      const actualizado = { ...(existe || {}), id: usuarioId, ...cambios }
      const resto = prev.filter(c => c.id !== usuarioId)
      return [actualizado, ...resto]
    })
  }, [])

  // Conectar socket UNA sola vez
  useEffect(() => {
    socketRef.current = io(SOCKET_URL)
    socketRef.current.emit('unirse', usuario.id)

    // 🔥 Mensaje nuevo (mío o de otro)
    socketRef.current.on('nuevo_mensaje', (msg) => {
      const activo = chatActivoRef.current

      if (activo && msg.emisor_id === activo.id) {
        // El chat ya está abierto: se agrega directo y se marca leído al toque
        setMensajes(prev => [...prev, {
          ...msg,
          mio: false,
          hora: new Date(msg.creado_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }])
        marcarLeido(msg.emisor_id).catch(() => {})
        moverArriba(msg.emisor_id, {
          ultimo_mensaje: msg.contenido,
          ultima_imagen: msg.imagen_url,
          no_leido: false,
          creado_at: msg.creado_at
        })
      } else {
        // El chat NO está abierto: sube al tope, marca no leído y avisa con un toast
        moverArriba(msg.emisor_id, {
          nombre: msg.nombre_emisor,
          avatar: msg.avatar_emisor,
          ultimo_mensaje: msg.contenido,
          ultima_imagen: msg.imagen_url,
          no_leido: true,
          creado_at: msg.creado_at
        })

        mostrarToast(
          { nombre: msg.nombre_emisor, avatar: msg.avatar_emisor },
          msg.imagen_url ? '📷 Foto' : msg.contenido
        )
      }
    })

    // 🔥 Al otro le mostramos "Escribiendo..."
    socketRef.current.on('escribiendo', (data) => {
      const activo = chatActivoRef.current
      if (activo && data.usuario_id === activo.id) {
        setEscribiendo(true)
        clearTimeout(escribiendoTimer.current)
        escribiendoTimer.current = setTimeout(() => setEscribiendo(false), 3000)
      }
    })

    // 🔥 El otro leyó mis mensajes -> se pintan los ✓✓ azules al toque
    socketRef.current.on('mensajes_leidos', ({ por }) => {
      const activo = chatActivoRef.current
      if (activo && activo.id === por) {
        setMensajes(prev => prev.map(m => (m.mio ? { ...m, leido: true } : m)))
      }
    })

    return () => {
      socketRef.current?.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Cargar chats (con mensajes, ordenados por recencia) + amigos sin mensajes aún
  const cargarChats = useCallback(async () => {
    try {
      const [listaChats, listaAmigos] = await Promise.all([getChats(), getAmigos()])

      const chatsSeguros = Array.isArray(listaChats) ? listaChats : []
      const amigosSeguros = Array.isArray(listaAmigos) ? listaAmigos : []

      const idsConChat = chatsSeguros.map(c => c.id)
      const amigosSinChat = amigosSeguros
        .filter(a => !idsConChat.includes(a.id))
        .map(a => ({ ...a, ultimo_mensaje: null, no_leido: false }))

      setChats([...chatsSeguros, ...amigosSinChat])
    } catch (err) {
      console.log('Error cargando chats:', err)
    }
    setCargandoAmigos(false)
  }, [])

  useEffect(() => {
    cargarChats()
  }, [cargarChats])

  // Cargar conversación
  const abrirChat = async (chat) => {
    setChatActivo(chat)
    setCargandoMsgs(true)
    setEscribiendo(false)

    // Marcar como leído en el sidebar de una vez (el backend lo confirma después)
    setChats(prev => prev.map(c => (c.id === chat.id ? { ...c, no_leido: false } : c)))

    try {
      const data = await getConversacion(chat.id)
      if (Array.isArray(data)) {
        setMensajes(data.map(m => ({
          ...m,
          mio: m.emisor_id === usuario.id,
          hora: new Date(m.creado_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        })))
      }
    } catch (err) { console.log('Error msgs:', err) }
    setCargandoMsgs(false)
  }

  // Scroll automático
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [mensajes, escribiendo])

  // Indicador de escritura
  const handleTextoChange = (e) => {
    setTexto(e.target.value)
    if (chatActivo && socketRef.current) {
      socketRef.current.emit('escribiendo', {
        usuario_id: usuario.id,
        receptor_id: chatActivo.id
      })
    }
  }

  const handleEnviar = async () => {
    if (!texto.trim() || !chatActivo) return
    const textoEnviar = texto.trim()
    setTexto('')

    const msgTemp = {
      id: Date.now(),
      contenido: textoEnviar,
      mio: true,
      leido: false,
      hora: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
    setMensajes(prev => [...prev, msgTemp])

    // 🔥 El chat activo también sube de primero al enviar
    moverArriba(chatActivo.id, {
      nombre: chatActivo.nombre,
      avatar: chatActivo.avatar,
      ultimo_mensaje: textoEnviar,
      no_leido: false,
      creado_at: new Date().toISOString()
    })

    try {
      const data = await enviarMensaje(chatActivo.id, textoEnviar)
      // Emitir por socket para que le llegue en vivo al receptor
      socketRef.current?.emit('mensaje_privado', {
        ...data,
        receptor_id: chatActivo.id,
        emisor_id: usuario.id,
        contenido: textoEnviar
      })
    } catch (err) { console.log('Error enviar:', err) }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleEnviar()
    }
  }

  const handleFoto = async (e) => {
    const file = e.target.files[0]
    if (!file || !chatActivo) return
    const previewUrl = URL.createObjectURL(file)
    const msgTemp = {
      id: Date.now(), imagen_url: previewUrl, mio: true,
      hora: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
    setMensajes(prev => [...prev, msgTemp])

    moverArriba(chatActivo.id, {
      nombre: chatActivo.nombre,
      avatar: chatActivo.avatar,
      ultimo_mensaje: null,
      ultima_imagen: previewUrl,
      no_leido: false,
      creado_at: new Date().toISOString()
    })

    try {
      const result = await subirMensaje(file)
      if (result.url) {
        const data = await enviarMensaje(chatActivo.id, null, result.url)
        socketRef.current?.emit('mensaje_privado', {
          ...data,
          receptor_id: chatActivo.id,
          emisor_id: usuario.id,
          imagen_url: result.url
        })
      }
    } catch (err) { console.log('Error foto:', err) }
  }

  // Ordenar siempre por más reciente (por si algo se actualiza fuera de orden)
  const chatsOrdenados = [...chats].sort((a, b) => {
    if (!a.creado_at && !b.creado_at) return 0
    if (!a.creado_at) return 1
    if (!b.creado_at) return -1
    return new Date(b.creado_at) - new Date(a.creado_at)
  })

  return (
    <div className="msg-viewport">

      {/* TOASTS DE NOTIFICACIÓN */}
      <div className="msg-toasts-wrap">
        {toasts.map(t => (
          <Toast
            key={t.id}
            nombre={t.nombre}
            avatar={t.avatar}
            texto={t.texto}
            onClick={() => setToasts(prev => prev.filter(x => x.id !== t.id))}
          />
        ))}
      </div>

      <header className="msg-navbar">
        <span className="msg-logo">EYEFIND</span>
        <h1 className="msg-slogan">{chatActivo ? chatActivo.nombre : 'Mensajes'}</h1>
        <div className="msg-nav-icons">
          <button className="icon-neon" onClick={() => navigate('/home')}>
            <img src={iconInicio} alt="Inicio" />
          </button>
          <button className="icon-neon" onClick={() => navigate('/buscar')}>
            <img src={iconBuscar} alt="Buscar" />
          </button>
        </div>
      </header>

      <div className="msg-body">

        {/* LISTA DE CHATS */}
        <aside className={`msg-sidebar ${chatActivo ? 'hidden-mobile' : ''}`}>
          <h3 className="msg-sidebar-title">Chats</h3>

          {cargandoAmigos ? (
            <div className="msg-empty">
              <div className="msg-spinner" />
              <p>Cargando...</p>
            </div>
          ) : chatsOrdenados.length === 0 ? (
            <div className="msg-empty">
              <span>💬</span>
              <p>No tienes amigos aún</p>
              <span className="msg-empty-sub">Agrega amigos para chatear</span>
              <button className="btn-ir-amigos" onClick={() => navigate('/amigos')}>
                Ir a Amigos
              </button>
            </div>
          ) : (
            <ul className="chat-list">
              {chatsOrdenados.map(chat => (
                <li
                  key={chat.id}
                  className={`chat-item ${chatActivo?.id === chat.id ? 'active' : ''} ${chat.no_leido ? 'no-leido' : ''}`}
                  onClick={() => abrirChat(chat)}
                >
                  <div className="chat-avatar-wrapper">
                    <div className="chat-avatar">
                      {chat.avatar
                        ? <img src={chat.avatar} alt={chat.nombre} />
                        : chat.nombre?.charAt(0).toUpperCase()
                      }
                    </div>
                    <div className="online-dot" />
                  </div>
                  <div className="chat-info">
                    <div className="chat-row">
                      <span className="chat-nombre">{chat.nombre}</span>
                      {chat.no_leido && <span className="unread-dot" />}
                    </div>
                    <span className="chat-preview">
                      {chat.ultima_imagen
                        ? '📷 Foto'
                        : chat.ultimo_mensaje || '¡Escríbele un mensaje! 👋'}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </aside>

        {/* VENTANA CHAT */}
        <main className={`msg-chat ${!chatActivo ? 'hidden-mobile' : ''}`}>
          {!chatActivo ? (
            <div className="msg-no-chat">
              <span>👁️</span>
              <p>Selecciona un chat para comenzar</p>
            </div>
          ) : (
            <>
              <div className="chat-header">
                <button className="btn-back" onClick={() => setChatActivo(null)}>←</button>
                <div className="chat-avatar-sm">
                  {chatActivo.avatar
                    ? <img src={chatActivo.avatar} alt={chatActivo.nombre} />
                    : chatActivo.nombre?.charAt(0).toUpperCase()
                  }
                  <div className="online-dot-header" />
                </div>
                <div className="chat-header-info">
                  <span className="chat-nombre-header">{chatActivo.nombre}</span>
                  <span className="chat-estado-header">
                    {escribiendo ? 'Escribiendo...' : 'Activo'}
                  </span>
                </div>
              </div>

              <div className="chat-messages">
                {cargandoMsgs ? (
                  <div className="msg-cargando">
                    <div className="msg-spinner" />
                  </div>
                ) : mensajes.length === 0 ? (
                  <div className="msg-inicio">
                    <div className="msg-inicio-avatar">
                      {chatActivo.avatar
                        ? <img src={chatActivo.avatar} alt={chatActivo.nombre} />
                        : chatActivo.nombre?.charAt(0).toUpperCase()
                      }
                    </div>
                    <p className="msg-inicio-nombre">{chatActivo.nombre}</p>
                    <p className="msg-inicio-texto">¡Di hola a {chatActivo.nombre}! 👋</p>
                  </div>
                ) : (
                  mensajes.map(msg => (
                    <div key={msg.id} className={`msg-burbuja ${msg.mio ? 'mio' : 'suyo'}`}>
                      {!msg.mio && (
                        <div className="msg-avatar-mini">
                          {chatActivo.avatar
                            ? <img src={chatActivo.avatar} alt={chatActivo.nombre} />
                            : chatActivo.nombre?.charAt(0).toUpperCase()
                          }
                        </div>
                      )}
                      <div className="msg-contenido">
                        {msg.imagen_url ? (
                          <img src={msg.imagen_url} alt="foto" className="msg-img" />
                        ) : (
                          <p>{msg.contenido || msg.texto}</p>
                        )}
                        <div className="msg-meta">
                          <span className="msg-hora">{msg.hora}</span>
                          {msg.mio && (
                            <span className={`msg-leido ${msg.leido ? 'visto' : ''}`}>
                              {msg.leido ? '✓✓' : '✓'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}

                {/* Indicador escribiendo */}
                {escribiendo && (
                  <div className="msg-burbuja suyo">
                    <div className="msg-avatar-mini">
                      {chatActivo.avatar
                        ? <img src={chatActivo.avatar} alt={chatActivo.nombre} />
                        : chatActivo.nombre?.charAt(0).toUpperCase()
                      }
                    </div>
                    <div className="msg-contenido escribiendo-burbuja">
                      <div className="typing-dots">
                        <span></span><span></span><span></span>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              <div className="chat-input-bar">
                <button className="chat-icon-btn" onClick={() => fileRef.current.click()}>
                  <img src={iconGaleria} alt="Galería" />
                </button>
                <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFoto} />
                <input
                  className="chat-input"
                  type="text"
                  placeholder="Escribe un mensaje..."
                  value={texto}
                  onChange={handleTextoChange}
                  onKeyDown={handleKeyDown}
                />
                <button className="btn-enviar" onClick={handleEnviar} disabled={!texto.trim()}>
                  <img src={iconEnviar} alt="Enviar" />
                </button>
              </div>
            </>
          )}
        </main>

      </div>
    </div>
  )
}