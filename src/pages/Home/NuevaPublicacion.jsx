import { useState } from 'react'
import { crearPublicacion, subirArchivo } from '../../services/api'

export default function NuevaPublicacion() {
  const usuario = JSON.parse(localStorage.getItem('usuario') || '{}')

  const [contenido, setContenido] = useState('')
  const [archivo, setArchivo] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [subiendo, setSubiendo] = useState(false)

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (!file) return

    setArchivo(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  const handleRemoveMedia = () => {
    setArchivo(null)
    setPreviewUrl(null)
  }

  const handlePublicar = async () => {
    if (!contenido.trim() && !archivo) return

    try {
      setSubiendo(true)

      let mediaUrl = null
      let tipo = 'texto'

      // ⭐ CORREGIDO: NO crear FormData aquí
      if (archivo) {
        const res = await subirArchivo(archivo) // ✔ SOLO enviar el archivo
        mediaUrl = res.url

        if (archivo.type.startsWith('image')) tipo = 'imagen'
        else if (archivo.type.startsWith('video')) tipo = 'video'
      }

      await crearPublicacion(contenido.trim(), mediaUrl, tipo)

      setContenido('')
      setArchivo(null)
      setPreviewUrl(null)
    } catch (err) {
      console.log('Error publicando:', err)
    } finally {
      setSubiendo(false)
    }
  }

  return (
    <div className="nueva-pub">
      <div className="np-header">
        <div className="np-avatar">
          {usuario.avatar ? (
            <img src={usuario.avatar} alt="yo" />
          ) : (
            (usuario.nombre?.charAt(0) || 'U').toUpperCase()
          )}
        </div>

        <textarea
          className="np-input"
          rows={2}
          placeholder="¿Qué estás pensando?"
          value={contenido}
          onChange={e => setContenido(e.target.value)}
        />
      </div>

      {previewUrl && (
        <div className="np-preview">
          {archivo.type.startsWith('image') ? (
            <img src={previewUrl} alt="preview" className="np-media" />
          ) : (
            <video src={previewUrl} className="np-media" controls />
          )}

          <button
            className="np-remove"
            type="button"
            onClick={handleRemoveMedia}
          >
            ✕
          </button>
        </div>
      )}

      <div className="np-footer">
        <label className="np-btn-media">
          Seleccionar archivo
          <input
            type="file"
            accept="image/*,video/*"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
        </label>

        <button
          className="np-btn-pub"
          type="button"
          onClick={handlePublicar}
          disabled={subiendo || (!contenido.trim() && !archivo)}
        >
          {subiendo ? 'Publicando...' : 'Publicar'}
        </button>
      </div>
    </div>
  )
}
