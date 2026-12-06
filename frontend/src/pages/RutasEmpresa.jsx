import { Navigate, Route, Routes } from 'react-router-dom'
import EnConstruccion from '../components/EnConstruccion'
import EmpresaLayout from './EmpresaLayout'
import PerfilEmpresa from './PerfilEmpresa'
import EditarPerfilEmpresa from './EditarPerfilEmpresa'
import MisConvocatorias from './MisConvocatorias'
import NuevaConvocatoria from './NuevaConvocatoria'
import ConfiguracionCuenta from './ConfiguracionCuenta'
import BandejaPostulantes from './BandejaPostulantes'
import PerfilPostulante from './PerfilPostulante'

export default function RutasEmpresa({ usuario }) {
  return (
    <Routes>
      <Route element={<EmpresaLayout />}>
        <Route index element={<Navigate to="perfil" replace />} />
        <Route path="perfil" element={<PerfilEmpresa />} />
        <Route path="perfil/editar" element={<EditarPerfilEmpresa />} />
        <Route path="convocatorias" element={<MisConvocatorias usuario={usuario} />} />
        <Route path="convocatorias/nueva" element={<NuevaConvocatoria />} />
        <Route path="nueva-convocatorias" element={<Navigate to="/empresa/convocatorias/nueva" replace />} />
        <Route path="postulantes" element={<BandejaPostulantes usuario={usuario} />} />
        <Route path="postulantes/:convocatoriaId" element={<BandejaPostulantes usuario={usuario} />} />
        <Route path="postulantes/:convocatoriaId/:postulanteId" element={<PerfilPostulante usuario={usuario} />} />
        <Route path="resenas" element={<EnConstruccion titulo="Reseñas recibidas" />} />
        <Route path="cambiar-contrasena" element={<ConfiguracionCuenta usuario={usuario} />} />
        <Route path="*" element={<Navigate to="/empresa/perfil" replace />} />
      </Route>
    </Routes>
  )
}
