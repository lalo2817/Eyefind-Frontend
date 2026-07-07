import { useState, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { subirAvatar, actualizarPerfil } from '../../services/api'
import './Onboarding.css'

const SEXOS = ['Masculino', 'Femenino', 'No binario', 'Prefiero no decir']

export default function Onboarding() {
  const navigate = useNavigate()
  const location = useLocation()

  const nombre = location.state?.nombre || 'Usuario'
  const emailFromState = location.state?.email || ''
  const fotoGoogle = location.state?.fotoGoogle || null
  const esGoogle = location.state?.esGoogle || false

  // Ahora AMBOS flujos piden foto + sexo/fecha. Solo cambia el paso final:
  // correo -> verificar código, google -> ya está logueado, se guarda directo
  const TOTAL_PASOS = esGoogle ? 3 : 4

  const [step, setStep] = useState(1)
  const [fotoPreview, setFotoPreview] = useState(fotoGoogle)
  const [fotoArchivo, setFotoArchivo] = useState(null)
  const [usaMascota, setUsaMascota] = useState(!fotoGoogle)
  const [fechaNacimiento, setFechaNacimiento] = useState('')
  const [sexo, setSexo] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [rayos, setRayos] = useState(false)
  const fileRef = useRef(null)

  const progresoPct = ((step - 1) / (TOTAL_PASOS - 1)) * 100

  const dispararRayos = () => {
    setRayos(true)
    setTimeout(() => setRayos(false), 600)
  }

  const handleFotoChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setFotoArchivo(file)
    setUsaMascota(false)
    const reader = new FileReader()
    reader.onload = (ev) => setFotoPreview(ev.target.result)
    reader.readAsDataURL(file)
  }

  const siguiente = async () => {
    setError('')

    // PASO 1 - Foto (opcional, igual para ambos flujos)
    if (step === 1) {
      dispararRayos()
      setStep(2)
      return
    }

    // PASO 2 - Sexo y fecha (igual para ambos flujos)
    if (step === 2) {
      if (!fechaNacimiento || !sexo) {
        setError('Por favor completa todos los campos')
        return
      }
      dispararRayos()
      setStep(3)
      return
    }

    if (!esGoogle) {
      // PASO 3 (correo) = confirmar y pasar a verificar
      if (step === 3) {
        setLoading(true)
        try {
          // ⚠️ IMPORTANTE: en este punto el usuario TODAVÍA NO TIENE
          // TOKEN (eso solo llega después de verificar el código), así
          // que llamar subirAvatar() aquí siempre iba a dar 401
          // Unauthorized. Por eso NO subimos la foto todavía.
          //
          // En vez de eso, guardamos sexo/fecha en localStorage (son
          // datos simples) y mandamos el ARCHIVO de la foto tal cual
          // por el estado de navegación de React Router, que sí
          // sobrevive el salto a /verificar porque es navegación
          // interna de la SPA (sin recargar la página). Ahí, una vez
          // ya exista el token, recién se sube la foto de verdad.
          localStorage.setItem('onboarding', JSON.stringify({
            fecha_nacimiento: fechaNacimiento,
            sexo
          }))
          dispararRayos()
          navigate('/verificar', {
            state: { email: emailFromState, fotoPendiente: fotoArchivo || null }
          })
        } catch {
          setError('Algo salió mal, intenta de nuevo')
        }
        setLoading(false)
        return
      }
    } else {
      // PASO 3 (Google) = ya está logueado, se guarda todo de una vez
      if (step === 3) {
        setLoading(true)
        try {
          let avatarUrl = fotoGoogle

          if (fotoArchivo) {
            const result = await subirAvatar(fotoArchivo)
            avatarUrl = result.url || fotoGoogle
          }

          const data = await actualizarPerfil({
            avatar: avatarUrl,
            fecha_nacimiento: fechaNacimiento,
            sexo
          })

          if (data.usuario) {
            const u = JSON.parse(localStorage.getItem('usuario') || '{}')
            localStorage.setItem('usuario', JSON.stringify({ ...u, ...data.usuario }))
          }

          dispararRayos()
          navigate('/amigos-sugerencias')
        } catch {
          setError('Error al guardar tus datos')
        }
        setLoading(false)
        return
      }
    }
  }

  return (
    <div className="ob-container">

      {/* Barra de progreso */}
      <div className="ob-progress-bar">
        <div className="ob-progress-fill" style={{ width: `${progresoPct}%` }} />
      </div>

      {/* Rayos */}
      {rayos && (
        <div className="ob-rayos">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="rayo" style={{ '--i': i }} />
          ))}
        </div>
      )}

      <div className="ob-card">

        {/* PASO 1 - Foto */}
        {step === 1 && (
          <div className="ob-step ob-step-foto">
            <h1 className="ob-titulo">
              ¡Hola, <span className="ob-nombre">{nombre}</span>!
            </h1>
            <p className="ob-sub">Elige una foto de perfil para que todos te reconozcan</p>

            <div className="ob-avatar-wrapper">
              {usaMascota || !fotoPreview ? (
                <div className="ob-avatar ob-avatar-inicial">
                  {nombre?.charAt(0).toUpperCase() || 'U'}
                </div>
              ) : (
                <img src={fotoPreview} alt="Foto" className="ob-avatar ob-avatar-img" />
              )}
              {usaMascota && <span className="ob-avatar-badge">Foto por defecto</span>}
            </div>

            <div className="ob-foto-btns">
              <button className="btn-primary" onClick={() => fileRef.current.click()}>
                📷 Elegir foto de galería
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleFotoChange}
              />
              {!usaMascota && fotoPreview && (
                <button className="btn-secondary" onClick={() => { setFotoArchivo(null); setFotoPreview(null); setUsaMascota(true) }}>
                  Usar foto por defecto
                </button>
              )}
            </div>

            <button className="btn-next" onClick={siguiente}>
              Continuar →
            </button>
            <p className="skip-link" onClick={siguiente}>Omitir por ahora</p>
          </div>
        )}

        {/* PASO 2 - Sexo y fecha (igual para correo y Google) */}
        {step === 2 && (
          <div className="ob-step">
            <div className="ob-step-num">02</div>
            <h2 className="ob-titulo">Cuéntanos sobre ti</h2>
            <p className="ob-sub">Necesitamos algunos datos para personalizar tu experiencia</p>

            <div className="ob-input-group">
              <input
                type="date"
                value={fechaNacimiento}
                onChange={e => { setFechaNacimiento(e.target.value); setError('') }}
                max={new Date().toISOString().split('T')[0]}
                className="ob-input"
              />
            </div>
            <p className="field-label">Fecha de nacimiento</p>

            <div className="ob-sexo-grid">
              {SEXOS.map(s => (
                <button
                  key={s}
                  className={`ob-sexo-btn ${sexo === s ? 'selected' : ''}`}
                  onClick={() => { setSexo(s); setError('') }}
                >
                  {s}
                </button>
              ))}
            </div>

            {error && <p className="ob-error">{error}</p>}
            <button className="btn-next" onClick={siguiente}>Continuar →</button>
          </div>
        )}

        {/* PASO 3 Google - Confirmar y guardar directo */}
        {step === 3 && esGoogle && (
          <div className="ob-step">
            <div className="ob-step-num">03</div>
            <h2 className="ob-titulo">¡Todo listo! 🎉</h2>
            <p className="ob-sub">Tu cuenta de Google está conectada. Ahora puedes empezar a conectar con personas.</p>
            {error && <p className="ob-error">{error}</p>}
            <button className="btn-next" onClick={siguiente} disabled={loading}>
              {loading ? 'Guardando...' : 'Ir a Eyefind 🚀'}
            </button>
          </div>
        )}

        {/* PASO 3 - Verificar código (correo) */}
        {step === 3 && !esGoogle && (
          <div className="ob-step">
            <div className="ob-step-num">03</div>
            <h2 className="ob-titulo">Casi listo 📧</h2>
            <p className="ob-sub">
              Te enviamos un código de verificación a <strong>{emailFromState}</strong>.
              Revisa tu correo para activar tu cuenta.
            </p>
            {error && <p className="ob-error">{error}</p>}
            <button className="btn-next" onClick={siguiente} disabled={loading}>
              {loading ? 'Guardando...' : 'Ir a verificar →'}
            </button>
          </div>
        )}

      </div>
    </div>
  )
}