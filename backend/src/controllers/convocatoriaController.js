import * as convocatoriaService from '../services/convocatoriaService.js'
import * as postulacionService from '../services/postulacionService.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { prohibido } from '../utils/httpError.js'

export const listar = asyncHandler(async (req, res) => {
  const esPropia = req.usuario?.rol === 'empresa' && req.usuario.id === req.query.empresaId
  const incluirBorradores = Boolean(esPropia && req.query.incluirBorradores === 'true')
  const estado = !incluirBorradores && req.query.estado === 'borrador' ? undefined : req.query.estado
  res.json(await convocatoriaService.listar({
    estado,
    empresaId: req.query.empresaId,
    q: req.query.q,
    carrera: req.query.carrera,
    modalidad: req.query.modalidad,
    jornada: req.query.jornada,
    distrito: req.query.distrito,
    incluirBorradores,
  }))
})

export const obtener = asyncHandler(async (req, res) => {
  const convocatoria = await convocatoriaService.obtener(req.params.id)
  const esPropia = req.usuario?.rol === 'empresa' && req.usuario.id === convocatoria.empresaId
  if (convocatoria.estado === 'borrador' && !esPropia) throw prohibido('La convocatoria no está publicada.')
  res.json(convocatoria)
})

export const crear = asyncHandler(async (req, res) => {
  res.status(201).json(await convocatoriaService.crear(req.usuario.id, req.body))
})

export const actualizar = asyncHandler(async (req, res) => {
  res.json(await convocatoriaService.actualizar(req.params.id, req.usuario.id, req.body))
})

export const cambiarEstado = asyncHandler(async (req, res) => {
  res.json(await convocatoriaService.cambiarEstado(req.params.id, req.usuario.id, req.body.estado))
})

export const eliminar = asyncHandler(async (req, res) => {
  res.json(await convocatoriaService.eliminar(req.params.id, req.usuario.id))
})

export const bandeja = asyncHandler(async (req, res) => {
  res.json(await postulacionService.obtenerBandeja(req.usuario.id, req.params.id))
})

export const cambiarEstados = asyncHandler(async (req, res) => {
  res.json(await postulacionService.cambiarEstados(req.usuario.id, req.params.id, req.body.ids, req.body.estado))
})

export const guardarNota = asyncHandler(async (req, res) => {
  res.json(await postulacionService.guardarNota(req.usuario.id, req.params.id, req.params.postulacionId, req.body.texto))
})

export const perfilPostulante = asyncHandler(async (req, res) => {
  res.json(await postulacionService.obtenerPerfilPostulante(req.usuario.id, req.params.id, req.params.postulacionId))
})
