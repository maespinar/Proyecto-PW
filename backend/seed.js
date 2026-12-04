import bcrypt from 'bcryptjs'
import { readFileSync } from 'node:fs'
import {
  sequelize,
  Usuario,
  Estudiante,
  Empresa,
  Convocatoria,
  Postulacion,
  Guardada,
  Habilidad,
  Experiencia,
  Enlace,
} from './src/models/index.js'

const force = process.argv.includes('--force') || process.argv.includes('--reset')
const seed = JSON.parse(readFileSync(new URL('./src/data/seed.json', import.meta.url), 'utf8'))

async function main() {
  await sequelize.authenticate()
  console.log('Conexión establecida. Preparando datos semilla...')

  if (!force && (await Usuario.count()) > 0) {
    console.log('La base ya contiene usuarios. Usa "npm run seed -- --force" para restablecer los datos.')
    return
  }

  await sequelize.sync({ force })

  const usuarios = await Promise.all(
    seed.usuarios.map(async ({ clave, ...usuario }) => ({
      ...usuario,
      claveHash: await bcrypt.hash(clave, 10),
    })),
  )

  await Usuario.bulkCreate(usuarios)
  await Estudiante.bulkCreate(seed.estudiantes)
  await Empresa.bulkCreate(seed.empresas)
  await Convocatoria.bulkCreate(seed.convocatorias)
  await Habilidad.bulkCreate(seed.habilidades)
  await Experiencia.bulkCreate(seed.experiencias)
  await Enlace.bulkCreate(seed.enlaces)
  await Postulacion.bulkCreate(seed.postulaciones)
  await Guardada.bulkCreate(
    seed.guardadas.map((guardada) => ({
      id: guardada.id || `guardada-${guardada.estudianteId}-${guardada.convocatoriaId}`,
      ...guardada,
    })),
  )

  console.log('Datos semilla cargados:')
  console.log(`- ${seed.empresas.length} empresas`)
  console.log(`- ${seed.estudiantes.length} estudiantes`)
  console.log(`- ${seed.convocatorias.length} convocatorias`)
  console.log(`- ${seed.postulaciones.length} postulaciones`)
  console.log(`- ${seed.usuarios.length} usuarios (claves de demostración)`)
}

main()
  .catch((error) => {
    console.error('Error al cargar los datos semilla:', error)
    process.exitCode = 1
  })
  .finally(() => sequelize.close())
