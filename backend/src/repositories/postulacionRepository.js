import { Convocatoria, Empresa, Estudiante, Habilidad, Experiencia, Enlace, NotaPostulacion, Postulacion } from '../models/relaciones.js'

const incluirConvocatoria = [{
  model: Convocatoria,
  as: 'convocatoria',
  include: [{ model: Empresa, as: 'empresa' }],
}]

const incluirEstudiante = [{
  model: Estudiante,
  as: 'estudiante',
  include: [
    { model: Habilidad, as: 'habilidades' },
    { model: Experiencia, as: 'experiencias' },
    { model: Enlace, as: 'enlaces' },
  ],
}]

export function listarPostulacionesEstudiante(estudianteId) {
  return Postulacion.findAll({
    where: { estudianteId },
    include: incluirConvocatoria,
    order: [['fechaPostulacion', 'DESC'], ['id', 'ASC']],
  })
}

export function listarPostulacionesConvocatoria(convocatoriaId) {
  return Postulacion.findAll({
    where: { convocatoriaId },
    include: [...incluirConvocatoria, ...incluirEstudiante, { model: NotaPostulacion, as: 'nota' }],
    order: [['fechaPostulacion', 'DESC'], ['id', 'ASC']],
  })
}

export function obtenerPostulacion(id) {
  return Postulacion.findByPk(id, {
    include: [...incluirConvocatoria, ...incluirEstudiante, { model: NotaPostulacion, as: 'nota' }],
  })
}

export function buscarPostulacionEstudianteConvocatoria(estudianteId, convocatoriaId) {
  return Postulacion.findOne({ where: { estudianteId, convocatoriaId } })
}

export function crearPostulacion(datos, opciones = {}) {
  return Postulacion.create(datos, opciones)
}

export function actualizarPostulacion(id, datos) {
  return Postulacion.update(datos, { where: { id } })
}

export async function guardarNota({ id, empresaId, postulacionId, texto }) {
  const existente = await NotaPostulacion.findOne({ where: { postulacionId } })
  if (existente) {
    await existente.update({ empresaId, texto })
    return existente
  }
  return NotaPostulacion.create({ id, empresaId, postulacionId, texto })
}
