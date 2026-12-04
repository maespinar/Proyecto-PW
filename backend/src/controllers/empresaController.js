import * as empresaService from '../services/empresaService.js'
import { exigirPropiaEmpresa } from '../middleware/auth.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const listar = asyncHandler(async (req, res) => {
  res.json(await empresaService.listarEmpresas())
})

export const obtener = asyncHandler(async (req, res) => {
  res.json(await empresaService.obtenerEmpresa(req.params.id))
})

export const actualizar = asyncHandler(async (req, res) => {
  exigirPropiaEmpresa(req)
  res.json(await empresaService.actualizarEmpresa(req.params.id, req.body))
})

export const convocatorias = asyncHandler(async (req, res) => {
  const lista = await empresaService.listarConvocatoriasEmpresa(req.params.id)
  const esPropia = req.usuario?.rol === 'empresa' && req.usuario.id === req.params.id
  res.json(esPropia ? lista : lista.filter((item) => item.estado !== 'borrador'))
})
