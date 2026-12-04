import * as repo from '../repositories/postulacionRepository.js'
import * as convocatoriasRepo from '../repositories/convocatoriaRepository.js'
import * as perfilRepo from '../repositories/perfilRepository.js'
import { convocatoriaDTO, perfilDTO, postulacionDTO } from '../utils/serializers.js'
import { fechaHoraDemo, fechaHoy } from '../utils/fechas.js'
import { noEncontrado, prohibido, solicitudInvalida } from '../utils/httpError.js'
import { nuevoId } from '../utils/ids.js'

const ESTADOS_POSTULACION = ['recibida', 'en_revision', 'aceptada', 'descartada', 'retirada']
const ESTADOS_EMPRESA = ['en_revision', 'aceptada', 'descartada']

async function convocatoriaObligatoria(id) {
  const convocatoria = await convocatoriasRepo.obtenerConvocatoria(id)
  if (!convocatoria) throw noEncontrado('Convocatoria no encontrada.')
  return convocatoria
}

export async function listarEstudiante(estudianteId) {
  const lista = await repo.listarPostulacionesEstudiante(estudianteId)
  return lista.map((item) => postulacionDTO(item))
}

export async function crear(estudianteId, { convocatoriaId, mensaje = '' }) {
  if (!convocatoriaId) throw solicitudInvalida('Falta la convocatoria.')
  if (String(mensaje).length > 500) throw solicitudInvalida('El mensaje no puede superar los 500 caracteres.')
  const convocatoria = await convocatoriaObligatoria(convocatoriaId)
  const hoy = fechaHoy()
  if (convocatoria.estado !== 'publicada' || !convocatoria.fechaCierre || convocatoria.fechaCierre < hoy) {
    throw solicitudInvalida('Esta convocatoria ya no admite postulaciones.')
  }
  if (await repo.buscarPostulacionEstudianteConvocatoria(estudianteId, convocatoriaId)) {
    throw new solicitudInvalida('Ya postulaste a esta convocatoria. No puedes volver a postular, incluso si la retiraste.')
  }
  const perfil = await perfilRepo.obtenerPerfil(estudianteId)
  if (!perfil) throw noEncontrado('Perfil de estudiante no encontrado.')
  const id = nuevoId('post')
  const fecha = fechaHoraDemo()
  await repo.crearPostulacion({
    id,
    convocatoriaId,
    estudianteId,
    fechaPostulacion: hoy,
    fechaActualizacion: hoy,
    estado: 'recibida',
    mensaje: String(mensaje).trim(),
    perfilResumen: {
      estudiante: `${perfil.nombres} ${perfil.apellidos}`,
      carrera: perfil.carrera,
      ciclo: `${perfil.ciclo} ciclo`,
      habilidadesCount: perfil.habilidades?.length || 0,
      experienciasCount: perfil.experiencias?.length || 0,
      enlacesCount: perfil.enlaces?.length || 0,
    },
    trazabilidad: [
      { estado: 'recibida', titulo: 'Recibida', fecha, descripcion: 'Postulación registrada en la plataforma.' },
      { estado: 'en_revision', titulo: 'En revisión', fecha: 'Pendiente', descripcion: 'Todavía no se ha registrado una evaluación.' },
      { estado: 'resultado', titulo: 'Resultado', fecha: 'Pendiente', descripcion: 'El resultado se consultará aquí.' },
    ],
  })
  return postulacionDTO(await repo.obtenerPostulacion(id))
}

export async function retirar(id, estudianteId) {
  const postulacion = await repo.obtenerPostulacion(id)
  if (!postulacion) throw noEncontrado('Postulación no encontrada.')
  if (postulacion.estudianteId !== estudianteId) throw prohibido('La postulación pertenece a otro estudiante.')
  if (!['recibida', 'en_revision'].includes(postulacion.estado)) {
    throw solicitudInvalida('Solo puedes retirar postulaciones recibidas o en revisión.')
  }
  const convocatoria = postulacion.convocatoria
  if (!convocatoria || convocatoria.estado !== 'publicada' || !convocatoria.fechaCierre || convocatoria.fechaCierre < fechaHoy()) {
    throw solicitudInvalida('Solo puedes retirar mientras la convocatoria siga vigente.')
  }
  const fecha = fechaHoraDemo()
  const trazabilidad = (postulacion.trazabilidad || []).filter((paso) => paso.fecha !== 'Pendiente')
  trazabilidad.push({ estado: 'retirada', titulo: 'Retirada por ti', fecha, descripcion: 'Retiraste tu postulación desde la plataforma.' })
  await repo.actualizarPostulacion(id, { estado: 'retirada', fechaActualizacion: fechaHoy(), trazabilidad })
  return postulacionDTO(await repo.obtenerPostulacion(id))
}

