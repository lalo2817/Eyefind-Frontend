import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getPerfilPropio, getPerfil, actualizarPerfil, subirArchivo, subirAvatar, enviarSolicitud, getPublicacionesUsuario, getAmigosDeUsuario, suspenderCuenta, reactivarCuenta, eliminarCuentaModerada } from '../../services/api'
import ModalVerPublicacion from './ModalVerPublicacion'
import ModalComentarios from '../Home/ModalComentarios'
import ModalReacciones from '../Home/ModalReacciones'
import './Perfil.css'

const INTERESES_OPCIONES = [
  '⚽ Fútbol', '🏀 Básquet', '🎮 Gaming', '🎵 Música',
  '📚 Lectura', '🎨 Arte', '✈️ Viajes', '🍕 Gastronomía',
  '💻 Tecnología', '🏋️ Fitness', '🎬 Cine', '📸 Fotografía',
  '🎭 Teatro', '🎸 Guitarra', '🏊 Natación', '🧘 Yoga'
]

// Componente para ajustar foto (mover la imagen)
function AjustadorFoto({ preview, onConfirmar, onCancelar }) {
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [drag, setDrag] = useState(false)
  const [inicio, setInicio] = useState({ x: 0, y: 0 })

  const onMouseDown = (e) => {
    setDrag(true)
    setInicio({ x: e.clientX - pos.x, y: e.clientY - pos.y })
  }
  const onMouseMove = (e) => {
    if (!drag) return
    setPos({ x: e.clientX - inicio.x, y: e.clientY - inicio.y })
  }
  const onMouseUp = () => setDrag(false)
  const onTouchStart = (e) => {
    const t = e.touches[0]
    setDrag(true)
    setInicio({ x: t.clientX - pos.x, y: t.clientY - pos.y })
  }
  const onTouchMove = (e) => {
    if (!drag) return
    const t = e.touches[0]
    setPos({ x: t.clientX - inicio.x, y: t.clientY - inicio.y })
  }

  return (
    <div className="ajustador-overlay">
      <div className="ajustador-card">
        <h3>Ajusta tu foto</h3>
        <p>Arrastra la imagen para centrarla</p>
        <div
          className="ajustador-marco"
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
          onTouchMove={onTouchMove}
          onTouchEnd={onMouseUp}
        >
          <img
            src={preview}
            alt="ajustar"
            style={{
              transform: `translate(${pos.x}px, ${pos.y}px)`,
              cursor: drag ? 'grabbing' : 'grab',
              userSelect: 'none'
            }}
            onMouseDown={onMouseDown}
            onTouchStart={onTouchStart}
            draggable={false}
          />
          <div className="ajustador-circulo" />
        </div>
        <div className="ajustador-btns">
          <button className="btn-confirmar" onClick={() => onConfirmar(pos)}>✅ Confirmar</button>
          <button className="btn-cancelar-aj" onClick={onCancelar}>✕ Cancelar</button>
        </div>
      </div>
    </div>
  )
}

