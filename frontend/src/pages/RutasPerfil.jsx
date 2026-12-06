import { Route, Routes } from 'react-router-dom'
import LayoutPerfil from './LayoutPerfil'
import DatosPersonales from './DatosPersonales'
import EditarDatosPersonales from './EditarDatosPersonales'
import Habilidades from './Habilidades'
import Experiencia from './Experiencia'
import VistaPublica from './VistaPublica'

// Todas las rutas de HU-2 cuelgan de /perfil (ver App.jsx).
export default function RutasPerfil() {
  return (
    <Routes>
      <Route element={<LayoutPerfil />}>
        <Route index element={<DatosPersonales />} />
        <Route path="editar" element={<EditarDatosPersonales />} />
        <Route path="habilidades" element={<Habilidades />} />
        <Route path="experiencia" element={<Experiencia />} />
        <Route path="publico" element={<VistaPublica />} />
      </Route>
    </Routes>
  )
}
