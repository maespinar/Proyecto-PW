import { Empresa, Estudiante, Usuario } from '../models/relaciones.js'

const incluirPerfil = [
  { model: Estudiante, as: 'estudiante', include: ['habilidades', 'experiencias', 'enlaces'] },
  { model: Empresa, as: 'empresa' },
]

export function buscarUsuarioPorCorreo(correo) {
  return Usuario.findOne({
    where: { correo: correo.trim().toLowerCase() },
    include: incluirPerfil,
  })
}

export function buscarUsuarioPorId(id) {
  return Usuario.findByPk(id, { include: incluirPerfil })
}

export function crearUsuario(datos, opciones = {}) {
  return Usuario.create(datos, opciones)
}

export function actualizarClave(id, claveHash, opciones = {}) {
  return Usuario.update({ claveHash }, { where: { id }, ...opciones })
}
