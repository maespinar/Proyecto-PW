export function notFoundHandler(req, res) {
  res.status(404).json({ error: 'Ruta no encontrada.' })
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)
  const status = error.status || 500
  if (status >= 500) console.error(error)
  res.status(status).json({
    error: error.message || 'Error interno del servidor.',
    ...(error.details ? { details: error.details } : {}),
  })
}
