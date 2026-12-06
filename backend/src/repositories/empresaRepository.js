import { Convocatoria, Empresa } from '../models/relaciones.js'

export function listarEmpresas() {
  return Empresa.findAll({
    include: [{ model: Convocatoria, as: 'convocatorias', attributes: ['id', 'estado'] }],
    order: [['nombreComercial', 'ASC']],
  })
}

export function obtenerEmpresa(id) {
  return Empresa.findByPk(id, {
    include: [{ model: Convocatoria, as: 'convocatorias', attributes: ['id', 'estado'] }],
  })
}

export function actualizarEmpresa(id, datos) {
  return Empresa.update(datos, { where: { id } })
}
