import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { enviarSolicitud } from '../../services/api'
import iconInicio from '../../assets/emoticonos/inicio.png'
import iconBuscar from '../../assets/emoticonos/buscar.png'
import iconAmigos from '../../assets/emoticonos/amigos.png'
import iconGrupo from '../../assets/emoticonos/grupo.png'
import './Buscar.css'

const BASE_URL = `${import.meta.env.VITE_API_URL}/api`
const getToken = () => localStorage.getItem('token')

export default function Buscar() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [resultados, setResultados] = useState({ usuarios: [], grupos: [] })
  const [buscando, setBuscando] = useState(false)
  const [tab, setTab] = useState('todo') // todo | usuarios | grupos
  const [solicitudes, setSolicitudes] = useState([])
  const inputRef = useRef(null)
  const timerRef = useRef(null)

  useEffect(() => { inputRef.current?.focus() }, [])

  useEffect(() => {
    if (!query.trim() || query.trim().length < 2) {
      setResultados({ usuarios: [], grupos: [] })
      setBuscando(false)
      return
    }
    setBuscando(true)
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`${BASE_URL}/buscar?q=${encodeURIComponent(query)}`, {
          headers: { authorization: getToken() }
        })
        const data = await res.json()
        setResultados(data)
      } catch (err) {
        console.log('Error buscar:', err)
      }
      setBuscando(false)
    }, 400)
    return () => clearTimeout(timerRef.current)
  }, [query])

  const handleSolicitud = async (id) => {
    try {
      await enviarSolicitud(id)
      setSolicitudes(prev => [...prev, id])
    } catch (err) { console.log('Error solicitud:', err) }
  }

  const usuariosFiltrados = tab === 'grupos' ? [] : resultados.usuarios || []
  const gruposFiltrados = tab === 'usuarios' ? [] : resultados.grupos || []
  const totalResultados = usuariosFiltrados.length + gruposFiltrados.length

  return (
    <div className="buscar-page">

      <header className="buscar-header">
        <button className="inicio-box" onClick={() => navigate('/home')}>
          <img src={iconInicio} alt="Inicio" className="inicio-icon" />
        </button>
      </header>

      <main className="search-interface">
        <h1 className="brand-title">EYEFIND</h1>
        <p className="search-prompt">¿Qué estás buscando hoy?</p>

        {/* Barra de búsqueda */}
        <div className="search-bar-container">
          <div className="icon-circle">
            <img src={iconBuscar} alt="Buscar" className="buscar-icon" />
          </div>
          <input
            ref={inputRef}
            type="text"
            className="search-input"
            placeholder="Busca personas, grupos..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          {query && (
            <button className="buscar-clear" onClick={() => setQuery('')}>✕</button>
          )}
        </div>

        {/* Tabs */}
        {query.trim().length >= 2 && (
          <div className="buscar-tabs">
            {['todo', 'usuarios', 'grupos'].map(t => (
              <button
                key={t}
                className={`buscar-tab ${tab === t ? 'active' : ''}`}
                onClick={() => setTab(t)}
              >
                {t === 'todo' ? '🔍 Todo' : t === 'usuarios' ? '👤 Personas' : '👥 Grupos'}
              </button>
            ))}
          </div>
        )}

        {/* Spinner */}
        {buscando && (
          <div className="buscar-spinner-wrapper">
            <div className="buscar-spinner" />
          </div>
        )}

        {/* Resultados */}
        {!buscando && query.trim().length >= 2 && totalResultados > 0 && (
          <div className="resultados-list">
            <p className="resultados-count">{totalResultados} resultado{totalResultados !== 1 ? 's' : ''}</p>

            {/* Usuarios */}
            {usuariosFiltrados.length > 0 && (
              <>
                {tab === 'todo' && <p className="res-seccion">👤 Personas</p>}
                {usuariosFiltrados.map(u => (
                  <div key={u.id} className="resultado-card" onClick={() => navigate(`/perfil/${u.id}`)}>
                    <div className="res-avatar">
                      {u.avatar
                        ? <img src={u.avatar} alt={u.nombre} />
                        : <span>{u.nombre?.charAt(0).toUpperCase()}</span>
                      }
                    </div>
                    <div className="res-info">
                      <span className="res-nombre">{u.nombre}</span>
                      <span className="res-usuario">Usuario en Eyefind</span>
                    </div>
                    {u.estado_amistad === 'amigos' ? (
                      <button className="res-btn amigos" disabled>
                        ✓ Amigos
                      </button>
                    ) : u.estado_amistad === 'enviada' || solicitudes.includes(u.id) ? (
                      <button className="res-btn siguiendo" disabled>
                        ✓ Enviado
                      </button>
                    ) : u.estado_amistad === 'recibida' ? (
                      <button
                        className="res-btn"
                        onClick={(e) => { e.stopPropagation(); navigate('/amigos') }}
                      >
                        Responder
                      </button>
                    ) : (
                      <button
                        className="res-btn"
                        onClick={(e) => { e.stopPropagation(); handleSolicitud(u.id) }}
                      >
                        ➕ Agregar
                      </button>
                    )}
                  </div>
                ))}
              </>
            )}

            {/* Grupos */}
            {gruposFiltrados.length > 0 && (
              <>
                {tab === 'todo' && <p className="res-seccion">👥 Grupos</p>}
                {gruposFiltrados.map(g => (
                  <div key={g.id} className="resultado-card" onClick={() => navigate('/grupos')}>
                    <div className="res-avatar grupo">
                      <img src={iconGrupo} alt={g.nombre} />
                    </div>
                    <div className="res-info">
                      <span className="res-nombre">{g.nombre}</span>
                      <span className="res-usuario">{g.categoria || 'Grupo'}</span>
                    </div>
                    <button className="res-btn" onClick={(e) => e.stopPropagation()}>
                      Unirse
                    </button>
                  </div>
                ))}
              </>
            )}
          </div>
        )}

        {/* Sin resultados */}
        {!buscando && query.trim().length >= 2 && totalResultados === 0 && (
          <div className="buscar-empty">
            <span>🔍</span>
            <p>Sin resultados para "<strong>{query}</strong>"</p>
            <span className="buscar-empty-sub">Intenta con otro nombre</span>
          </div>
        )}

        {/* Mensaje mínimo caracteres */}
        {query.trim().length === 1 && (
          <div className="buscar-empty">
            <p style={{ opacity: 0.5, fontSize: '0.85rem' }}>Escribe al menos 2 caracteres</p>
          </div>
        )}

      </main>
    </div>
  )
}