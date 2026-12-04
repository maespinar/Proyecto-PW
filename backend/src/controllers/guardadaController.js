import * as guardadaService from '../services/guardadaService.js'
import { exigirPropioEstudiante } from '../middleware/auth.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const listar = asyncHandler(async (req, res) => {
  exigirPropioEstudiante(req)
  res.json(await guardadaService.listar(req.params.id))
})

export const agregar = asyncHandler(async (req, res) => {
  exigirPropioEstudiante(req)
  res.status(201).json(await guardadaService.agregar(req.params.id, req.body.convocatoriaId))
})

export const quitar = asyncHandler(async (req, res) => {
  exigirPropioEstudiante(req)
  res.json(await guardadaService.quitar(req.params.id, req.params.convocatoriaId))
})
