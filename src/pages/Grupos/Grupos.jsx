import { useState, useRef, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import useRealtimeGrupos from '../../hooks/useRealtimeGrupos'
import ModalCrearGrupo from './ModalCrearGrupo'
import VistaGrupo from './VistaGrupo'
import iconInicio from '../../assets/emoticonos/inicio.png'
import iconBuscar from '../../assets/emoticonos/buscar.png'
import iconGrupo from '../../assets/emoticonos/grupo.png'
import iconPublicar from '../../assets/emoticonos/publicar.png'
import './Grupos.css'

const BASE_URL = `${import.meta.env.VITE_API_URL}/api`
const getToken = () => localStorage.getItem('token')

const CATEGORIAS = ['Todos', 'Tecnología', 'Música', 'Arte', 'Gaming', 'Viajes', 'Deportes']

function Toast({ msg, tipo }) {
  return <div className={`grupos-toast toast-${tipo}`}>{msg}</div>
}

export default function Grupos() {
  const navigate = useNavigate()
  const { id: idDesdeUrl } = useParams()
  const usuario = JSON.parse(localStorage.getItem('usuario') || '{}')

  // ⭐ Realtime grupos
  const { grupos, setGrupos } = useRealtimeGrupos()

  const [busqueda, setBusqueda] = useState('')
  const [categoriaActiva, setCategoriaActiva] = useState('Todos')
  const [toasts, setToasts] = useState([])
  const [mostrarModal, setMostrarModal] = useState(false)
  const [grupoActivo, setGrupoActivo] = useState(null)

  // 🔥 Si se llega por un link tipo /grupos/2 (ej: al tocar la
  // notificación de "te invitó a un grupo"), abrir ese grupo directo
  // apenas termine de cargar la lista, sin que el usuario tenga que
  // buscarlo manualmente
  useEffect(() => {
    if (!idDesdeUrl || grupos.length === 0) return
    const grupo = grupos.find(g => g.id === Number(idDesdeUrl))
    if (grupo) setGrupoActivo(grupo)
  }, [idDesdeUrl, grupos])

  const canvasRef = useRef(null)
  const animRef = useRef(null)
  const particlesRef = useRef([])

  const mostrarToast = (msg, tipo = 'success') => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, msg, tipo }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 2500)
  }

  const toggleUnirse = async (e, grupo) => {
    e.stopPropagation()
    const esMiembro = parseInt(grupo.es_miembro) === 1

    try {
      if (esMiembro) {
        const res = await fetch(`${BASE_URL}/grupos/${grupo.id}/salir`, {
          method: 'POST',
          headers: { authorization: getToken() }
        })
        const data = await res.json()

        if (data.message) {
          setGrupos(prev =>
            prev.map(g =>
              g.id === grupo.id ? { ...g, es_miembro: 0, miembros: data.miembros } : g
            )
          )
          mostrarToast(`Saliste de ${grupo.nombre}`, 'error')
        }
      } else {
        const res = await fetch(`${BASE_URL}/grupos/${grupo.id}/unirse`, {
          method: 'POST',
          headers: { authorization: getToken() }
        })
        const data = await res.json()

        if (data.message) {
          setGrupos(prev =>
            prev.map(g =>
              g.id === grupo.id ? { ...g, es_miembro: 1, miembros: data.miembros } : g
            )
          )
          mostrarToast(`Te uniste a ${grupo.nombre} 🎉`, 'success')
        }
      }
    } catch {}
  }

  const onGrupoCreado = (grupo) => {
    // 🔥 No lo agregamos manualmente aquí: el backend emite 'grupo_creado'
    // por socket a todos (incluido quien lo creó), y useRealtimeGrupos ya
    // lo inserta con protección contra duplicados. Si lo agregamos también
    // aquí, hay una carrera: si el socket llega antes que la respuesta de
    // este fetch, el grupo termina insertado DOS VECES con el mismo id, y
    // React truena con "two children with the same key" (se congela o
    // desaparece la pantalla). Mismo bug que ya arreglamos con las
    // publicaciones de grupo, esta vez en la creación del grupo mismo.
    mostrarToast(`¡Grupo "${grupo.nombre}" creado! 🎉`, 'success')
    setGrupoActivo({ ...grupo, miembros: 1, es_miembro: 1 })
  }

  const gruposFiltrados = grupos.filter(g => {
    const matchBusqueda =
      g.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      (g.descripcion || '').toLowerCase().includes(busqueda.toLowerCase())

    const matchCat = categoriaActiva === 'Todos' || g.categoria === categoriaActiva

    return matchBusqueda && matchCat
  })

  if (grupoActivo) {
    return (
      <VistaGrupo
        grupo={grupoActivo}
        onVolver={() => {
          setGrupoActivo(null)
          navigate('/grupos', { replace: true })
        }}
        onToast={mostrarToast}
        usuario={usuario}
      />
    )
  }

  return (
    <div className="grupos-wrapper">
      <canvas ref={canvasRef} className="grupos-canvas" />

      {mostrarModal && (
        <ModalCrearGrupo
          onCerrar={() => setMostrarModal(false)}
          onCreado={onGrupoCreado}
        />
      )}

      <header className="grupos-navbar">
        <div className="grupos-logo">
          <img src={iconGrupo} alt="Grupos" />
          <span>GRUPOS</span>
        </div>

        <div className="grupos-nav-icons">
          <button className="btn-crear-grupo" onClick={() => setMostrarModal(true)}>
            + Crear grupo
          </button>

          <button className="g-icon-btn" onClick={() => navigate('/home')}>
            <img src={iconInicio} alt="Inicio" />
          </button>
        </div>
      </header>

      <main className="grupos-main">
        <div className="grupos-search-wrapper">
          <div className="grupos-search">
            <img src={iconBuscar} alt="Buscar" className="search-icon-img" />
            <input
              type="text"
              placeholder="Buscar grupos..."
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
            />
            {busqueda && (
              <button className="clear-btn" onClick={() => setBusqueda('')}>
                ✕
              </button>
            )}
          </div>
        </div>

        <div className="grupos-categorias">
          {CATEGORIAS.map(cat => (
            <button
              key={cat}
              className={`cat-btn ${categoriaActiva === cat ? 'active' : ''}`}
              onClick={() => setCategoriaActiva(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {gruposFiltrados.length === 0 ? (
          <div className="grupos-empty">
            <span>🔍</span>
            <p>No se encontraron grupos</p>
            <span className="grupos-empty-sub">¡Crea uno tú!</span>
          </div>
        ) : (
          <div className="grupos-grid">
            {gruposFiltrados.map(grupo => {
              const esMiembro = parseInt(grupo.es_miembro) === 1

              return (
                <div
                  key={grupo.id}
                  className={`grupo-card ${esMiembro ? 'unido' : ''}`}
                  onClick={() => setGrupoActivo(grupo)}
                >
                  <div className="grupo-avatar">
                    <img src={iconGrupo} alt={grupo.nombre} />
                  </div>

                  <div className="grupo-info">
                    <h3>{grupo.nombre}</h3>
                    <p className="grupo-desc">{grupo.descripcion || 'Sin descripción'}</p>

                    <div className="grupo-meta">
                      <span className="grupo-cat">{grupo.categoria}</span>
                      <span className="grupo-miembros">👥 {grupo.miembros || 0} miembros</span>
                    </div>
                  </div>

                  <button
                    className={`btn-unirse ${esMiembro ? 'salir' : ''}`}
                    onClick={e => toggleUnirse(e, grupo)}
                  >
                    {esMiembro ? 'Unido ✓' : 'Unirse'}
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </main>

      <div className="grupos-toasts">
        {toasts.map(t => (
          <Toast key={t.id} msg={t.msg} tipo={t.tipo} />
        ))}
      </div>
    </div>
  )
}