import * as repo from '../repositories/guardadaRepository.js'
import * as convocatoriasRepo from '../repositories/convocatoriaRepository.js'
import { convocatoriaDTO } from '../utils/serializers.js'
import { fechaHoy } from '../utils/fechas.js'
import { HttpError, noEncontrado } from '../utils/httpError.js'
import { nuevoId } from '../utils/ids.js'

export async function listar(estudianteId) {
  const lista = await repo.listarGuardadas(estudianteId)
  return lista.map((item) => {
    const { convocatoria, ...resto } = item.get({ plain: true })
    return {
      id: resto.id,
      estudianteId: resto.estudianteId,
      convocatoriaId: resto.convocatoriaId,
      fechaGuardado: resto.fechaGuardado,
      ...(convocatoria ? { convocatoria: convocatoriaDTO(convocatoria) } : {}),
    }
  })
}

export async function agregar(estudianteId, convocatoriaId) {
  const convocatoria = await convocatoriasRepo.obtenerConvocatoria(convocatoriaId)
  if (!convocatoria) throw noEncontrado('Convocatoria no encontrada.')
  if (await repo.buscarGuardada(estudianteId, convocatoriaId)) throw new HttpError(409, 'La convocatoria ya está guardada.')
  await repo.crearGuardada({
    id: nuevoId('guardada'),
    estudianteId,
    convocatoriaId,
    fechaGuardado: fechaHoy(),
  })
  return listar(estudianteId)
}

export async function quitar(estudianteId, convocatoriaId) {
  await repo.eliminarGuardada(estudianteId, convocatoriaId)
  return listar(estudianteId)
}