export default function Perfil() {
  const navigate = useNavigate()
  const { id } = useParams()
  const usuarioLocal = JSON.parse(localStorage.getItem('usuario') || '{}')
  const esMiPerfil = !id || parseInt(id) === parseInt(usuarioLocal.id)
  const [yoSoyAdmin, setYoSoyAdmin] = useState(false)
  const [procesandoModeracion, setProcesandoModeracion] = useState(false)

  const [perfil, setPerfil] = useState(null)
  const [publicaciones, setPublicaciones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [editando, setEditando] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [copiado, setCopiado] = useState(false)
  const [ajustando, setAjustando] = useState(false)
  const [previewFoto, setPreviewFoto] = useState(null)
  const [archivoFoto, setArchivoFoto] = useState(null)
  const [estadoSolicitud, setEstadoSolicitud] = useState('ninguno')
  const [enviandoSolicitud, setEnviandoSolicitud] = useState(false)
  const [amigosLista, setAmigosLista] = useState([])
  const [modalVerPub, setModalVerPub] = useState(null)
  const [modalComentarios, setModalComentarios] = useState(null)
  const [modalReacciones, setModalReacciones] = useState(null)
  const [mostrarAmigos, setMostrarAmigos] = useState(false)
  const [cargandoAmigos, setCargandoAmigos] = useState(false)
  const fileRef = useRef(null)

  const [form, setForm] = useState({
    nombre: '', biografia: '', ubicacion: '',
    fecha_nacimiento: '', sexo: '', intereses: [], hobby_favorito: ''
  })

  const cargar = useCallback(async () => {
    try {
      let data
      if (esMiPerfil) {
        data = await getPerfilPropio()
      } else {
        data = await getPerfil(id)
        setEstadoSolicitud(data.estado_amistad || 'ninguno')
      }
      setPerfil(data)
      setForm({
        nombre: data.nombre || '',
        biografia: data.biografia || '',
        ubicacion: data.ubicacion || '',
        fecha_nacimiento: data.fecha_nacimiento ? data.fecha_nacimiento.split('T')[0] : '',
        sexo: data.sexo || '',
        intereses: data.intereses || [],
        hobby_favorito: data.hobby_favorito || ''
      })

      const pubs = await getPublicacionesUsuario(data.id)
      if (Array.isArray(pubs)) setPublicaciones(pubs)
    } catch (err) { console.log('Error perfil:', err) }
    setCargando(false)
  }, [id, esMiPerfil])

  useEffect(() => { cargar() }, [cargar])

  // 🔒 Solo relevante si estoy viendo el perfil de OTRA persona:
  // reviso si YO soy admin de verdad (fresco, no confío en localStorage
  // por si el rol cambió después de que inició sesión)
  useEffect(() => {
    if (esMiPerfil) return
    getPerfilPropio()
      .then(data => setYoSoyAdmin((data.rol || '').toLowerCase() === 'admin'))
      .catch(() => {})
  }, [esMiPerfil])

  const handleSuspender = async () => {
    if (!perfil?.id) { alert('El perfil aún no ha cargado, espera un momento'); return }
    if (!window.confirm(`¿Suspender la cuenta de ${perfil.nombre} por 3 días?`)) return
    setProcesandoModeracion(true)
    try {
      const data = await suspenderCuenta(perfil.id)
      if (data.message) {
        setPerfil(prev => ({ ...prev, bloqueado: true }))
        alert('Cuenta suspendida por 3 días')
      } else if (data.error) {
        alert(data.error)
      }
    } catch (err) {
      console.log('Error suspendiendo:', err)
    }
    setProcesandoModeracion(false)
  }

  const handleReactivar = async () => {
    if (!perfil?.id) return
    setProcesandoModeracion(true)
    try {
      const data = await reactivarCuenta(perfil.id)
      if (data.message) {
        setPerfil(prev => ({ ...prev, bloqueado: false }))
        alert('Cuenta reactivada')
      }
    } catch (err) {
      console.log('Error reactivando:', err)
    }
    setProcesandoModeracion(false)
  }

  const handleEliminarCuentaModerada = async () => {
    if (!perfil?.id) return
    if (!window.confirm(
      `¿ELIMINAR definitivamente la cuenta de ${perfil.nombre}? Esto no se puede deshacer.`
    )) return
    setProcesandoModeracion(true)
    try {
      const data = await eliminarCuentaModerada(perfil.id)
      if (data.message) {
        alert('Cuenta eliminada')
        navigate('/moderacion')
      } else if (data.error) {
        alert(data.error)
      }
    } catch (err) {
      console.log('Error eliminando cuenta:', err)
    }
    setProcesandoModeracion(false)
  }

  useEffect(() => {
    window.openComentarios = (post) => setModalComentarios(post)
    window.openReacciones = (postId) => setModalReacciones(postId)

    return () => {
      delete window.openComentarios
      delete window.openReacciones
    }
  }, [])

  const handleFoto = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setArchivoFoto(file)
    const reader = new FileReader()
    reader.onload = (ev) => { setPreviewFoto(ev.target.result); setAjustando(true) }
    reader.readAsDataURL(file)
  }

  const confirmarFoto = async () => {
    setAjustando(false)
    if (!archivoFoto) return
    try {
      const result = await subirAvatar(archivoFoto)
      if (result.url) {
        await actualizarPerfil({ avatar: result.url })
        setPerfil(prev => ({ ...prev, avatar: result.url }))
        const u = JSON.parse(localStorage.getItem('usuario') || '{}')
        localStorage.setItem('usuario', JSON.stringify({ ...u, avatar: result.url }))
      }
    } catch (err) { console.log('Error subir foto:', err) }
  }

  const guardarPerfil = async () => {
    setGuardando(true)
    try {
      const data = await actualizarPerfil(form)
      if (data.usuario) {
        setPerfil(prev => ({ ...prev, ...data.usuario }))
        const u = JSON.parse(localStorage.getItem('usuario') || '{}')
        localStorage.setItem('usuario', JSON.stringify({ ...u, ...data.usuario }))
        setEditando(false)
      }
    } catch (err) { console.log('Error guardar:', err) }
    setGuardando(false)
  }

  const copiarEnlace = () => {
    const link = `${window.location.origin}/perfil/${perfil.id}`
    navigator.clipboard.writeText(link)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)
  }

  const handleSolicitud = async () => {
    setEnviandoSolicitud(true)
    try {
      await enviarSolicitud(perfil.id)
      setEstadoSolicitud('enviada')
    } catch (err) { console.log('Error solicitud:', err) }
    setEnviandoSolicitud(false)
  }

  const toggleInteres = (interes) => {
    setForm(prev => ({
      ...prev,
      intereses: prev.intereses.includes(interes)
        ? prev.intereses.filter(i => i !== interes)
        : [...prev.intereses, interes]
    }))
  }

  const toggleAmigos = async () => {
    const abrir = !mostrarAmigos
    setMostrarAmigos(abrir)
    if (abrir && amigosLista.length === 0) {
      setCargandoAmigos(true)
      try {
        const data = await getAmigosDeUsuario(perfil.id)
        setAmigosLista(Array.isArray(data) ? data : [])
      } catch (err) { console.log('Error amigos:', err) }
      setCargandoAmigos(false)
    }
  }

  if (cargando) return (
    <div className="perfil-loading">
      <div className="perfil-spinner" />
      <p>Cargando perfil...</p>
    </div>
  )

  if (!perfil) return (
    <div className="perfil-loading">
      <p>No se encontró el perfil</p>
      <button onClick={() => navigate('/home')}>Volver al inicio</button>
    </div>
  )

  return (
    <div className="perfil-page">

      {ajustando && (
        <AjustadorFoto
          preview={previewFoto}
          onConfirmar={confirmarFoto}
          onCancelar={() => { setAjustando(false); setPreviewFoto(null); setArchivoFoto(null) }}
        />
      )}

      <header className="app-header">
        <button className="home-link" onClick={() => navigate('/home')}>
          <svg className="home-svg" viewBox="0 0 24 24">
            <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
          </svg>
        </button>
        <h1 className="main-title">
          {esMiPerfil ? 'MI PERFIL' : `PERFIL DE ${perfil.nombre?.toUpperCase()}`}
        </h1>
        {esMiPerfil && (
          <div className="header-acciones">
            <button className="btn-compartir" onClick={copiarEnlace}>
              {copiado ? '✅ Copiado!' : '🔗 Compartir perfil'}
            </button>
            <button className="btn-config" onClick={() => navigate('/configuracion')}>
              ⚙️
            </button>
          </div>
        )}
      </header>

      <div className="profile-container">
        <div className="profile-upper-grid">

          <main className="main-card">
            {/* Foto */}
            <div className="profile-photo-wrapper">
              <div
                className="profile-photo-placeholder"
                onClick={esMiPerfil ? () => fileRef.current.click() : undefined}
                style={{ cursor: esMiPerfil ? 'pointer' : 'default' }}
              >
                {perfil.avatar ? (
                  <img
                    src={perfil.avatar}
                    alt="Foto de perfil"
                    className="foto-actual"
                  />
                ) : (
                  <div className="foto-actual foto-inicial">
                    {perfil.nombre?.charAt(0).toUpperCase() || 'U'}
                  </div>
                )}
                {esMiPerfil && (
                  <div className="foto-overlay">
                    <span>📷 Cambiar foto</span>
                  </div>
                )}
              </div>
              {esMiPerfil && (
                <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFoto} />
              )}
            </div>

            <div className="profile-details-wrapper">
              {editando ? (
                <input
                  className="input-editar-nombre"
                  value={form.nombre}
                  onChange={e => setForm({ ...form, nombre: e.target.value })}
                  placeholder="Tu nombre"
                />
              ) : (
                <h2 className="username-display">{perfil.nombre}</h2>
              )}

              <div className="stats-grid">
                <div className="stat-box" onClick={toggleAmigos} style={{ cursor: 'pointer' }}>
                  <span className="stat-label">Amigos</span>
                  <span className="stat-value">{perfil.total_amigos || 0}</span>
                </div>
                <div className="stat-box">
                  <span className="stat-label">Posts</span>
                  <span className="stat-value">{perfil.total_publicaciones || 0}</span>
                </div>
                <div className="stat-box">
                  <span className="stat-label">Miembro</span>
                  <span className="stat-value" style={{ fontSize: '0.7rem' }}>
                    {new Date(perfil.creado_at).toLocaleDateString('es', { month: 'short', year: 'numeric' })}
                  </span>
                </div>
              </div>

              {mostrarAmigos && (
                <div className="amigos-lista-drawer">
                  {cargandoAmigos ? (
                    <p className="desc-vacio">Cargando amigos...</p>
                  ) : amigosLista.length === 0 ? (
                    <p className="desc-vacio">{esMiPerfil ? 'Aún no tienes amigos' : 'Sin amigos por ahora'}</p>
                  ) : (
                    amigosLista.map(a => (
                      <div
                        key={a.id}
                        className="amigo-lista-item"
                        onClick={() => navigate(`/perfil/${a.id}`)}
                      >
                        <div className="amigo-lista-avatar">
                          {a.avatar
                            ? <img src={a.avatar} alt={a.nombre} />
                            : a.nombre?.charAt(0).toUpperCase()
                          }
                        </div>
                        <span>{a.nombre}</span>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* 🛡️ Panel de moderador: solo lo ve un admin viendo el
                  perfil de otra persona */}
              {!esMiPerfil && yoSoyAdmin && (
                <div className="perfil-acciones" style={{
                  border: '1px solid #ff6b6b',
                  borderRadius: 12,
                  padding: 10,
                  marginBottom: 10,
                  flexWrap: 'wrap'
                }}>
                  <span style={{ width: '100%', fontSize: 12, opacity: 0.7 }}>
                    🛡️ Panel de moderador {perfil.bloqueado && '· cuenta suspendida'}
                  </span>

                  {!perfil.bloqueado ? (
                    <button
                      className="btn-pendiente"
                      onClick={handleSuspender}
                      disabled={procesandoModeracion}
                      style={{ background: '#eab308', color: '#000' }}
                    >
                      ⚠️ Suspender cuenta
                    </button>
                  ) : (
                    <button
                      className="btn-agregar"
                      onClick={handleReactivar}
                      disabled={procesandoModeracion}
                    >
                      ✅ Reactivar cuenta
                    </button>
                  )}

                  <button
                    className="btn-mensaje"
                    onClick={handleEliminarCuentaModerada}
                    disabled={procesandoModeracion}
                    style={{ background: '#ff6b6b', color: '#fff' }}
                  >
                    🗑️ Eliminar cuenta
                  </button>
                </div>
              )}

              {/* Botones si no es mi perfil */}
              {!esMiPerfil && (
                <div className="perfil-acciones">
                  {estadoSolicitud === 'ninguno' && (
                    <button className="btn-agregar" onClick={handleSolicitud} disabled={enviandoSolicitud}>
                      {enviandoSolicitud ? 'Enviando...' : '➕ Agregar amigo'}
                    </button>
                  )}
                  {estadoSolicitud === 'enviada' && (
                    <button className="btn-pendiente" disabled>⏳ Solicitud enviada</button>
                  )}
                  {estadoSolicitud === 'amigos' && (
                    <button className="btn-amigos-ya" disabled>👥 Amigos en Eyefind</button>
                  )}
                  {estadoSolicitud === 'recibida' && (
                    <button className="btn-agregar" onClick={() => navigate('/notificaciones')}>
                      📬 Responder solicitud
                    </button>
                  )}
                  <button className="btn-mensaje" onClick={() => navigate('/mensajes')}>
                    💬 Mensaje
                  </button>
                </div>
              )}

              {/* Botones si es mi perfil */}
              {esMiPerfil && !editando && (
                <button className="btn-editar" onClick={() => setEditando(true)}>✏️ Editar perfil</button>
              )}
              {esMiPerfil && editando && (
                <div className="editar-btns">
                  <button className="btn-guardar" onClick={guardarPerfil} disabled={guardando}>
                    {guardando ? 'Guardando...' : '💾 Guardar'}
                  </button>
                  <button className="btn-cancelar" onClick={() => setEditando(false)}>Cancelar</button>
                </div>
              )}
            </div>
          </main>

          <aside className="description-sidebar">
            <h3 className="section-subtitle">Descripción</h3>

            {editando ? (
              <>
                <input className="desc-input" placeholder="📍 Ubicación" value={form.ubicacion} onChange={e => setForm({ ...form, ubicacion: e.target.value })} />
                <input className="desc-input" placeholder="⭐ Hobby favorito" value={form.hobby_favorito} onChange={e => setForm({ ...form, hobby_favorito: e.target.value })} />
                <input className="desc-input" type="date" value={form.fecha_nacimiento} onChange={e => setForm({ ...form, fecha_nacimiento: e.target.value })} max={new Date().toISOString().split('T')[0]} />
                <select className="desc-input" value={form.sexo} onChange={e => setForm({ ...form, sexo: e.target.value })}>
                  <option value="">Sexo</option>
                  <option>Masculino</option>
                  <option>Femenino</option>
                  <option>No binario</option>
                  <option>Prefiero no decir</option>
                </select>
                <textarea className="desc-textarea" placeholder="💬 Sobre mí..." value={form.biografia} onChange={e => setForm({ ...form, biografia: e.target.value })} rows={3} />
              </>
            ) : (
              <>
                {perfil.fecha_nacimiento && (
                  <div className="desc-item">
                    <div className="desc-icon">🎂</div>
                    <p>{new Date(perfil.fecha_nacimiento).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  </div>
                )}
                {perfil.sexo && (
                  <div className="desc-item">
                    <div className="desc-icon">👤</div>
                    <p>{perfil.sexo}</p>
                  </div>
                )}
                {perfil.hobby_favorito && (
                  <div className="desc-item">
                    <div className="desc-icon">⭐</div>
                    <p>{perfil.hobby_favorito}</p>
                  </div>
                )}
                {perfil.ubicacion && (
                  <div className="desc-item">
                    <div className="desc-icon">📍</div>
                    <p>{perfil.ubicacion}</p>
                  </div>
                )}
                {perfil.biografia && (
                  <div className="desc-item">
                    <div className="desc-icon">💬</div>
                    <p>{perfil.biografia}</p>
                  </div>
                )}
                {!perfil.fecha_nacimiento && !perfil.ubicacion && !perfil.biografia && !perfil.hobby_favorito && esMiPerfil && (
                  <p className="desc-vacio">Toca "Editar perfil" para agregar tu info</p>
                )}
              </>
            )}

            {/* Intereses */}
            <h3 className="section-subtitle" style={{ marginTop: '20px' }}>Intereses</h3>
            {editando ? (
              <div className="intereses-grid">
                {INTERESES_OPCIONES.map(i => (
                  <button
                    key={i}
                    className={`interes-btn ${form.intereses.includes(i) ? 'selected' : ''}`}
                    onClick={() => toggleInteres(i)}
                    type="button"
                  >
                    {i}
                  </button>
                ))}
              </div>
            ) : (
              <div className="intereses-grid">
                {(perfil.intereses || []).length === 0 ? (
                  <p className="desc-vacio">{esMiPerfil ? 'Agrega tus intereses' : 'Sin intereses'}</p>
                ) : (
                  (perfil.intereses || []).map(i => (
                    <span key={i} className="interes-tag">{i}</span>
                  ))
                )}
              </div>
            )}
          </aside>
        </div>

        {/* Publicaciones */}
        <section className="publications-section">
          <h3 className="publications-heading">Publicaciones</h3>
          {publicaciones.length === 0 ? (
            <div className="empty-publications">
              <span className="empty-icon">📭</span>
              <p>No hay publicaciones aún</p>
              <span className="empty-sub">{esMiPerfil ? '¡Publica algo desde el inicio!' : 'Este usuario no ha publicado aún'}</span>
            </div>
          ) : (
            <div className="pubs-grid">
              {publicaciones.map(pub => (
                <div
                  key={pub.id}
                  className="pub-mini"
                  onClick={() => setModalVerPub(pub)}
                  style={{ cursor: 'pointer' }}
                >
                  {pub.imagen_url
                    ? <img src={pub.imagen_url} alt="pub" />
                    : pub.video_url
                      ? <video src={pub.video_url} />
                      : <div className="pub-texto-mini">{pub.contenido}</div>
                  }
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {modalVerPub && (
        <ModalVerPublicacion
          post={modalVerPub}
          onClose={() => setModalVerPub(null)}
          onActualizar={(actualizado) => {
            setPublicaciones(prev =>
              prev.map(p => (p.id === actualizado.id ? { ...p, ...actualizado } : p))
            )
          }}
        />
      )}

      {modalComentarios && (
        <ModalComentarios
          post={modalComentarios}
          onClose={() => setModalComentarios(null)}
        />
      )}

      {modalReacciones && (
        <ModalReacciones
          postId={modalReacciones}
          onClose={() => setModalReacciones(null)}
        />
      )}
    </div>
  )
}