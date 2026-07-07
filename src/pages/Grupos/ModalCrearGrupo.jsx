import { useState } from 'react'
import { crearGrupo } from '../../services/api'

const CATEGORIAS = ['General', 'Tecnología', 'Música', 'Arte', 'Gaming', 'Viajes', 'Deportes']

export default function ModalCrearGrupo({ onCerrar, onCreado }) {
  const [nombre, setNombre] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [categoria, setCategoria] = useState('General')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')

  const handleCrear = async () => {
    if (!nombre.trim()) {
      setError('Ponle un nombre al grupo')
      return
    }

    try {
      setEnviando(true)
      setError('')

      const grupo = await crearGrupo({
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),
        categoria
      })

      if (grupo.error) {
        setError(grupo.error)
        return
      }

      onCreado(grupo)
    } catch (err) {
      console.log('Error creando grupo:', err)
      setError('No se pudo crear el grupo, intenta de nuevo')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div style={estilos.overlay} onClick={onCerrar}>
      <div style={estilos.modal} onClick={(e) => e.stopPropagation()}>
        <div style={estilos.header}>
          <h3 style={{ margin: 0 }}>Crear grupo</h3>
          <button type="button" style={estilos.cerrar} onClick={onCerrar}>✕</button>
        </div>

        <input
          type="text"
          placeholder="Nombre del grupo"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          style={estilos.input}
          maxLength={60}
        />

        <textarea
          placeholder="Descripción (opcional)"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          rows={3}
          style={estilos.textarea}
        />

        <select
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
          style={estilos.input}
        >
          {CATEGORIAS.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        {error && <p style={estilos.error}>{error}</p>}

        <button
          type="button"
          style={{
            ...estilos.btnCrear,
            opacity: enviando ? 0.6 : 1,
            cursor: enviando ? 'not-allowed' : 'pointer'
          }}
          onClick={handleCrear}
          disabled={enviando}
        >
          {enviando ? 'Creando...' : 'Crear grupo'}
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
  input: {
    background: '#2c2c2e',
    border: 'none',
    borderRadius: 8,
    color: '#fff',
    padding: 10,
    fontFamily: 'inherit',
    fontSize: 14
  },
  textarea: {
    background: '#2c2c2e',
    border: 'none',
    borderRadius: 8,
    color: '#fff',
    padding: 10,
    resize: 'none',
    fontFamily: 'inherit',
    fontSize: 14
  },
  error: { color: '#ff6b6b', fontSize: 13, margin: 0 },
  btnCrear: {
    background: '#3b82f6',
    color: '#fff',
    border: 'none',
    borderRadius: 10,
    padding: '10px 0',
    fontWeight: 600
  }
}