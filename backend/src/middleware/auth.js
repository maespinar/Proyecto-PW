import { buscarSesionValida } from '../repositories/sesionRepository.js'
import { noAutorizado, prohibido } from '../utils/httpError.js'

function leerToken(req) {
  const encabezado = req.headers.authorization || ''
  const [tipo, token] = encabezado.split(' ')
  return tipo?.toLowerCase() === 'bearer' && token ? token : null
}

export async function autenticar(req, res, next) {
  try {
    const token = leerToken(req)
    if (!token) throw noAutorizado()
    const sesion = await buscarSesionValida(token)
    if (!sesion) throw noAutorizado('La sesión venció. Vuelve a iniciar sesión.')
    req.token = token
    req.usuario = sesion.usuario
    next()
  } catch (error) {
    next(error)
  }
}

export async function autenticarOpcional(req, res, next) {
  try {
    const token = leerToken(req)
    if (!token) return next()
    const sesion = await buscarSesionValida(token)
    if (sesion) {
      req.token = token
      req.usuario = sesion.usuario
    }
    next()
  } catch (error) {
    next(error)
  }
}

export function autorizarRol(...roles) {
  return (req, res, next) => {
    if (!req.usuario) return next(noAutorizado())
    if (!roles.includes(req.usuario.rol)) return next(prohibido())
    next()
  }
}

export function exigirPropioEstudiante(req) {
  if (!req.usuario || req.usuario.rol !== 'estudiante' || req.usuario.id !== req.params.id) {
    throw prohibido('Solo puedes modificar tu propio perfil.')
  }
}

export function exigirPropiaEmpresa(req) {
  if (!req.usuario || req.usuario.rol !== 'empresa' || req.usuario.id !== req.params.id) {
    throw prohibido('Solo puedes modificar tu propia empresa.')
  }
}
