import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const Guardada = sequelize.define(
  'Guardada',
  {
    id: { type: DataTypes.STRING(60), primaryKey: true },
    estudianteId: { type: DataTypes.STRING(40), allowNull: false, field: 'estudiante_id' },
    convocatoriaId: { type: DataTypes.STRING(40), allowNull: false, field: 'convocatoria_id' },
    fechaGuardado: { type: DataTypes.DATEONLY, allowNull: false, field: 'fecha_guardado' },
  },
  {
    tableName: 'guardadas',
    indexes: [{ unique: true, fields: ['estudiante_id', 'convocatoria_id'] }],
  },
)

export default Guardada
