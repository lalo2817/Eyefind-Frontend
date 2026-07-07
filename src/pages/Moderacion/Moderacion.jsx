import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTheme } from '../../context/ThemeContext'
import { getReportesPendientes, suspenderCuenta, eliminarCuentaModerada, ignorarReporte } from '../../services/api'
import './Moderacion.css'

export default function Moderacion() {
  const navigate = useNavigate()
  const { darkMode } = useTheme()
  const [reportes, setReportes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [procesando, setProcesando] = useState(null)

  const cargar = async () => {
    try {
      const data = await getReportesPendientes()
      if (Array.isArray(data)) setReportes(data)
      else if (data.error) alert(data.error)
    } catch (err) {
      console.log('Error cargando reportes:', err)
    }
    setCargando(false)
  }

  useEffect(() => { cargar() }, [])

  const handleSuspender = async (reporte) => {
    if (!window.confirm(`¿Suspender la cuenta de ${reporte.reportado_nombre} por 3 días?`)) return
    setProcesando(reporte.id)
    try {
      await suspenderCuenta(reporte.reportado_id)
      setReportes(prev => prev.filter(r => r.id !== reporte.id))
    } catch (err) {
      console.log('Error:', err)
    }
    setProcesando(null)
  }

  const handleEliminar = async (reporte) => {
    if (!window.confirm(`¿ELIMINAR definitivamente la cuenta de ${reporte.reportado_nombre}? No se puede deshacer.`)) return
    setProcesando(reporte.id)
    try {
      await eliminarCuentaModerada(reporte.reportado_id)
      setReportes(prev => prev.filter(r => r.id !== reporte.id))
    } catch (err) {
      console.log('Error:', err)
    }
    setProcesando(null)
  }

  const handleIgnorar = async (reporte) => {
    setProcesando(reporte.id)
    try {
      await ignorarReporte(reporte.id)
      setReportes(prev => prev.filter(r => r.id !== reporte.id))
    } catch (err) {
      console.log('Error ignorando reporte:', err)
    }
    setProcesando(null)
  }

  return (
    <div className="mod-wrapper" data-theme={darkMode ? 'dark' : 'light'}>
      <div className="mod-container">

        <header className="mod-header">
          <button className="mod-btn-volver" onClick={() => navigate('/configuracion')}>←</button>
          <div className="mod-header-icon">🛡️</div>
          <h1 className="mod-titulo">Moderación</h1>
        </header>

        {cargando ? (
          <p className="mod-vacio">Cargando reportes...</p>
        ) : reportes.length === 0 ? (
          <div className="mod-vacio-box">
            <span className="mod-vacio-emoji">✅</span>
            <p className="mod-vacio">No hay reportes pendientes</p>
          </div>
        ) : (
          <div className="mod-lista">
            {reportes.map(r => (
              <div key={r.id} className="mod-card">
                <div className="mod-card-header">
                  <div
                    className="mod-avatar"
                    onClick={() => navigate(`/perfil/${r.reportado_id}`)}
                    title="Ver perfil (estalkear)"
                  >
                    {r.reportado_avatar
                      ? <img src={r.reportado_avatar} alt="" />
                      : r.reportado_nombre?.charAt(0).toUpperCase()
                    }
                  </div>
                  <div className="mod-card-info">
                    <div
                      className="mod-nombre-reportado"
                      onClick={() => navigate(`/perfil/${r.reportado_id}`)}
                    >
                      {r.reportado_nombre}
                      {r.bloqueado && <span className="mod-tag-suspendido">SUSPENDIDO</span>}
                    </div>
                    <div className="mod-meta">
                      Reportado por {r.reportante_nombre || 'alguien'} · {new Date(r.creado_at).toLocaleString()}
                    </div>
                  </div>
                </div>

                <p className="mod-motivo">📋 {r.motivo}</p>

                {(r.imagen_url || r.video_url || r.publicacion_contenido) && (
                  <div className="mod-preview">
                    {r.imagen_url && <img src={r.imagen_url} className="mod-preview-media" alt="" />}
                    {r.video_url && <video src={r.video_url} controls className="mod-preview-media" />}
                    {r.publicacion_contenido && <p className="mod-preview-texto">{r.publicacion_contenido}</p>}
                  </div>
                )}

                <div className="mod-acciones">
                  <button
                    className="mod-btn mod-btn-ver"
                    onClick={() => navigate(`/perfil/${r.reportado_id}`)}
                  >
                    🔍 Ver perfil
                  </button>
                  <button
                    className="mod-btn mod-btn-ignorar"
                    onClick={() => handleIgnorar(r)}
                    disabled={procesando === r.id}
                  >
                    Ignorar
                  </button>
                  <button
                    className="mod-btn mod-btn-suspender"
                    onClick={() => handleSuspender(r)}
                    disabled={procesando === r.id}
                  >
                    ⚠️ Suspender 3 días
                  </button>
                  <button
                    className="mod-btn mod-btn-eliminar"
                    onClick={() => handleEliminar(r)}
                    disabled={procesando === r.id}
                  >
                    🗑️ Eliminar cuenta
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
