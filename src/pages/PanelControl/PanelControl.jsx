import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getPerfilPropio, eliminarCuenta } from '../../services/api'
import './PanelControl.css'

export default function PanelControl() {
  const navigate = useNavigate()
  const [cuenta, setCuenta] = useState(null)
  const [cargando, setCargando] = useState(true)

  const [mostrarConfirmar, setMostrarConfirmar] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [eliminando, setEliminando] = useState(false)

  useEffect(() => {
    getPerfilPropio()
      .then(data => setCuenta(data))
      .catch(err => console.log('Error cargando cuenta:', err))
      .finally(() => setCargando(false))
  }, [])

  const fechaCreacion = cuenta?.creado_at
    ? new Date(cuenta.creado_at).toLocaleDateString('es-VE', {
        day: 'numeric', month: 'long', year: 'numeric'
      })
    : '—'

  const handleEliminarCuenta = async () => {
    if (!password) {
      setError('Escribe tu contraseña para confirmar')
      return
    }

    setEliminando(true)
    setError('')
    try {
      const data = await eliminarCuenta(password)
      if (data.message) {
        localStorage.removeItem('token')
        localStorage.removeItem('usuario')
        localStorage.removeItem('usuario_id')
        navigate('/login')
      } else if (data.error) {
        setError(data.error)
      }
    } catch (err) {
      console.log('Error eliminando cuenta:', err)
      setError('Algo salió mal, intenta de nuevo')
    }
    setEliminando(false)
  }

  return (
    <div className="panel-wrapper">
      <div className="panel-container">

        <header className="panel-header">
          <button className="panel-volver" onClick={() => navigate('/configuracion')}>←</button>
          <h1>Panel de control</h1>
        </header>

        {cargando ? (
          <p className="panel-cargando">Cargando...</p>
        ) : (
          <>
            <section className="panel-seccion">
              <h3>Información de la cuenta</h3>

              <div className="panel-dato">
                <span className="panel-label">Nombre</span>
                <span className="panel-valor">{cuenta?.nombre}</span>
              </div>

              <div className="panel-dato">
                <span className="panel-label">Correo</span>
                <span className="panel-valor">{cuenta?.email}</span>
              </div>

              <div className="panel-dato">
                <span className="panel-label">Cuenta creada</span>
                <span className="panel-valor">{fechaCreacion}</span>
              </div>
            </section>

            <section className="panel-seccion panel-peligro">
              <h3>Zona de peligro</h3>
              <p className="panel-aviso">
                Al eliminar tu cuenta se borrarán tus publicaciones, amistades y
                membresías de grupo de forma permanente. Esta acción no se puede
                deshacer.
              </p>

              {!mostrarConfirmar ? (
                <button className="btn-eliminar-cuenta" onClick={() => setMostrarConfirmar(true)}>
                  🗑️ Eliminar mi cuenta
                </button>
              ) : (
                <div className="panel-confirmar">
                  <p>Escribe tu contraseña para confirmar:</p>
                  <input
                    type="password"
                    placeholder="Contraseña"
                    value={password}
                    onChange={e => { setPassword(e.target.value); setError('') }}
                    className="panel-input"
                  />
                  {error && <p className="panel-error">{error}</p>}
                  <div className="panel-confirmar-btns">
                    <button
                      className="btn-cancelar"
                      onClick={() => { setMostrarConfirmar(false); setPassword(''); setError('') }}
                    >
                      Cancelar
                    </button>
                    <button
                      className="btn-confirmar-eliminar"
                      onClick={handleEliminarCuenta}
                      disabled={eliminando}
                    >
                      {eliminando ? 'Eliminando...' : 'Sí, eliminar mi cuenta'}
                    </button>
                  </div>
                </div>
              )}
            </section>
          </>
        )}

      </div>
    </div>
  )
}
