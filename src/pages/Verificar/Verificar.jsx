import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { actualizarPerfil, subirAvatar } from '../../services/api'
import './Verificar.css'

export default function Verificar() {
  const navigate = useNavigate()
  const location = useLocation()
  const email = location.state?.email || 'tu correo'
  const fotoPendiente = location.state?.fotoPendiente || null

  const [codigo, setCodigo] = useState(['', '', '', '', '', ''])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const inputsRef = useRef([])
  const canvasRef = useRef(null)
  const mouseRef = useRef({ x: -999, y: -999 })
  const particlesRef = useRef([])
  const animRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const total = 120
    particlesRef.current = Array.from({ length: total }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      ox: 0, oy: 0,
      size: Math.random() * 2.5 + 0.5,
      speed: Math.random() * 0.4 + 0.1,
      opacity: Math.random() * 0.7 + 0.3,
      twinkle: Math.random() * Math.PI * 2,
    }))
    particlesRef.current.forEach(p => { p.ox = p.x; p.oy = p.y })

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const mouse = mouseRef.current
      const repelRadius = 120
      const repelForce = 6

      particlesRef.current.forEach(p => {
        p.twinkle += 0.03
        const alpha = p.opacity * (0.6 + 0.4 * Math.sin(p.twinkle))
        const dx = p.x - mouse.x
        const dy = p.y - mouse.y
        const dist = Math.sqrt(dx * dx + dy * dy)

        if (dist < repelRadius) {
          const force = (repelRadius - dist) / repelRadius
          p.x += (dx / dist) * force * repelForce
          p.y += (dy / dist) * force * repelForce
        } else {
          p.x += (p.ox - p.x) * 0.04
          p.y += (p.oy - p.y) * 0.04
        }

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(0, 210, 255, ${alpha})`
        ctx.shadowBlur = 6
        ctx.shadowColor = '#00d2ff'
        ctx.fill()

        particlesRef.current.forEach(p2 => {
          const d = Math.sqrt((p.x - p2.x) ** 2 + (p.y - p2.y) ** 2)
          if (d < 80) {
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(p2.x, p2.y)
            ctx.strokeStyle = `rgba(0, 210, 255, ${0.08 * (1 - d / 80)})`
            ctx.lineWidth = 0.5
            ctx.stroke()
          }
        })
      })

      animRef.current = requestAnimationFrame(draw)
    }

    draw()

    const onMove = (e) => {
      const touch = e.touches?.[0]
      mouseRef.current = {
        x: touch ? touch.clientX : e.clientX,
        y: touch ? touch.clientY : e.clientY,
      }
    }
    const onLeave = () => { mouseRef.current = { x: -999, y: -999 } }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('touchmove', onMove, { passive: true })
    window.addEventListener('mouseleave', onLeave)

    return () => {
      cancelAnimationFrame(animRef.current)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  const handleChange = (val, idx) => {
    if (!/^\d?$/.test(val)) return
    const nuevo = [...codigo]
    nuevo[idx] = val
    setCodigo(nuevo)
    setError('')
    if (val && idx < 5) inputsRef.current[idx + 1]?.focus()
  }

  const handleKeyDown = (e, idx) => {
    if (e.key === 'Backspace' && !codigo[idx] && idx > 0) {
      inputsRef.current[idx - 1]?.focus()
    }
  }

  const handlePaste = (e) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (text.length === 6) {
      setCodigo(text.split(''))
      inputsRef.current[5]?.focus()
    }
    e.preventDefault()
  }

  const handleSubmit = async () => {
    const codigoCompleto = codigo.join('')
    if (codigoCompleto.length < 6) {
      setError('Ingresa los 6 dígitos del código')
      return
    }
    setLoading(true)
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/verificar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, codigo: codigoCompleto })
      })
      const data = await res.json()
      if (data.token) {
        localStorage.setItem('token', data.token)
        localStorage.setItem('usuario', JSON.stringify(data.usuario || { email }))

        // 🔥 Recién AHORA existe un token válido, así que es el momento
        // correcto de subir la foto (si eligió una en el Onboarding) y
        // guardar sexo/fecha de nacimiento que quedaron esperando en
        // localStorage. Antes de esto no se podía: subirAvatar y
        // actualizarPerfil requieren sesión iniciada.
        const onboarding = JSON.parse(localStorage.getItem('onboarding') || 'null')

        if (onboarding || fotoPendiente) {
          try {
            let avatarUrl = null

            if (fotoPendiente) {
              const subida = await subirAvatar(fotoPendiente)
              avatarUrl = subida.url || null
            }

            const perfilActualizado = await actualizarPerfil({
              ...onboarding,
              avatar: avatarUrl
            })

            if (perfilActualizado.usuario) {
              const u = JSON.parse(localStorage.getItem('usuario') || '{}')
              localStorage.setItem('usuario', JSON.stringify({ ...u, ...perfilActualizado.usuario }))
            }
          } catch (err) {
            console.log('Error aplicando datos de onboarding:', err)
          }
          localStorage.removeItem('onboarding')
        }

        navigate('/amigos-sugerencias')
      } else {
        setError(data.error || 'Código incorrecto')
      }
    } catch {
      setError('Error al conectar con el servidor')
    }
    setLoading(false)
  }

  return (
    <div className="ver-wrapper">
      <canvas ref={canvasRef} className="ver-canvas" />

      <div className="ver-card">
        <div className="ver-icon">🔐</div>
        <h2 className="ver-title">Verifica tu cuenta</h2>
        <p className="ver-sub">
          Ingresa el código de 6 dígitos que enviamos a<br />
          <strong>{email}</strong>
        </p>
        <p className="ver-warning">⚠️ No compartas este código con nadie</p>

        <div className="ver-inputs" onPaste={handlePaste}>
          {codigo.map((val, idx) => (
            <input
              key={idx}
              ref={el => inputsRef.current[idx] = el}
              className="ver-input"
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={val}
              onChange={e => handleChange(e.target.value, idx)}
              onKeyDown={e => handleKeyDown(e, idx)}
              autoFocus={idx === 0}
            />
          ))}
        </div>

        {error && <p className="ver-error">{error}</p>}

        <button className="ver-btn" onClick={handleSubmit} disabled={loading}>
          {loading ? 'Verificando...' : 'VERIFICAR CÓDIGO'}
        </button>

        <p className="ver-resend">
          ¿No recibiste el código?{' '}
          <span onClick={() => alert('Reenviando...')}>Reenviar</span>
        </p>
      </div>
    </div>
  )
}