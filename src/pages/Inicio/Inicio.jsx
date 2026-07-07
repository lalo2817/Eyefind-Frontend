import { useNavigate } from 'react-router-dom'
import logo from '../../assets/logo_invicible.jpeg'
import './Inicio.css'

export default function Inicio() {
  const navigate = useNavigate()

  return (
    <main className="inicio-wrapper">
      <div className="inicio-container">

        <div className="inicio-logo-box">
          <img src={logo} alt="Logo Eyefind" className="inicio-logo" />
        </div>

        <h1 className="inicio-title">Bienvenido a Eyefind</h1>

        <p className="inicio-subtitle">
          Mira el mundo con otros ojos. Conéctate con amigos, familiares,
          comparte tus mejores momentos y explora nuevas conexiones en un solo lugar.
        </p>

        <button className="inicio-btn" onClick={() => navigate('/login')}>
          INICIO
        </button>

      </div>
    </main>
  )
}