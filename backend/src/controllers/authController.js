import * as authService from '../services/authService.js'
import * as sesionRepo from '../repositories/sesionRepository.js'
import * as usuarioRepo from '../repositories/usuarioRepository.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const login = asyncHandler(async (req, res) => {
  res.json(await authService.iniciarSesion(req.body))
})

export const logout = asyncHandler(async (req, res) => {
  await sesionRepo.eliminarSesion(req.token)
  res.json({ ok: true })
})

export const me = asyncHandler(async (req, res) => {
  const usuario = await usuarioRepo.buscarUsuarioPorId(req.usuario.id)
  res.json({ usuario: authService.usuarioDTO(usuario) })
})

export const registroEstudiante = asyncHandler(async (req, res) => {
  res.status(201).json(await authService.registrarEstudiante(req.body))
})

export const registroEmpresa = asyncHandler(async (req, res) => {
  res.status(201).json(await authService.registrarEmpresa(req.body))
})

export const cambiarClave = asyncHandler(async (req, res) => {
  res.json(await authService.cambiarClave(req.usuario.id, req.body))
})

export const recuperacion = asyncHandler(async (req, res) => {
  res.json(await authService.solicitarRecuperacion(req.body.correo))
})
