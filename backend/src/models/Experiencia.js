import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const Experiencia = sequelize.define(
  'Experiencia',
  {
    id: { type: DataTypes.STRING(60), primaryKey: true },
    estudianteId: { type: DataTypes.STRING(40), allowNull: false, field: 'estudiante_id' },
    cargo: { type: DataTypes.STRING(160), allowNull: false },
    organizacion: { type: DataTypes.STRING(200), allowNull: false },
    desde: { type: DataTypes.STRING(20), allowNull: false },
    hasta: { type: DataTypes.STRING(20), allowNull: true },
    actual: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    descripcion: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
  },
  { tableName: 'experiencias' },
)

export default Experiencia
