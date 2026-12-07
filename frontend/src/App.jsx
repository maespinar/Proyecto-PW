import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Header from './components/Header'
import RutaPorRol from './components/RutaPorRol'
import PaginaNoEncontrada from './pages/PaginaNoEncontrada'
import ConfiguracionCuenta from './pages/ConfiguracionCuenta'
import LandingPublica from './pages/LandingPublica'
import InicioDeSesion from './pages/InicioDeSesion'
import RecuperarContrasena from './pages/RecuperarContrasena'
import RegistroEstudiante from './pages/RegistroEstudiante'
import RegistroEmpresa from './pages/RegistroEmpresa'
import RutasPerfil from './pages/RutasPerfil'
import RutasPostulaciones from './pages/RutasPostulaciones'
import { PostulacionesProvider } from './context/PostulacionesContext'
import RutasEmpresa from './pages/RutasEmpresa'
import EmpresaProvider from './context/EmpresaContext'
import ConvocatoriasProvider from './context/ConvocatoriasContext'
import Empresas from './pages/Empresas'
import FichaEmpresa from './pages/FichaEmpresa'
import Footer from './components/Footer'
import EnConstruccion from './components/EnConstruccion'
import { useSesion } from './context/useSesion'
import { obtenerRutaContrasena } from './utils/sesionUtils'
import { GuardadasProvider } from './context/GuardadasContext'
import Catalogo from './pages/Catalogo'
import DetalleConvocatoria from './pages/DetalleConvocatoria'
import Guardadas from './pages/Guardadas'

function App() {
  const { usuario, iniciarSesion, cerrarSesion } = useSesion()
  const { pathname, hash, search } = useLocation()
  const esPanelEmpresa = usuario?.rol === 'empresa' && (pathname === '/empresa' || pathname.startsWith('/empresa/'))

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash, search])

  return (
    <EmpresaProvider key={`emp-${usuario?.id || 'visitante'}`} usuario={usuario}>
      <ConvocatoriasProvider key={`conv-${usuario?.id || 'visitante'}`} usuario={usuario}>
        <PostulacionesProvider key={usuario?.id || 'visitante'} usuario={usuario}>
          <GuardadasProvider key={`guard-${usuario?.id || 'visitante'}`} usuario={usuario}>
            <div className={esPanelEmpresa ? 'hu3 hu3-aplicacion' : undefined}>
              <Header usuario={usuario} onCerrarSesion={cerrarSesion} panelEmpresa={esPanelEmpresa} />
              <main>
                <Routes>
                  <Route path="/" element={<LandingPublica />} />
                  <Route path="/iniciar-sesion" element={<InicioDeSesion onIniciarSesion={iniciarSesion} />} />
                  <Route path="/recuperar-contrasena" element={<RecuperarContrasena />} />
                  <Route path="/registro" element={new URLSearchParams(search).get('tipo') === 'empresa' ? <RegistroEmpresa /> : <RegistroEstudiante />} />
                  <Route element={<RutaPorRol usuario={usuario} rol="estudiante" />}>
                    <Route path="/perfil/configuracion/contrasena" element={<ConfiguracionCuenta usuario={usuario} />} />
                    <Route path="/perfil/configuracion" element={<Navigate to="/perfil/configuracion/contrasena" replace />} />
                    <Route path="/perfil/configuracion/notificaciones" element={<EnConstruccion titulo="Notificaciones" />} />
                    <Route path="/perfil/*" element={<RutasPerfil />} />
                    <Route path="/postulaciones/*" element={<RutasPostulaciones />} />
                    <Route path="/guardadas" element={<Guardadas usuario={usuario} />} />
                  </Route>
                  <Route element={<RutaPorRol usuario={usuario} />}>
                    <Route path="/cambiar-contrasena" element={<Navigate to={obtenerRutaContrasena(usuario)} replace />} />
                  </Route>
                  <Route element={<RutaPorRol usuario={usuario} rol="empresa" />}>
                    <Route path="/empresa/*" element={<RutasEmpresa usuario={usuario} />} />
                  </Route>
                  <Route path="/empresas" element={<Empresas />} />
                  <Route path="/empresas/:id" element={<FichaEmpresa key={pathname} />} />
                  <Route path="/publicar" element={<Navigate to="/empresa/convocatorias/nueva" replace />} />
                  <Route path="/convocatorias" element={<Catalogo key={search} usuario={usuario} />} />
                  <Route path="/convocatorias/:id" element={<DetalleConvocatoria key={pathname} usuario={usuario} />} />
                  {[
                    ['preguntas-frecuentes', 'Preguntas frecuentes'],
                    ['terminos', 'Términos del servicio'],
                    ['privacidad', 'Privacidad de datos'],
                  ].map(([ruta, titulo]) => (
                    <Route key={ruta} path={ruta} element={<EnConstruccion titulo={titulo} />} />
                  ))}
                  <Route path="*" element={<PaginaNoEncontrada />} />
                </Routes>
              </main>
              <Footer panelEmpresa={esPanelEmpresa} />
            </div>
          </GuardadasProvider>
        </PostulacionesProvider>
      </ConvocatoriasProvider>
    </EmpresaProvider>
  )
}

export default App
