const BASE_URL = `${import.meta.env.VITE_API_URL}/api`

const getToken = () => localStorage.getItem('token')

const headers = () => ({
  'Content-Type': 'application/json',
  'authorization': getToken()
})

/* ============================================================
AUTH
============================================================ */

export const login = async (email, password) => {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })

  const data = await res.json()

  if (data.token) {
    localStorage.setItem('token', data.token)
    localStorage.setItem('usuario_id', data.usuario.id)
  }

  return data
}

export const eliminarCuenta = (password) =>
  fetch(`${BASE_URL}/auth/eliminar-cuenta`, {
    method: 'DELETE',
    headers: headers(),
    body: JSON.stringify({ password })
  }).then(r => r.json())

export const registro = (nombre, email, password) =>
  fetch(`${BASE_URL}/auth/registro`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nombre, email, password })
  }).then(r => r.json())

export const verificar = (email, codigo) =>
  fetch(`${BASE_URL}/auth/verificar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, codigo })
  }).then(r => r.json())

/* ============================================================
PERFIL
============================================================ */

export const getPerfil = (usuario_id) =>
  fetch(`${BASE_URL}/perfil/${usuario_id}`, { headers: headers() }).then(r => r.json())

export const getPerfilPropio = () =>
  fetch(`${BASE_URL}/perfil/me`, { headers: headers() }).then(r => r.json())

export const actualizarPerfil = (datos) =>
  fetch(`${BASE_URL}/perfil/actualizar`, {
    method: 'PUT',
    headers: headers(),
    body: JSON.stringify(datos)
  }).then(r => r.json())

export const getAmigosDeUsuario = (usuario_id) =>
  fetch(`${BASE_URL}/perfil/${usuario_id}/amigos`, { headers: headers() }).then(r => r.json())

/* ============================================================
PUBLICACIONES
============================================================ */

export const getFeed = (pagina = 1, tipo = null) =>
  fetch(`${BASE_URL}/publicaciones/feed?pagina=${pagina}${tipo ? `&tipo=${tipo}` : ''}`, {
    headers: headers()
  }).then(r => r.json())

export const crearPublicacion = (contenido, mediaUrl, tipo) =>
  fetch(`${BASE_URL}/publicaciones`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ contenido, mediaUrl, tipo })
  }).then(r => r.json())

export const eliminarPublicacion = (id) =>
  fetch(`${BASE_URL}/publicaciones/${id}`, {
    method: 'DELETE',
    headers: headers()
  }).then(r => r.json())

export const getPublicacionesUsuario = (usuario_id) =>
  fetch(`${BASE_URL}/publicaciones/usuario/${usuario_id}`, {
    headers: headers()
  }).then(r => r.json())

/* ============================================================
REACCIONES
============================================================ */

export const reaccionar = (publicacion_id, tipo) =>
  fetch(`${BASE_URL}/reacciones`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ publicacion_id, tipo })
  }).then(r => r.json())

export const getReacciones = (publicacion_id) =>
  fetch(`${BASE_URL}/reacciones/${publicacion_id}`, {
    headers: headers()
  }).then(r => r.json())

/* ============================================================
COMENTARIOS
============================================================ */

export const comentar = (publicacion_id, contenido) =>
  fetch(`${BASE_URL}/comentarios`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ publicacion_id, contenido })
  }).then(r => r.json())

export const getComentarios = (publicacion_id) =>
  fetch(`${BASE_URL}/comentarios/${publicacion_id}`, {
    headers: headers()
  }).then(r => r.json())

export const eliminarComentario = (id) =>
  fetch(`${BASE_URL}/comentarios/${id}`, {
    method: 'DELETE',
    headers: headers()
  }).then(r => r.json())

/* ============================================================
AMIGOS
============================================================ */

export const enviarSolicitud = (receptor_id) =>
  fetch(`${BASE_URL}/amigos/solicitud`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ receptor_id })
  }).then(r => r.json())

export const aceptarSolicitud = (solicitante_id) =>
  fetch(`${BASE_URL}/amigos/aceptar`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ solicitante_id })
  }).then(r => r.json())

export const rechazarSolicitud = (solicitante_id) =>
  fetch(`${BASE_URL}/amigos/rechazar`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ solicitante_id })
  }).then(r => r.json())

export const getAmigos = () =>
  fetch(`${BASE_URL}/amigos/lista`, { headers: headers() }).then(r => r.json())

export const getSolicitudes = () =>
  fetch(`${BASE_URL}/amigos/solicitudes`, { headers: headers() }).then(r => r.json())

export const getSugerencias = () =>
  fetch(`${BASE_URL}/amigos/sugerencias`, { headers: headers() }).then(r => r.json())

export const getEstadoAmistad = (usuario_id) =>
  fetch(`${BASE_URL}/amigos/estado/${usuario_id}`, { headers: headers() }).then(r => r.json())

/* ============================================================
NOTIFICACIONES
============================================================ */

export const getNotificaciones = () =>
  fetch(`${BASE_URL}/notificaciones`, { headers: headers() }).then(r => r.json())

export const marcarLeida = (id) =>
  fetch(`${BASE_URL}/notificaciones/${id}/leer`, {
    method: 'PUT',
    headers: headers()
  }).then(r => r.json())

export const marcarTodasLeidas = () =>
  fetch(`${BASE_URL}/notificaciones/leer/todas`, {
    method: 'PUT',
    headers: headers()
  }).then(r => r.json())

export const actualizarEstadoNoti = (id, estado) =>
  fetch(`${BASE_URL}/notificaciones/${id}/estado`, {
    method: 'PUT',
    headers: headers(),
    body: JSON.stringify({ estado })
  }).then(r => r.json())

/* ============================================================
MENSAJES
============================================================ */

export const enviarMensaje = (receptor_id, contenido, imagen_url = null, publicacion_id = null) =>
  fetch(`${BASE_URL}/mensajes`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ receptor_id, contenido, imagen_url, publicacion_id })
  }).then(r => r.json())

export const getConversacion = (receptor_id) =>
  fetch(`${BASE_URL}/mensajes/${receptor_id}`, { headers: headers() }).then(r => r.json())

export const getChats = () =>
  fetch(`${BASE_URL}/mensajes/chats`, { headers: headers() }).then(r => r.json())

export const marcarLeido = (emisor_id) =>
  fetch(`${BASE_URL}/mensajes/${emisor_id}/leido`, {
    method: 'PUT',
    headers: headers()
  }).then(r => r.json())

/* ============================================================
UPLOAD — CORREGIDO
============================================================ */

export const subirArchivo = async (archivo) => {
  const formData = new FormData()
  formData.append('archivo', archivo)

  const res = await fetch(`${BASE_URL}/upload/publicacion`, {
    method: 'POST',
    headers: {
      'authorization': getToken() // NO agregar Content-Type
    },
    body: formData
  })

  return res.json()
}

export const subirAvatar = async (archivo) => {
  const formData = new FormData()
  formData.append('archivo', archivo)

  const res = await fetch(`${BASE_URL}/upload/avatar`, {
    method: 'POST',
    headers: {
      'authorization': getToken()
    },
    body: formData
  })

  return res.json()
}

export const subirMensaje = async (archivo) => {
  const formData = new FormData()
  formData.append('archivo', archivo)

  const res = await fetch(`${BASE_URL}/upload/mensaje`, {
    method: 'POST',
    headers: {
      'authorization': getToken()
    },
    body: formData
  })

  return res.json()
}

/* ============================================================
GRUPOS
============================================================ */

export const getGrupos = () =>
  fetch(`${BASE_URL}/grupos`, { headers: headers() }).then(r => r.json())

export const crearGrupo = (datos) =>
  fetch(`${BASE_URL}/grupos`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(datos)
  }).then(r => r.json())

export const actualizarGrupo = (id, datos) =>
  fetch(`${BASE_URL}/grupos/${id}`, {
    method: 'PUT',
    headers: headers(),
    body: JSON.stringify(datos)
  }).then(r => r.json())

export const unirseGrupo = (id) =>
  fetch(`${BASE_URL}/grupos/${id}/unirse`, {
    method: 'POST',
    headers: headers()
  }).then(r => r.json())

export const salirGrupo = (id) =>
  fetch(`${BASE_URL}/grupos/${id}/salir`, {
    method: 'POST',
    headers: headers()
  }).then(r => r.json())

export const getMiembrosGrupo = (id) =>
  fetch(`${BASE_URL}/grupos/${id}/miembros`, { headers: headers() }).then(r => r.json())

export const eliminarMiembro = (id, usuarioId) =>
  fetch(`${BASE_URL}/grupos/${id}/miembros/${usuarioId}`, {
    method: 'DELETE',
    headers: headers()
  }).then(r => r.json())

export const transferirAdmin = (id, usuarioId) =>
  fetch(`${BASE_URL}/grupos/${id}/miembros/${usuarioId}/admin`, {
    method: 'PUT',
    headers: headers()
  }).then(r => r.json())

export const eliminarGrupo = (id) =>
  fetch(`${BASE_URL}/grupos/${id}`, {
    method: 'DELETE',
    headers: headers()
  }).then(r => r.json())

export const invitarAlGrupo = (id, usuario_id) =>
  fetch(`${BASE_URL}/grupos/${id}/invitar`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ usuario_id })
  }).then(r => r.json())

export const getPublicacionesGrupo = (id) =>
  fetch(`${BASE_URL}/grupos/${id}/publicaciones`, { headers: headers() }).then(r => r.json())

export const crearPublicacionGrupo = (id, datos) =>
  fetch(`${BASE_URL}/grupos/${id}/publicaciones`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(datos)
  }).then(r => r.json())

export const eliminarPublicacionGrupo = (id, pubId) =>
  fetch(`${BASE_URL}/grupos/${id}/publicaciones/${pubId}`, {
    method: 'DELETE',
    headers: headers()
  }).then(r => r.json())

/* ============================================================
COMPARTIR
============================================================ */

export const compartirPorMensaje = (publicacion_id, receptor_id) =>
  fetch(`${BASE_URL}/compartir/mensaje`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ publicacion_id, receptor_id })
  }).then(r => r.json())

export const compartirEnGrupo = (publicacion_id, grupo_id) =>
  fetch(`${BASE_URL}/compartir/grupo`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ publicacion_id, grupo_id })
  }).then(r => r.json())

export const getCompartidos = (publicacion_id) =>
  fetch(`${BASE_URL}/compartir/${publicacion_id}`, {
    headers: headers()
  }).then(r => r.json())

/* ============================================================
VIDEOS
============================================================ */

export const crearVideo = (datos) =>
  fetch(`${BASE_URL}/videos`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(datos)
  }).then(r => r.json())

export const getVideosFeed = (pagina = 1) =>
  fetch(`${BASE_URL}/videos/feed?pagina=${pagina}`, {
    headers: headers()
  }).then(r => r.json())

export const getVideoById = (id) =>
  fetch(`${BASE_URL}/videos/${id}`, {
    headers: headers()
  }).then(r => r.json())

export const eliminarVideo = (id) =>
  fetch(`${BASE_URL}/videos/${id}`, {
    method: 'DELETE',
    headers: headers()
  }).then(r => r.json())

/* ============================================================
LOGROS
============================================================ */

export const getLogros = () =>
  fetch(`${BASE_URL}/logros`, { headers: headers() }).then(r => r.json())

/* ============================================================
MODERACIÓN
============================================================ */

export const reportarPublicacion = (publicacion_id, motivo) =>
  fetch(`${BASE_URL}/moderacion/reportar`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ publicacion_id, motivo })
  }).then(r => r.json())

export const getReportesPendientes = () =>
  fetch(`${BASE_URL}/moderacion`, { headers: headers() }).then(r => r.json())

export const getContadorReportes = () =>
  fetch(`${BASE_URL}/moderacion/contador`, { headers: headers() }).then(r => r.json())

export const suspenderCuenta = (usuario_id) =>
  fetch(`${BASE_URL}/moderacion/${usuario_id}/suspender`, {
    method: 'PUT',
    headers: headers()
  }).then(r => r.json())

export const reactivarCuenta = (usuario_id) =>
  fetch(`${BASE_URL}/moderacion/${usuario_id}/reactivar`, {
    method: 'PUT',
    headers: headers()
  }).then(r => r.json())

export const eliminarCuentaModerada = (usuario_id) =>
  fetch(`${BASE_URL}/moderacion/${usuario_id}`, {
    method: 'DELETE',
    headers: headers()
  }).then(r => r.json())

export const ignorarReporte = (reporte_id) =>
  fetch(`${BASE_URL}/moderacion/reporte/${reporte_id}/ignorar`, {
    method: 'PUT',
    headers: headers()
  }).then(r => r.json())
