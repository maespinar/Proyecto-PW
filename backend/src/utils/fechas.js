export function normalizarFecha(valor) {
  if (!valor) return null
  const texto = String(valor).trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(texto)) return texto
  const partes = texto.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  if (partes) return `${partes[3]}-${partes[2]}-${partes[1]}`
  return null
}

export function fechaHoy() {
  return new Date().toISOString().slice(0, 10)
}

export function fechaHoraDemo() {
  const ahora = new Date()
  const fecha = ahora.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' })
  const hora = ahora.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: false })
  return `${fecha} · ${hora}`
}
