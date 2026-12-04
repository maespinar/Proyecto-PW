import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const Sesion = sequelize.define(
  'Sesion',
  {
    token: { type: DataTypes.STRING(80), primaryKey: true },
    usuarioId: { type: DataTypes.STRING(40), allowNull: false, field: 'usuario_id' },
    expiraEn: { type: DataTypes.DATE, allowNull: false, field: 'expira_en' },
  },
  { tableName: 'sesiones' },
)

export default Sesion
