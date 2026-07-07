import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import './VerificarRecuperar.css'

const BASE_URL = 'http://localhost:3000/api'

export default function VerificarRecuperar() {
  const navigate = useNavigate()
  const location = useLocation()
  const email = location.state?.email || 'tu correo'

  const [codigo, setCodigo] = useState(['', '', '', '', '', ''])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const inputsRef = useRef([])
  const canvasRef = useRef(null)
  const mouseRef = useRef({ x: -999, y: -999 })
  const animRef = useRef(null)
  const particlesRef = useRef([])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight }
    resize()
    window.addEventListener('resize', resize)

    particlesRef.current = Array.from({ length: 120 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: Math.random() * 2.5 + 0.5,
      opacity: Math.random() * 0.7 + 0.3,
      twinkle: Math.random() * Math.PI * 2,
    }))
    particlesRef.current.forEach(p => { p.ox = p.x; p.oy = p.y })

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const mouse = mouseRef.current
      particlesRef.current.forEach(p => {
        p.twinkle += 0.03
        const alpha = p.opacity * (0.6 + 0.4 * Math.sin(p.twinkle))
        const dx = p.x - mouse.x
        const dy = p.y - mouse.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < 120) {
          const force = (120 - dist) / 120
          p.x += (dx / dist) * force * 6
          p.y += (dy / dist) * force * 6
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
      })
      animRef.current = requestAnimationFrame(draw)
    }
    draw()

    const onMove = (e) => {
      const touch = e.touches?.[0]
      mouseRef.current = { x: touch ? touch.clientX : e.clientX, y: touch ? touch.clientY : e.clientY }
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('touchmove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(animRef.current)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('touchmove', onMove)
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
    if (e.key === 'Backspace' && !codigo[idx] && idx > 0) inputsRef.current[idx - 1]?.focus()
  }

  const handlePaste = (e) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (text.length === 6) { setCodigo(text.split('')); inputsRef.current[5]?.focus() }
    e.preventDefault()
  }

  const handleSubmit = async () => {
    const codigoCompleto = codigo.join('')
    if (codigoCompleto.length < 6) { setError('Ingresa los 6 dígitos'); return }
    setLoading(true)
    try {
      const res = await fetch(`${BASE_URL}/auth/verificar-recuperar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, codigo: codigoCompleto })
      })
      const data = await res.json()
      if (data.message) {
        navigate('/nueva-password', { state: { email } })
      } else {
        setError(data.error || 'Código incorrecto')
      }
    } catch {
      setError('Error al conectar con el servidor')
    }
    setLoading(false)
  }

  return (
    <div className="vr-wrapper">
      <canvas ref={canvasRef} className="vr-canvas" />
      <div className="vr-card">
        <div className="vr-icon">📩</div>
        <h2 className="vr-title">Código enviado</h2>
        <p className="vr-sub">Enviamos un código a <strong>{email}</strong></p>
        <p className="vr-warning">⚠️ No compartas este código con nadie</p>

        <div className="vr-inputs" onPaste={handlePaste}>
          {codigo.map((val, idx) => (
            <input
              key={idx}
              ref={el => inputsRef.current[idx] = el}
              className="vr-input"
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

        {error && <p className="vr-error">{error}</p>}

        <button className="vr-btn" onClick={handleSubmit} disabled={loading}>
          {loading ? 'VERIFICANDO...' : 'VERIFICAR CÓDIGO'}
        </button>

        <p className="vr-back" onClick={() => navigate('/recuperar-password')}>← Volver</p>
      </div>
    </div>
  )
}