import { useEffect, useState } from 'react'
import logo from '../../assets/logo_invicible.jpeg'
import './SplashScreen.css'

export default function SplashScreen({ onFinish }) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          setTimeout(onFinish, 300)
          return 100
        }
        return prev + 2
      })
    }, 40)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="splash-wrapper">
      <div className="splash-content">
        <div className="splash-logo-ring">
          <img src={logo} alt="Eyefind" className="splash-logo" />
        </div>
        <h1 className="splash-title">eyefind</h1>
        <p className="splash-sub">Mira el mundo con otros ojos</p>
        <div className="splash-bar-wrapper">
          <div className="splash-bar" style={{ width: `${progress}%` }}></div>
        </div>
        <p className="splash-percent">{progress}%</p>
      </div>
    </div>
  )
}