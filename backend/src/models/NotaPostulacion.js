import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const NotaPostulacion = sequelize.define(
  'NotaPostulacion',
  {
    id: { type: DataTypes.STRING(60), primaryKey: true },
    empresaId: { type: DataTypes.STRING(40), allowNull: false, field: 'empresa_id' },
    postulacionId: { type: DataTypes.STRING(60), allowNull: false, unique: true, field: 'postulacion_id' },
    texto: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
  },
  { tableName: 'notas_postulacion' },
)

export default NotaPostulacion
