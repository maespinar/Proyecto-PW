export class HttpError extends Error {
  constructor(status, message, details) {
    super(message)
    this.status = status
    this.details = details
  }
}

export const noEncontrado = (mensaje = 'Recurso no encontrado.') => new HttpError(404, mensaje)
export const noAutorizado = (mensaje = 'Debes iniciar sesión.') => new HttpError(401, mensaje)
export const prohibido = (mensaje = 'No tienes permisos para esta operación.') => new HttpError(403, mensaje)
export const solicitudInvalida = (mensaje, details) => new HttpError(400, mensaje, details)
