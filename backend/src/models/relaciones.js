import sequelize from '../config/database.js'
import Usuario from './Usuario.js'
import Estudiante from './Estudiante.js'
import Empresa from './Empresa.js'
import Convocatoria from './Convocatoria.js'
import Postulacion from './Postulacion.js'
import Guardada from './Guardada.js'
import Habilidad from './Habilidad.js'
import Experiencia from './Experiencia.js'
import Enlace from './Enlace.js'
import NotaPostulacion from './NotaPostulacion.js'
import Sesion from './Sesion.js'

Usuario.hasOne(Estudiante, { foreignKey: 'id', as: 'estudiante', onDelete: 'CASCADE' })
Estudiante.belongsTo(Usuario, { foreignKey: 'id', as: 'usuario' })

Usuario.hasOne(Empresa, { foreignKey: 'id', as: 'empresa', onDelete: 'CASCADE' })
Empresa.belongsTo(Usuario, { foreignKey: 'id', as: 'usuario' })

Usuario.hasMany(Sesion, { foreignKey: 'usuarioId', as: 'sesiones', onDelete: 'CASCADE' })
Sesion.belongsTo(Usuario, { foreignKey: 'usuarioId', as: 'usuario' })

Empresa.hasMany(Convocatoria, { foreignKey: 'empresaId', as: 'convocatorias', onDelete: 'CASCADE' })
Convocatoria.belongsTo(Empresa, { foreignKey: 'empresaId', as: 'empresa' })

Estudiante.hasMany(Postulacion, { foreignKey: 'estudianteId', as: 'postulaciones', onDelete: 'CASCADE' })
Postulacion.belongsTo(Estudiante, { foreignKey: 'estudianteId', as: 'estudiante' })

Convocatoria.hasMany(Postulacion, { foreignKey: 'convocatoriaId', as: 'postulaciones', onDelete: 'CASCADE' })
Postulacion.belongsTo(Convocatoria, { foreignKey: 'convocatoriaId', as: 'convocatoria' })

Estudiante.hasMany(Guardada, { foreignKey: 'estudianteId', as: 'guardadas', onDelete: 'CASCADE' })
Guardada.belongsTo(Estudiante, { foreignKey: 'estudianteId', as: 'estudiante' })
Guardada.belongsTo(Convocatoria, { foreignKey: 'convocatoriaId', as: 'convocatoria' })

Estudiante.hasMany(Habilidad, { foreignKey: 'estudianteId', as: 'habilidades', onDelete: 'CASCADE' })
Habilidad.belongsTo(Estudiante, { foreignKey: 'estudianteId', as: 'estudiante' })

Estudiante.hasMany(Experiencia, { foreignKey: 'estudianteId', as: 'experiencias', onDelete: 'CASCADE' })
Experiencia.belongsTo(Estudiante, { foreignKey: 'estudianteId', as: 'estudiante' })

Estudiante.hasMany(Enlace, { foreignKey: 'estudianteId', as: 'enlaces', onDelete: 'CASCADE' })
Enlace.belongsTo(Estudiante, { foreignKey: 'estudianteId', as: 'estudiante' })

Postulacion.hasOne(NotaPostulacion, { foreignKey: 'postulacionId', as: 'nota', onDelete: 'CASCADE' })
NotaPostulacion.belongsTo(Postulacion, { foreignKey: 'postulacionId', as: 'postulacion' })
Empresa.hasMany(NotaPostulacion, { foreignKey: 'empresaId', as: 'notas' })
NotaPostulacion.belongsTo(Empresa, { foreignKey: 'empresaId', as: 'empresa' })

export {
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
  NotaPostulacion,
  Sesion,
}
