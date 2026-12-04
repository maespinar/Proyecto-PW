import app from './app.js'
import { sequelize } from './src/models/index.js'


async function main() {
  try {
    // Con "--init" se recrean las tablas. Sin argumentos solo se crean las que faltan.
    const init = process.argv[2]
    await sequelize.sync({ force: init === '--init' })

    console.log('Base de datos sincronizada.')

    const PORT = 3005
    app.listen(PORT, () => {
      console.log(`Aplicación corriendo en http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error(`\nNo se pudo iniciar el servidor:\n${error.message}\n`)
    process.exitCode = 1
  }
}

main()