export async function obtener(id, usuario) {
  const postulacion = await repo.obtenerPostulacion(id)
  if (!postulacion) throw noEncontrado('Postulación no encontrada.')
  const esEstudiante = usuario.rol === 'estudiante' && postulacion.estudianteId === usuario.id
  const esEmpresa = usuario.rol === 'empresa' && postulacion.convocatoria?.empresaId === usuario.id
  if (!esEstudiante && !esEmpresa) throw prohibido()
  return postulacionDTO(postulacion, { incluirNota: esEmpresa })
}

export async function obtenerBandeja(empresaId, convocatoriaId) {
  const convocatoria = await convocatoriaObligatoria(convocatoriaId)
  if (convocatoria.empresaId !== empresaId) throw prohibido('La convocatoria pertenece a otra empresa.')
  const postulaciones = await repo.listarPostulacionesConvocatoria(convocatoriaId)
  return {
    convocatoria: convocatoriaDTO(convocatoria),
    postulantes: postulaciones.map((item) => postulacionDTO(item, { incluirNota: true })),
  }
}

export async function cambiarEstados(empresaId, convocatoriaId, ids, estado) {
  if (!ESTADOS_EMPRESA.includes(estado)) throw solicitudInvalida('Estado no permitido.')
  if (!Array.isArray(ids) || !ids.length) throw solicitudInvalida('Selecciona al menos una postulación.')
  const convocatoria = await convocatoriaObligatoria(convocatoriaId)
  if (convocatoria.empresaId !== empresaId) throw prohibido('La convocatoria pertenece a otra empresa.')
  const lista = await repo.listarPostulacionesConvocatoria(convocatoriaId)
  const seleccionadas = ids.map((id) => lista.find((item) => item.id === id))
  if (seleccionadas.some((item) => !item || item.estado === 'retirada')) {
    throw solicitudInvalida('La selección contiene postulaciones no disponibles o retiradas.')
  }
  const fecha = fechaHoraDemo()
  const hoy = fechaHoy()
  const titulos = { en_revision: 'En revisión', aceptada: 'Aceptada', descartada: 'Descartada' }
  for (const item of seleccionadas) {
    if (item.estado === estado) continue
    const trazabilidad = (item.trazabilidad || []).filter((paso) => paso.fecha !== 'Pendiente' && paso.descripcion !== 'Cambio registrado por la empresa.')
    trazabilidad.push({ estado, titulo: titulos[estado], fecha, descripcion: 'Cambio registrado por la empresa.' })
    await repo.actualizarPostulacion(item.id, { estado, fechaActualizacion: hoy, trazabilidad })
  }
  return { ids, estado }
}

export async function guardarNota(empresaId, convocatoriaId, postulacionId, texto) {
  if (String(texto || '').length > 2000) throw solicitudInvalida('La nota no puede superar los 2000 caracteres.')
  const postulacion = await repo.obtenerPostulacion(postulacionId)
  if (!postulacion) throw noEncontrado('Postulación no encontrada.')
  if (postulacion.convocatoriaId !== convocatoriaId || postulacion.convocatoria?.empresaId !== empresaId) {
    throw prohibido('La postulación no pertenece a esta empresa.')
  }
  const nota = await repo.guardarNota({
    id: nuevoId('nota'),
    empresaId,
    postulacionId,
    texto: String(texto || '').trim(),
  })
  return { texto: nota.texto }
}

export async function obtenerPerfilPostulante(empresaId, convocatoriaId, postulacionId) {
  const postulacion = await repo.obtenerPostulacion(postulacionId)
  if (!postulacion) throw noEncontrado('Postulación no encontrada.')
  if (postulacion.convocatoriaId !== convocatoriaId || postulacion.convocatoria?.empresaId !== empresaId) {
    throw prohibido('La postulación no pertenece a esta empresa.')
  }
  return perfilDTO(postulacion.estudiante)
}

export { ESTADOS_POSTULACION }
