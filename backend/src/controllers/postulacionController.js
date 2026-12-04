import * as postulacionService from '../services/postulacionService.js'
import { exigirPropioEstudiante } from '../middleware/auth.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const listarEstudiante = asyncHandler(async (req, res) => {
  exigirPropioEstudiante(req)
  res.json(await postulacionService.listarEstudiante(req.params.id))
})

export const crear = asyncHandler(async (req, res) => {
  exigirPropioEstudiante(req)
  res.status(201).json(await postulacionService.crear(req.params.id, req.body))
})

export const obtener = asyncHandler(async (req, res) => {
  res.json(await postulacionService.obtener(req.params.id, req.usuario))
})

export const retirar = asyncHandler(async (req, res) => {
  res.json(await postulacionService.retirar(req.params.id, req.usuario.id))
})
