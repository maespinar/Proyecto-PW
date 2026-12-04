import * as perfilService from '../services/perfilService.js'
import { exigirPropioEstudiante } from '../middleware/auth.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const obtener = asyncHandler(async (req, res) => {
  res.json(await perfilService.obtenerPerfil(req.params.id))
})

export const actualizar = asyncHandler(async (req, res) => {
  exigirPropioEstudiante(req)
  res.json(await perfilService.actualizarDatosPersonales(req.params.id, req.body))
})

export const agregarHabilidad = asyncHandler(async (req, res) => {
  exigirPropioEstudiante(req)
  res.status(201).json(await perfilService.agregarHabilidad(req.params.id, req.body))
})

export const cambiarNivelHabilidad = asyncHandler(async (req, res) => {
  exigirPropioEstudiante(req)
  res.json(await perfilService.cambiarNivelHabilidad(req.params.id, req.params.habilidadId, req.body.nivel))
})

export const eliminarHabilidad = asyncHandler(async (req, res) => {
  exigirPropioEstudiante(req)
  res.json(await perfilService.eliminarHabilidad(req.params.id, req.params.habilidadId))
})

export const agregarExperiencia = asyncHandler(async (req, res) => {
  exigirPropioEstudiante(req)
  res.status(201).json(await perfilService.agregarExperiencia(req.params.id, req.body))
})

export const actualizarExperiencia = asyncHandler(async (req, res) => {
  exigirPropioEstudiante(req)
  res.json(await perfilService.actualizarExperiencia(req.params.id, req.params.experienciaId, req.body))
})

export const eliminarExperiencia = asyncHandler(async (req, res) => {
  exigirPropioEstudiante(req)
  res.json(await perfilService.eliminarExperiencia(req.params.id, req.params.experienciaId))
})

export const agregarEnlace = asyncHandler(async (req, res) => {
  exigirPropioEstudiante(req)
  res.status(201).json(await perfilService.agregarEnlace(req.params.id, req.body))
})

export const actualizarEnlace = asyncHandler(async (req, res) => {
  exigirPropioEstudiante(req)
  res.json(await perfilService.actualizarEnlace(req.params.id, req.params.enlaceId, req.body))
})

export const eliminarEnlace = asyncHandler(async (req, res) => {
  exigirPropioEstudiante(req)
  res.json(await perfilService.eliminarEnlace(req.params.id, req.params.enlaceId))
})
