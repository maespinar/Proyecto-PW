import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const Enlace = sequelize.define(
  'Enlace',
  {
    id: { type: DataTypes.STRING(60), primaryKey: true },
    estudianteId: { type: DataTypes.STRING(40), allowNull: false, field: 'estudiante_id' },
    tipo: { type: DataTypes.STRING(60), allowNull: false },
    url: { type: DataTypes.STRING(300), allowNull: false },
  },
  { tableName: 'enlaces' },
)

export default Enlace
