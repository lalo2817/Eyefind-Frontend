import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  getMiembrosGrupo,
  eliminarMiembro,
  transferirAdmin,
  eliminarGrupo,
  getAmigos,
  invitarAlGrupo,
  unirseGrupo,
  salirGrupo,
  subirArchivo,
  crearPublicacionGrupo,
  eliminarPublicacionGrupo,
  reaccionar
} from '../../services/api'
import useRealtimeGrupoPublicaciones from '../../hooks/useRealtimeGrupoPublicaciones'
import ModalComentarios from '../Home/ModalComentarios'

import reacLike from '../../assets/reacciones/like.jpeg'
import reacCorazon from '../../assets/reacciones/corazon.jpeg'
import reacEstilo from '../../assets/reacciones/estilo.jpeg'
import reacRisa from '../../assets/reacciones/risa.jpeg'
import reacAsombro from '../../assets/reacciones/asombro.jpeg'
import reacShock from '../../assets/reacciones/shock.jpeg'
import reacFrio from '../../assets/reacciones/frio.jpeg'
import reacTriste from '../../assets/reacciones/triste.jpeg'

// 🔥 Las MISMAS 8 reacciones de siempre (Home / Videos), con las mismas
// imágenes. Antes esta pantalla tenía solo 5 emojis de texto planos, que
// en algunos celulares se ven como "fantasmas" (símbolos genéricos sin
// color) porque no todos los sistemas dibujan igual los emoji Unicode.
// Usando las mismas imágenes de siempre, se ven idénticas en todos lados.
const REACCIONES = [
  { nombre: 'like', emoji: '👍', img: reacLike },
  { nombre: 'corazon', emoji: '❤️', img: reacCorazon },
  { nombre: 'estilo', emoji: '✨', img: reacEstilo },
  { nombre: 'risa', emoji: '😂', img: reacRisa },
  { nombre: 'asombro', emoji: '😮', img: reacAsombro },
  { nombre: 'shock', emoji: '💀', img: reacShock },
  { nombre: 'frio', emoji: '🥶', img: reacFrio },
  { nombre: 'triste', emoji: '😢', img: reacTriste }
]

function tiempoRelativo(fecha) {
  const diff = (Date.now() - new Date(fecha)) / 1000
  if (diff < 60) return 'Ahora'
  if (diff < 3600) return `Hace ${Math.floor(diff / 60)} min`
  if (diff < 86400) return `Hace ${Math.floor(diff / 3600)} h`
  return `Hace ${Math.floor(diff / 86400)} d`
}

