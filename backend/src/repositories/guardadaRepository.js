import { Convocatoria, Empresa, Guardada } from '../models/relaciones.js'

const incluirConvocatoria = [{
  model: Convocatoria,
  as: 'convocatoria',
  include: [{ model: Empresa, as: 'empresa' }],
}]

export function listarGuardadas(estudianteId) {
  return Guardada.findAll({
    where: { estudianteId },
    include: incluirConvocatoria,
    order: [['fechaGuardado', 'DESC']],
  })
}

export function buscarGuardada(estudianteId, convocatoriaId) {
  return Guardada.findOne({ where: { estudianteId, convocatoriaId } })
}

export function crearGuardada(datos) {
  return Guardada.create(datos)
}

export function eliminarGuardada(estudianteId, convocatoriaId) {
  return Guardada.destroy({ where: { estudianteId, convocatoriaId } })
}
