import * as repo from '../repositories/empresaRepository.js'
import * as convocatoriasRepo from '../repositories/convocatoriaRepository.js'
import { convocatoriaDTO, empresaDTO } from '../utils/serializers.js'
import { noEncontrado, solicitudInvalida } from '../utils/httpError.js'

export async function listarEmpresas() {
  return (await repo.listarEmpresas()).map(empresaDTO)
}

export async function obtenerEmpresa(id) {
  const empresa = await repo.obtenerEmpresa(id)
  if (!empresa) throw noEncontrado('Empresa no encontrada.')
  return empresaDTO(empresa)
}

export async function actualizarEmpresa(id, datos) {
  const empresa = await repo.obtenerEmpresa(id)
  if (!empresa) throw noEncontrado('Empresa no encontrada.')
  const permitidos = ['razonSocial', 'nombreComercial', 'sector', 'tamano', 'distrito', 'descripcion', 'sitioWeb', 'direccion', 'correo', 'telefono']
  const cambios = {}
  for (const campo of permitidos) {
    if (datos[campo] !== undefined) cambios[campo] = String(datos[campo]).trim()
  }
  if (cambios.razonSocial === '') throw solicitudInvalida('La razón social es obligatoria.')
  if (cambios.nombreComercial === '') throw solicitudInvalida('El nombre comercial es obligatorio.')
  if (cambios.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cambios.correo)) throw solicitudInvalida('Ingresa un correo válido.')
  await repo.actualizarEmpresa(id, cambios)
  return obtenerEmpresa(id)
}

export async function listarConvocatoriasEmpresa(id) {
  const empresa = await repo.obtenerEmpresa(id)
  if (!empresa) throw noEncontrado('Empresa no encontrada.')
  const lista = await convocatoriasRepo.convocatoriasDeEmpresa(id)
  return lista.map(convocatoriaDTO)
}
