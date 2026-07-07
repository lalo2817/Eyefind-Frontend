import { useState } from 'react'
import { subirArchivo, crearVideo } from '../../services/api'

export default function ModalPublicar({ onCerrar, onPublicado }) {
  const [archivo, setArchivo] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [contenido, setContenido] = useState('')
  const [subiendo, setSubiendo] = useState(false)
  const [error, setError] = useState('')

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (!file) return

    if (!file.type.startsWith('video')) {
      setError('Solo se permiten archivos de video')
      return
    }

    setError('')
    setArchivo(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  const handlePublicar = async () => {
    if (!archivo) return

    try {
      setSubiendo(true)
      setError('')

      // 1) Subir el archivo a Supabase (mismo endpoint que usan las publicaciones normales)
      const subido = await subirArchivo(archivo)

      // 2) Crear la publicación de tipo video
      const video = await crearVideo({
        contenido: contenido.trim(),
        video_url: subido.url
      })

      onPublicado(video)
      onCerrar()
    } catch (err) {
      console.log('Error publicando video:', err)
      setError('No se pudo publicar el video, intenta de nuevo')
    } finally {
      setSubiendo(false)
    }
  }

  return (
    <div style={estilos.overlay} onClick={onCerrar}>
      <div style={estilos.modal} onClick={(e) => e.stopPropagation()}>
        <div style={estilos.header}>
          <h3 style={{ margin: 0 }}>Publicar video</h3>
          <button type="button" style={estilos.cerrar} onClick={onCerrar}>✕</button>
        </div>

        {previewUrl ? (
          <video src={previewUrl} controls style={estilos.preview} />
        ) : (
          <label style={estilos.selector}>
            📹 Toca para seleccionar un video
            <input
              type="file"
              accept="video/*"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
          </label>
        )}

        <textarea
          placeholder="Escribe una descripción..."
          value={contenido}
          onChange={(e) => setContenido(e.target.value)}
          rows={2}
          style={estilos.textarea}
        />

        {error && <p style={estilos.error}>{error}</p>}

        <button
          type="button"
          style={{
            ...estilos.btnPublicar,
            opacity: !archivo || subiendo ? 0.6 : 1,
            cursor: !archivo || subiendo ? 'not-allowed' : 'pointer'
          }}
          onClick={handlePublicar}
          disabled={!archivo || subiendo}
        >
          {subiendo ? 'Publicando...' : 'Publicar'}
        </button>
      </div>
    </div>
  )
}

const estilos = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000
  },
  modal: {
    background: '#1c1c1e',
    color: '#fff',
    borderRadius: 16,
    padding: 20,
    width: '90%',
    maxWidth: 420,
    display: 'flex',
    flexDirection: 'column',
    gap: 12
  },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  cerrar: { background: 'transparent', border: 'none', color: '#fff', fontSize: 18, cursor: 'pointer' },
  selector: {
    border: '2px dashed #555',
    borderRadius: 12,
    padding: '30px 10px',
    textAlign: 'center',
    cursor: 'pointer',
    color: '#ccc'
  },
  preview: { width: '100%', maxHeight: 320, borderRadius: 12, background: '#000' },
  textarea: {
    background: '#2c2c2e',
    border: 'none',
    borderRadius: 8,
    color: '#fff',
    padding: 10,
    resize: 'none',
    fontFamily: 'inherit'
  },
  error: { color: '#ff6b6b', fontSize: 13, margin: 0 },
  btnPublicar: {
    background: '#3b82f6',
    color: '#fff',
    border: 'none',
    borderRadius: 10,
    padding: '10px 0',
    fontWeight: 600
  }
}