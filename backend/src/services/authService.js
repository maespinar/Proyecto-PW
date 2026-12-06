import bcrypt from 'bcryptjs'
import { sequelize } from '../models/relaciones.js'
import * as usuarioRepo from '../repositories/usuarioRepository.js'
import * as sesionRepo from '../repositories/sesionRepository.js'
import { perfilDTO, empresaDTO } from '../utils/serializers.js'
import { HttpError, noAutorizado, prohibido, solicitudInvalida } from '../utils/httpError.js'
import { nuevoId } from '../utils/ids.js'

const CORREO_ESTUDIANTE = /^[^\s@]+@aloe\.ulima\.edu\.pe$/i
const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const CLAVE_FUERTE = /^(?=.*[A-ZÁÉÍÓÚÜÑ])(?=.*\d).{8,}$/u

export function usuarioDTO(usuario) {
  if (!usuario) return null
  if (usuario.rol === 'estudiante' && usuario.estudiante) {
    return { ...perfilDTO(usuario.estudiante), id: usuario.id, correo: usuario.correo, rol: 'estudiante' }
  }
  if (usuario.rol === 'empresa' && usuario.empresa) {
    return { ...empresaDTO(usuario.empresa), id: usuario.id, correo: usuario.correo, rol: 'empresa' }
  }
  return { id: usuario.id, correo: usuario.correo, rol: usuario.rol }
}

export async function iniciarSesion({ correo, clave }) {
  if (!correo || !clave) throw solicitudInvalida('Ingresa tu correo y contraseña.')
  const usuario = await usuarioRepo.buscarUsuarioPorCorreo(correo)
  if (!usuario) throw noAutorizado('Correo o contraseña incorrectos.')
  const coincide = await bcrypt.compare(clave, usuario.claveHash)
  if (!coincide) throw noAutorizado('Correo o contraseña incorrectos.')
  const sesion = await sesionRepo.crearSesion(usuario.id)
  return { token: sesion.token, usuario: usuarioDTO(usuario) }
}

export async function registrarEstudiante(datos) {
  const { nombres, apellidos, correo, clave, confirmacion, carrera, ciclo } = datos
  const errores = {}
  if (!nombres?.trim()) errores.nombres = 'Ingresa tus nombres.'
  if (!apellidos?.trim()) errores.apellidos = 'Ingresa tus apellidos.'
  if (!correo?.trim() || !CORREO_ESTUDIANTE.test(correo.trim())) errores.correo = 'Usa un correo válido terminado en @aloe.ulima.edu.pe.'
  if (!CLAVE_FUERTE.test(clave || '')) errores.clave = 'Usa al menos 8 caracteres, una mayúscula y un número.'
  if (confirmacion !== undefined && confirmacion !== clave) errores.confirmacion = 'Las contraseñas no coinciden.'
  if (!carrera?.trim()) errores.carrera = 'Selecciona tu carrera.'
  if (!ciclo?.trim()) errores.ciclo = 'Selecciona tu ciclo.'
  if (Object.keys(errores).length) throw solicitudInvalida('Datos de registro inválidos.', errores)

  const correoNormalizado = correo.trim().toLowerCase()
  if (await usuarioRepo.buscarUsuarioPorCorreo(correoNormalizado)) {
    throw new HttpError(409, 'Ya existe una cuenta con ese correo.')
  }

  const id = nuevoId('est')
  const claveHash = await bcrypt.hash(clave, 10)
  await sequelize.transaction(async (transaction) => {
    await usuarioRepo.crearUsuario({ id, correo: correoNormalizado, claveHash, rol: 'estudiante' }, { transaction })
    await sequelize.models.Estudiante.create({
      id,
      nombres: nombres.trim(),
      apellidos: apellidos.trim(),
      correo: correoNormalizado,
      carrera: carrera.trim(),
      ciclo: ciclo.trim(),
    }, { transaction })
  })
  const sesion = await sesionRepo.crearSesion(id)
  return { token: sesion.token, usuario: usuarioDTO(await usuarioRepo.buscarUsuarioPorId(id)) }
}

export async function registrarEmpresa(datos) {
  const { razonSocial, nombreComercial, ruc, correo, clave, confirmacion, sector, tamano, telefono } = datos
  const errores = {}
  if (!razonSocial?.trim()) errores.razonSocial = 'Ingresa la razón social.'
  if (!/^\d{11}$/.test((ruc || '').trim())) errores.ruc = 'El RUC debe tener 11 dígitos.'
  if (!sector?.trim()) errores.sector = 'Selecciona un sector.'
  if (!tamano?.trim()) errores.tamano = 'Selecciona el tamaño de la empresa.'
  if (!CORREO.test((correo || '').trim())) errores.correo = 'Ingresa un correo de contacto válido.'
  if (!telefono?.trim()) errores.telefono = 'Ingresa un teléfono de contacto.'
  if (!CLAVE_FUERTE.test(clave || '')) errores.clave = 'Usa al menos 8 caracteres, una mayúscula y un número.'
  if (confirmacion !== undefined && confirmacion !== clave) errores.confirmacion = 'Las contraseñas no coinciden.'
  if (Object.keys(errores).length) throw solicitudInvalida('Datos de registro inválidos.', errores)

  const correoNormalizado = correo.trim().toLowerCase()
  if (await usuarioRepo.buscarUsuarioPorCorreo(correoNormalizado)) {
    throw new HttpError(409, 'Ya existe una cuenta con ese correo.')
  }

  const id = nuevoId('emp')
  const claveHash = await bcrypt.hash(clave, 10)
  await sequelize.transaction(async (transaction) => {
    await usuarioRepo.crearUsuario({ id, correo: correoNormalizado, claveHash, rol: 'empresa' }, { transaction })
    await sequelize.models.Empresa.create({
      id,
      razonSocial: razonSocial.trim(),
      nombreComercial: (nombreComercial || razonSocial).trim(),
      iniciales: (nombreComercial || razonSocial).trim().split(/\s+/).slice(0, 2).map((parte) => parte[0]).join('').toUpperCase(),
      ruc: ruc.trim(),
      sector: sector.trim(),
      tamano: tamano.trim(),
      correo: correoNormalizado,
      telefono: telefono.trim(),
    }, { transaction })
  })
  return { usuario: usuarioDTO(await usuarioRepo.buscarUsuarioPorId(id)) }
}

export async function cambiarClave(usuarioId, { claveActual, clave }) {
  if (!claveActual || !clave) throw solicitudInvalida('Completa ambas contraseñas.')
  if (!CLAVE_FUERTE.test(clave)) throw solicitudInvalida('Usa al menos 8 caracteres, una mayúscula y un número.')
  if (clave === claveActual) throw solicitudInvalida('La nueva contraseña debe ser diferente de la actual.')
  const usuario = await usuarioRepo.buscarUsuarioPorId(usuarioId)
  if (!usuario) throw noAutorizado()
  if (!(await bcrypt.compare(claveActual, usuario.claveHash))) {
    throw prohibido('La contraseña actual no es correcta.')
  }
  await usuarioRepo.actualizarClave(usuarioId, await bcrypt.hash(clave, 10))
  return { ok: true }
}

export async function solicitarRecuperacion(correo) {
  if (!CORREO.test((correo || '').trim())) throw solicitudInvalida('Correo inválido.')
  // Simulación académica: no se envían correos ni se modifica la cuenta.
  return { ok: true, mensaje: 'Si el correo está registrado, recibirás instrucciones. (Simulación)' }
}
