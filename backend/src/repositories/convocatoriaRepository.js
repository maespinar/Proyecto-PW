import { Op } from 'sequelize'
import { Convocatoria, Empresa, Postulacion } from '../models/relaciones.js'

const incluirEmpresa = [{ model: Empresa, as: 'empresa' }]

export async function listarConvocatorias({ estado, empresaId, q, carrera, modalidad, jornada, distrito } = {}) {
  const where = {}
  if (estado) where.estado = estado
  if (empresaId) where.empresaId = empresaId

  const lista = await Convocatoria.findAll({
    where,
    include: [
      ...incluirEmpresa,
      { model: Postulacion, as: 'postulaciones', attributes: ['id'] },
    ],
    order: [['fechaCierre', 'ASC'], ['id', 'ASC']],
  })

  const texto = q?.trim().toLowerCase()
  return lista.filter((item) => {
    if (texto && !item.puesto.toLowerCase().includes(texto) &&
      !item.descripcion.toLowerCase().includes(texto) &&
      !item.empresa?.nombreComercial?.toLowerCase().includes(texto)) return false
    if (carrera && !(item.carreras || []).includes(carrera)) return false
    if (modalidad && item.modalidad !== modalidad) return false
    if (jornada && item.jornada !== jornada) return false
    if (distrito && item.distrito !== distrito) return false
    return true
  })
}

export function obtenerConvocatoria(id) {
  return Convocatoria.findByPk(id, {
    include: [
      ...incluirEmpresa,
      {
        model: Postulacion,
        as: 'postulaciones',
        attributes: ['id', 'estudianteId', 'estado'],
      },
    ],
  })
}

export function convocatoriasDeEmpresa(empresaId, { incluirBorradores = true } = {}) {
  const where = { empresaId }
  if (!incluirBorradores) where.estado = { [Op.ne]: 'borrador' }
  return Convocatoria.findAll({
    where,
    include: [
      { model: Postulacion, as: 'postulaciones', attributes: ['id'] },
    ],
    order: [['id', 'ASC']],
  })
}

export function crearConvocatoria(datos, opciones = {}) {
  return Convocatoria.create(datos, opciones)
}

export function actualizarConvocatoria(id, datos) {
  return Convocatoria.update(datos, { where: { id } })
}

export function eliminarConvocatoria(id) {
  return Convocatoria.destroy({ where: { id } })
}
