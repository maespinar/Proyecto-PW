import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const Usuario = sequelize.define(
  'Usuario',
  {
    id: { type: DataTypes.STRING(40), primaryKey: true },
    correo: { type: DataTypes.STRING(160), allowNull: false, unique: true },
    claveHash: { type: DataTypes.STRING(255), allowNull: false, field: 'clave_hash' },
    rol: { type: DataTypes.ENUM('estudiante', 'empresa'), allowNull: false },
  },
  { tableName: 'usuarios' },
)

export default Usuario