export default function VistaGrupo({ grupo, onVolver, onToast, usuario }) {
  const navigate = useNavigate()
  const { publicaciones, setPublicaciones } = useRealtimeGrupoPublicaciones(grupo.id)

  const [miembros, setMiembros] = useState([])
  const [cargandoMiembros, setCargandoMiembros] = useState(true)
  const [mostrarMiembros, setMostrarMiembros] = useState(false)

  const [amigos, setAmigos] = useState([])
  const [mostrarInvitar, setMostrarInvitar] = useState(false)

  const [esMiembro, setEsMiembro] = useState(parseInt(grupo.es_miembro) === 1)
  const [totalMiembros, setTotalMiembros] = useState(grupo.miembros || 0)

  const [nuevoTexto, setNuevoTexto] = useState('')
  const [nuevaImagen, setNuevaImagen] = useState(null)
  const [previewImagen, setPreviewImagen] = useState(null)
  const [publicando, setPublicando] = useState(false)

  const [postConReacciones, setPostConReacciones] = useState(null)
  const [postComentarios, setPostComentarios] = useState(null)
  const [transfiriendo, setTransfiriendo] = useState(false)
  const [eliminandoGrupo, setEliminandoGrupo] = useState(false)

  const cargarMiembros = useCallback(async () => {
    try {
      const data = await getMiembrosGrupo(grupo.id)
      setMiembros(Array.isArray(data) ? data : [])
    } catch (err) {
      console.log('Error cargando miembros:', err)
    } finally {
      setCargandoMiembros(false)
    }
  }, [grupo.id])

  useEffect(() => {
    cargarMiembros()
  }, [cargarMiembros])

  // Admin real del grupo: SIEMPRE según el rol actual en grupo_miembros,
  // nunca según quién lo creó originalmente (si dependiera de eso, tras
  // transferir la administración el creador seguiría viéndose como admin)
  const esRolAdmin = (rol) => (rol || '').toString().trim().toLowerCase() === 'admin'
  const adminMiembro = miembros.find(m => esRolAdmin(m.rol))
  const adminNombre = adminMiembro?.nombre || grupo.creador_nombre || 'Desconocido'
  const esAdmin = adminMiembro
    ? adminMiembro.id === usuario.id
    : grupo.creador_id === usuario.id // fallback solo mientras cargan los miembros

  /* ============================================================
     UNIRSE / SALIR
  ============================================================ */
  const handleUnirse = async () => {
    try {
      const data = await unirseGrupo(grupo.id)
      if (data.message) {
        setEsMiembro(true)
        setTotalMiembros(data.miembros)
        cargarMiembros()
        onToast?.(`Te uniste a ${grupo.nombre} 🎉`, 'success')
      }
    } catch (err) {
      console.log('Error uniendo al grupo:', err)
    }
  }

  const handleSalir = async () => {
    // Si es admin y hay más gente, primero debe transferir la
    // administración (el backend también lo valida; esto solo lo manda
    // directo a la lista de miembros en vez de un error genérico)
    if (esAdmin && miembros.length > 1) {
      onToast?.('Antes de salir, dale la administración a otra persona 👑', 'error')
      setMostrarMiembros(true)
      return
    }

    try {
      const data = await salirGrupo(grupo.id)
      if (data.message) {
        setEsMiembro(false)
        setTotalMiembros(data.miembros)
        onToast?.(`Saliste de ${grupo.nombre}`, 'error')
        onVolver()
      } else if (data.error) {
        onToast?.(data.error, 'error')
      }
    } catch (err) {
      console.log('Error saliendo del grupo:', err)
    }
  }

  /* ============================================================
     TRANSFERIR ADMINISTRACIÓN
  ============================================================ */
  const handleTransferirAdmin = async (miembro) => {
    if (!window.confirm(`¿Hacer a ${miembro.nombre} el nuevo administrador del grupo?`)) return

    setTransfiriendo(true)
    try {
      const data = await transferirAdmin(grupo.id, miembro.id)
      if (data.message) {
        // 🔥 Actualizamos el rol de ambos DE UNA, sin esperar a
        // recargar, para que "esAdmin" cambie ya mismo en este render
        setMiembros(prev => prev.map(m => {
          if (m.id === miembro.id) return { ...m, rol: 'admin' }
          if (m.id === usuario.id) return { ...m, rol: 'miembro' }
          return m
        }))
        onToast?.(`${miembro.nombre} ahora es el administrador 👑`, 'success')
      } else if (data.error) {
        onToast?.(data.error, 'error')
      }
    } catch (err) {
      console.log('Error transfiriendo admin:', err)
    }
    setTransfiriendo(false)
  }

  /* ============================================================
     ELIMINAR GRUPO (solo admin, borra todo permanentemente)
  ============================================================ */
  const handleEliminarGrupo = async () => {
    if (!window.confirm(
      `¿Eliminar "${grupo.nombre}" para siempre? Se borrarán todas sus publicaciones y no se puede deshacer.`
    )) return

    setEliminandoGrupo(true)
    try {
      const data = await eliminarGrupo(grupo.id)
      if (data.message) {
        onToast?.('Grupo eliminado', 'error')
        onVolver()
      } else if (data.error) {
        onToast?.(data.error, 'error')
      }
    } catch (err) {
      console.log('Error eliminando grupo:', err)
    }
    setEliminandoGrupo(false)
  }

  /* ============================================================
     EXPULSAR INTEGRANTE (solo admin)
  ============================================================ */
  const handleExpulsar = async (miembro) => {
    if (!window.confirm(`¿Expulsar a ${miembro.nombre} del grupo?`)) return

    try {
      const data = await eliminarMiembro(grupo.id, miembro.id)
      if (data.message) {
        setMiembros(prev => prev.filter(m => m.id !== miembro.id))
        setTotalMiembros(data.miembros)
        onToast?.(`${miembro.nombre} fue expulsado del grupo`, 'error')
      } else if (data.error) {
        onToast?.(data.error, 'error')
      }
    } catch (err) {
      console.log('Error expulsando miembro:', err)
    }
  }

  /* ============================================================
     AGREGAR AMIGOS (cualquier miembro, no solo el admin)
  ============================================================ */
  const abrirInvitar = async () => {
    setMostrarInvitar(true)
    try {
      const data = await getAmigos()
      const idsMiembros = miembros.map(m => m.id)
      setAmigos(Array.isArray(data) ? data.filter(a => !idsMiembros.includes(a.id)) : [])
    } catch (err) {
      console.log('Error cargando amigos:', err)
    }
  }

  const handleInvitar = async (amigo) => {
    try {
      const data = await invitarAlGrupo(grupo.id, amigo.id)
      if (data.message) {
        setMiembros(prev => [...prev, { ...amigo, rol: 'miembro' }])
        setAmigos(prev => prev.filter(a => a.id !== amigo.id))
        setTotalMiembros(prev => prev + 1)
        onToast?.(`${amigo.nombre} fue agregado al grupo`, 'success')
      } else if (data.error) {
        onToast?.(data.error, 'error')
      }
    } catch (err) {
      console.log('Error invitando amigo:', err)
    }
  }

  /* ============================================================
     PUBLICAR EN EL GRUPO
  ============================================================ */
  const handleImagenChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setNuevaImagen(file)
    setPreviewImagen(URL.createObjectURL(file))
  }

  const handlePublicar = async () => {
    if (!nuevoTexto.trim() && !nuevaImagen) return

    try {
      setPublicando(true)
      let imagen_url = null

      if (nuevaImagen) {
        const subida = await subirArchivo(nuevaImagen)
        imagen_url = subida.url
      }

      await crearPublicacionGrupo(grupo.id, {
        contenido: nuevoTexto.trim(),
        imagen_url,
        tipo: imagen_url ? 'imagen' : 'texto'
      })

      // 🔥 No lo agregamos manualmente aquí: el backend emite
      // 'grupo_publicacion' a todos los del grupo (incluido quien
      // publicó). El hook ya lo inserta con protección contra
      // duplicados. Agregarlo también aquí terminaba duplicando el
      // post con el mismo id y React tronaba con las keys repetidas.
      setNuevoTexto('')
      setNuevaImagen(null)
      setPreviewImagen(null)
    } catch (err) {
      console.log('Error publicando en el grupo:', err)
      onToast?.('No se pudo publicar', 'error')
    } finally {
      setPublicando(false)
    }
  }

  const handleEliminarPost = async (post) => {
    if (!window.confirm('¿Eliminar esta publicación del grupo?')) return

    try {
      await eliminarPublicacionGrupo(grupo.id, post.id)
      setPublicaciones(prev => prev.filter(p => p.id !== post.id))
    } catch (err) {
      console.log('Error eliminando publicación del grupo:', err)
    }
  }

  /* ============================================================
     REACCIONAR (mismas 8 reacciones de siempre)
  ============================================================ */
  const handleReaccionGrupo = async (post, tipo) => {
    try {
      const postActualizado = await reaccionar(post.id, tipo)
      setPublicaciones(prev =>
        prev.map(p => (p.id === post.id ? { ...p, ...postActualizado } : p))
      )
    } catch (err) {
      console.log('Error reaccionando en el grupo:', err)
      onToast?.('No se pudo reaccionar, intenta de nuevo', 'error')
    }
    setPostConReacciones(null)
  }

  return (
    <div style={estilos.wrapper}>
      {/* HEADER */}
      <header style={estilos.header}>
        <button type="button" style={estilos.btnVolver} onClick={onVolver}>← Grupos</button>

        <div style={{ flex: 1 }}>
          <h2 style={{ margin: 0 }}>{grupo.nombre}</h2>
          <div style={estilos.subInfo}>
            <span style={estilos.tagCategoria}>{grupo.categoria}</span>
            <span>👥 {totalMiembros} miembros</span>
            <span>👑 Admin: {adminNombre}</span>
          </div>
        </div>

        {esMiembro ? (
          <button type="button" style={estilos.btnSalir} onClick={handleSalir}>
            Salir del grupo
          </button>
        ) : (
          <button type="button" style={estilos.btnUnirse} onClick={handleUnirse}>
            Unirse
          </button>
        )}
      </header>

      {grupo.descripcion && <p style={estilos.descripcion}>{grupo.descripcion}</p>}

      {/* ACCIONES */}
      {esMiembro && (
        <div style={estilos.acciones}>
          <button type="button" style={estilos.btnAccion} onClick={abrirInvitar}>
            ➕ Agregar amigos
          </button>
          <button
            type="button"
            style={estilos.btnAccion}
            onClick={() => setMostrarMiembros(prev => !prev)}
          >
            👥 Ver miembros
          </button>
          {esAdmin && (
            <button
              type="button"
              style={estilos.btnEliminarGrupo}
              onClick={handleEliminarGrupo}
              disabled={eliminandoGrupo}
            >
              🗑️ {eliminandoGrupo ? 'Eliminando...' : 'Eliminar grupo'}
            </button>
          )}
        </div>
      )}

      {/* DRAWER: MIEMBROS */}
      {mostrarMiembros && (
        <div style={estilos.drawer}>
          <div style={estilos.drawerHeader}>
            <h4 style={{ margin: 0 }}>Miembros ({miembros.length})</h4>
            <button type="button" style={estilos.cerrarDrawer} onClick={() => setMostrarMiembros(false)}>✕</button>
          </div>

          {cargandoMiembros ? (
            <p style={estilos.textoMuted}>Cargando...</p>
          ) : (
            miembros.map(m => (
              <div key={m.id} style={estilos.filaMiembro}>
                <div style={estilos.avatarChico}>
                  {m.avatar
                    ? <img src={m.avatar} alt={m.nombre} style={estilos.avatarImg} />
                    : (m.nombre?.charAt(0) || 'U').toUpperCase()
                  }
                </div>

                <div style={{ flex: 1 }}>
                  <span>{m.nombre}</span>
                  {esRolAdmin(m.rol) && <span style={estilos.badgeAdmin}> 👑 Admin</span>}
                </div>

                {esAdmin && !esRolAdmin(m.rol) && (
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      style={estilos.btnHacerAdmin}
                      onClick={() => handleTransferirAdmin(m)}
                      disabled={transfiriendo}
                    >
                      👑 Hacer admin
                    </button>
                    <button
                      type="button"
                      style={estilos.btnExpulsar}
                      onClick={() => handleExpulsar(m)}
                    >
                      Expulsar
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* DRAWER: INVITAR AMIGOS */}
      {mostrarInvitar && (
        <div style={estilos.drawer}>
          <div style={estilos.drawerHeader}>
            <h4 style={{ margin: 0 }}>Agregar amigos</h4>
            <button type="button" style={estilos.cerrarDrawer} onClick={() => setMostrarInvitar(false)}>✕</button>
          </div>

          {amigos.length === 0 ? (
            <p style={estilos.textoMuted}>No tienes amigos disponibles para agregar</p>
          ) : (
            amigos.map(a => (
              <div key={a.id} style={estilos.filaMiembro}>
                <div style={estilos.avatarChico}>
                  {a.avatar
                    ? <img src={a.avatar} alt={a.nombre} style={estilos.avatarImg} />
                    : (a.nombre?.charAt(0) || 'U').toUpperCase()
                  }
                </div>
                <span style={{ flex: 1 }}>{a.nombre}</span>
                <button type="button" style={estilos.btnAgregar} onClick={() => handleInvitar(a)}>
                  Agregar
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* COMPOSER */}
      {esMiembro && (
        <div style={estilos.composer}>
          <textarea
            placeholder={`Escribe algo en ${grupo.nombre}...`}
            value={nuevoTexto}
            onChange={(e) => setNuevoTexto(e.target.value)}
            rows={2}
            style={estilos.textarea}
          />

          {previewImagen && (
            <img src={previewImagen} alt="preview" style={estilos.previewImg} />
          )}

          <div style={estilos.composerAcciones}>
            <label style={estilos.btnImagen}>
              🖼️ Imagen
              <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImagenChange} />
            </label>

            <button
              type="button"
              style={{ ...estilos.btnPublicar, opacity: publicando ? 0.6 : 1 }}
              onClick={handlePublicar}
              disabled={publicando}
            >
              {publicando ? 'Publicando...' : 'Publicar'}
            </button>
          </div>
        </div>
      )}

      {/* PUBLICACIONES */}
      <div style={estilos.feed}>
        {publicaciones.length === 0 ? (
          <p style={estilos.textoMuted}>Aún no hay publicaciones en este grupo</p>
        ) : (
          publicaciones.map(post => {
            const puedeBorrar = post.usuario_id === usuario.id || esAdmin
            const reaccionActual = post.reaccion?.nombre ? post.reaccion : null

            return (
              <div key={post.id} style={estilos.postCard}>
                <div style={estilos.postHeader}>
                  <div style={estilos.avatarChico}>
                    {post.avatar
                      ? <img src={post.avatar} alt={post.nombre} style={estilos.avatarImg} />
                      : (post.nombre?.charAt(0) || 'U').toUpperCase()
                    }
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600 }}>{post.nombre}</div>
                    <div style={estilos.textoMuted}>{tiempoRelativo(post.creado_at)}</div>
                  </div>

                  {puedeBorrar && (
                    <button type="button" style={estilos.btnBorrarPost} onClick={() => handleEliminarPost(post)}>
                      🗑️
                    </button>
                  )}
                </div>

                {post.contenido && <p style={{ margin: '8px 0' }}>{post.contenido}</p>}

                {post.imagen_url && (
                  <img src={post.imagen_url} alt="publicación" style={estilos.postMedia} />
                )}

                {post.video_url && (
                  <video src={post.video_url} controls style={estilos.postMedia} />
                )}

                {/* 🔒 Solo reaccionar y comentar (sin compartir): lo que
                    se publica en el grupo se queda en el grupo */}
                <div style={estilos.postAcciones}>
                  <div style={{ position: 'relative' }}>
                    <button
                      type="button"
                      style={estilos.btnReaccionPost}
                      onClick={() => setPostConReacciones(prev => (prev === post.id ? null : post.id))}
                    >
                      {reaccionActual
                        ? <img src={REACCIONES.find(r => r.nombre === reaccionActual.nombre)?.img} alt="" style={estilos.reaccionMiniImg} />
                        : <span style={{ fontSize: 18 }}>👍</span>
                      }
                      <span>{post.reacciones_count ?? 0}</span>
                    </button>

                    {postConReacciones === post.id && (
                      <div style={estilos.pickerReacciones}>
                        {REACCIONES.map(r => (
                          <button
                            key={r.nombre}
                            type="button"
                            style={estilos.pickerBtn}
                            title={r.nombre}
                            onClick={() => handleReaccionGrupo(post, r.nombre)}
                          >
                            <img src={r.img} alt={r.nombre} style={estilos.pickerImg} />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    style={estilos.btnReaccionPost}
                    onClick={() => setPostComentarios(post)}
                  >
                    💬 <span>{post.comentarios_count ?? 0}</span>
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      {postComentarios && (
        <ModalComentarios
          post={postComentarios}
          onClose={() => setPostComentarios(null)}
        />
      )}
    </div>
  )
}

const estilos = {
  wrapper: {
    maxWidth: 640,
    margin: '0 auto',
    padding: 16,
    color: 'inherit',
    display: 'flex',
    flexDirection: 'column',
    gap: 12
  },
  header: { display: 'flex', alignItems: 'flex-start', gap: 12 },
  btnVolver: {
    background: 'transparent',
    border: '1px solid currentColor',
    borderRadius: 8,
    padding: '6px 10px',
    cursor: 'pointer',
    color: 'inherit',
    flexShrink: 0
  },
  subInfo: { display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: 13, opacity: 0.8, marginTop: 4 },
  tagCategoria: {
    background: '#3b82f6',
    color: '#fff',
    borderRadius: 20,
    padding: '2px 10px',
    fontSize: 12
  },
  btnUnirse: {
    background: '#22c55e',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    padding: '8px 14px',
    cursor: 'pointer',
    fontWeight: 600,
    flexShrink: 0
  },
  btnSalir: {
    background: 'transparent',
    color: '#ff6b6b',
    border: '1px solid #ff6b6b',
    borderRadius: 8,
    padding: '8px 14px',
    cursor: 'pointer',
    flexShrink: 0
  },
  descripcion: { opacity: 0.85, margin: 0 },
  acciones: { display: 'flex', gap: 10, flexWrap: 'wrap' },
  btnAccion: {
    background: 'rgba(59,130,246,0.15)',
    color: '#3b82f6',
    border: 'none',
    borderRadius: 8,
    padding: '8px 14px',
    cursor: 'pointer',
    fontWeight: 600
  },
  btnEliminarGrupo: {
    background: 'rgba(255,107,107,0.15)',
    color: '#ff6b6b',
    border: 'none',
    borderRadius: 8,
    padding: '8px 14px',
    cursor: 'pointer',
    fontWeight: 600
  },
  drawer: {
    background: 'rgba(0,0,0,0.05)',
    borderRadius: 12,
    padding: 12,
    display: 'flex',
    flexDirection: 'column',
    gap: 8
  },
  drawerHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  cerrarDrawer: { background: 'transparent', border: 'none', fontSize: 16, cursor: 'pointer', color: 'inherit' },
  filaMiembro: { display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0' },
  avatarChico: {
    width: 36,
    height: 36,
    borderRadius: '50%',
    background: '#444',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    overflow: 'hidden',
    flexShrink: 0
  },
  avatarImg: { width: '100%', height: '100%', objectFit: 'cover' },
  badgeAdmin: { fontSize: 12, opacity: 0.8 },
  btnHacerAdmin: {
    background: 'rgba(250,204,21,0.15)',
    color: '#eab308',
    border: '1px solid #eab308',
    borderRadius: 8,
    padding: '4px 10px',
    cursor: 'pointer',
    fontSize: 13,
    whiteSpace: 'nowrap'
  },
  btnExpulsar: {
    background: 'transparent',
    color: '#ff6b6b',
    border: '1px solid #ff6b6b',
    borderRadius: 8,
    padding: '4px 10px',
    cursor: 'pointer',
    fontSize: 13
  },
  btnAgregar: {
    background: '#3b82f6',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    padding: '4px 10px',
    cursor: 'pointer',
    fontSize: 13
  },
  composer: {
    background: 'rgba(0,0,0,0.05)',
    borderRadius: 12,
    padding: 12,
    display: 'flex',
    flexDirection: 'column',
    gap: 8
  },
  textarea: {
    background: 'transparent',
    border: '1px solid rgba(128,128,128,0.4)',
    borderRadius: 8,
    padding: 10,
    resize: 'none',
    fontFamily: 'inherit',
    color: 'inherit'
  },
  previewImg: { width: '100%', maxHeight: 260, objectFit: 'contain', borderRadius: 8, background: '#000' },
  composerAcciones: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  btnImagen: {
    cursor: 'pointer',
    fontSize: 13,
    padding: '6px 10px',
    borderRadius: 8,
    background: 'rgba(128,128,128,0.15)'
  },
  btnPublicar: {
    background: '#3b82f6',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    padding: '8px 16px',
    fontWeight: 600,
    cursor: 'pointer'
  },
  feed: { display: 'flex', flexDirection: 'column', gap: 12 },
  textoMuted: { opacity: 0.6, fontSize: 13 },
  postCard: {
    background: 'rgba(0,0,0,0.05)',
    borderRadius: 12,
    padding: 12
  },
  postHeader: { display: 'flex', alignItems: 'center', gap: 10 },
  btnBorrarPost: {
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    fontSize: 16
  },
  postMedia: {
    width: '100%',
    maxHeight: '60vh',
    objectFit: 'contain',
    borderRadius: 10,
    background: '#000',
    marginTop: 6
  },
  postAcciones: {
    display: 'flex',
    gap: 16,
    marginTop: 10,
    paddingTop: 8,
    borderTop: '1px solid rgba(128,128,128,0.2)'
  },
  btnReaccionPost: {
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    color: 'inherit',
    fontSize: 14,
    display: 'flex',
    alignItems: 'center',
    gap: 6
  },
  reaccionMiniImg: { width: 20, height: 20, borderRadius: '50%' },
  pickerReacciones: {
    position: 'absolute',
    bottom: '120%',
    left: 0,
    display: 'flex',
    gap: 4,
    background: '#1c1c1e',
    padding: 6,
    borderRadius: 20,
    boxShadow: '0 4px 14px rgba(0,0,0,0.3)',
    zIndex: 10
  },
  pickerBtn: {
    border: 'none',
    background: 'transparent',
    cursor: 'pointer',
    padding: 2
  },
  pickerImg: { width: 30, height: 30, borderRadius: '50%' }
}
