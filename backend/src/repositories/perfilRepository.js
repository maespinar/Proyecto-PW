import { Enlace, Estudiante, Experiencia, Habilidad } from '../models/relaciones.js'

const incluirPerfil = [
  { model: Habilidad, as: 'habilidades' },
  { model: Experiencia, as: 'experiencias' },
  { model: Enlace, as: 'enlaces' },
]

export function obtenerPerfil(id) {
  return Estudiante.findByPk(id, { include: incluirPerfil })
}

export function crearPerfil(datos, opciones = {}) {
  return Estudiante.create(datos, opciones)
}

export function actualizarPerfil(id, datos) {
  return Estudiante.update(datos, { where: { id } })
}

export async function agregarHabilidad(datos) {
  await Habilidad.create(datos)
  return obtenerPerfil(datos.estudianteId)
}

export async function cambiarNivelHabilidad(estudianteId, id, nivel) {
  await Habilidad.update({ nivel }, { where: { id, estudianteId } })
  return obtenerPerfil(estudianteId)
}

export async function eliminarHabilidad(estudianteId, id) {
  await Habilidad.destroy({ where: { id, estudianteId } })
  return obtenerPerfil(estudianteId)
}

export async function agregarExperiencia(datos) {
  await Experiencia.create(datos)
  return obtenerPerfil(datos.estudianteId)
}

export async function actualizarExperiencia(estudianteId, id, datos) {
  await Experiencia.update(datos, { where: { id, estudianteId } })
  return obtenerPerfil(estudianteId)
}

export async function eliminarExperiencia(estudianteId, id) {
  await Experiencia.destroy({ where: { id, estudianteId } })
  return obtenerPerfil(estudianteId)
}

export async function agregarEnlace(datos) {
  await Enlace.create(datos)
  return obtenerPerfil(datos.estudianteId)
}

export async function actualizarEnlace(estudianteId, id, datos) {
  await Enlace.update(datos, { where: { id, estudianteId } })
  return obtenerPerfil(estudianteId)
}

export async function eliminarEnlace(estudianteId, id) {
  await Enlace.destroy({ where: { id, estudianteId } })
  return obtenerPerfil(estudianteId)
}
