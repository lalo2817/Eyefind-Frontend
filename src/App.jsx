import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { useState, useEffect } from 'react'
import { ThemeProvider } from './context/ThemeContext'
import Inicio from './pages/Inicio/Inicio'
import Login from './pages/Login/Login'
import Registro from './pages/Registro/Registro'
import Onboarding from './pages/Onboarding/Onboarding'
import Verificar from './pages/Verificar/Verificar'
import SplashScreen from './pages/SplashScreen/SplashScreen'
import RecuperarPassword from './pages/RecuperarPassword/RecuperarPassword'
import VerificarRecuperar from './pages/VerificarRecuperar/VerificarRecuperar'
import NuevaPassword from './pages/NuevaPassword/NuevaPassword'
import Home from './pages/Home/Home'
import Configuracion from './pages/Configuracion/Configuracion'
import Moderacion from './pages/Moderacion/Moderacion'
import PanelControl from './pages/PanelControl/PanelControl'
import Perfil from './pages/Perfil/Perfil'
import Amigos from './pages/Amigos/Amigos'
import AmigosSugerencias from './pages/AmigosSugerencias/AmigosSugerencias'
import Mensajes from './pages/Mensajes/Mensajes'
import Notificaciones from './pages/Notificaciones/Notificaciones'
import Logros from './pages/Logros/Logros'
import Videos from './pages/Videos/Videos'
import Grupos from './pages/Grupos/Grupos'
import Buscar from './pages/Buscar/Buscar'

const GOOGLE_CLIENT_ID = 'TU_GOOGLE_CLIENT_ID_AQUI'

export default function App() {
  const [splash, setSplash] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setSplash(false), 3000)
    return () => clearTimeout(timer)
  }, [])

  if (splash) return <SplashScreen onFinish={() => setSplash(false)} />

  return (
    <ThemeProvider>
      <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Inicio />} />
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Registro />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/verificar" element={<Verificar />} />
            <Route path="/recuperar-password" element={<RecuperarPassword />} />
            <Route path="/verificar-recuperar" element={<VerificarRecuperar />} />
            <Route path="/nueva-password" element={<NuevaPassword />} />
            <Route path="/home" element={<Home />} />
            <Route path="/configuracion" element={<Configuracion />} />
            <Route path="/moderacion" element={<Moderacion />} />
            <Route path="/panel-control" element={<PanelControl />} />
            <Route path="/perfil" element={<Perfil />} />
            <Route path="/perfil/:id" element={<Perfil />} />
            <Route path="/amigos" element={<Amigos />} />
            <Route path="/amigos-sugerencias" element={<AmigosSugerencias />} />
            <Route path="/mensajes" element={<Mensajes />} />
            <Route path="/notificaciones" element={<Notificaciones />} />
            <Route path="/logros" element={<Logros />} />
            <Route path="/videos" element={<Videos />} />
            <Route path="/grupos" element={<Grupos />} />
            <Route path="/grupos/:id" element={<Grupos />} />
            <Route path="/buscar" element={<Buscar />} />
          </Routes>
        </BrowserRouter>
      </GoogleOAuthProvider>
    </ThemeProvider>
  )
}
