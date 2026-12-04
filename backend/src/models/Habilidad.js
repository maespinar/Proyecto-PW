import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const Habilidad = sequelize.define(
  'Habilidad',
  {
    id: { type: DataTypes.STRING(60), primaryKey: true },
    estudianteId: { type: DataTypes.STRING(40), allowNull: false, field: 'estudiante_id' },
    nombre: { type: DataTypes.STRING(120), allowNull: false },
    nivel: { type: DataTypes.ENUM('Básico', 'Intermedio', 'Avanzado'), allowNull: false },
  },
  {
    tableName: 'habilidades',
    indexes: [{ unique: true, fields: ['estudiante_id', 'nombre'] }],
  },
)

export default Habilidad
