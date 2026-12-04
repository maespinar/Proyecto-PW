import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const Estudiante = sequelize.define(
  'Estudiante',
  {
    id: { type: DataTypes.STRING(40), primaryKey: true },
    nombres: { type: DataTypes.STRING(120), allowNull: false },
    apellidos: { type: DataTypes.STRING(120), allowNull: false },
    correo: { type: DataTypes.STRING(160), allowNull: false, unique: true },
    telefono: { type: DataTypes.STRING(30), allowNull: false, defaultValue: '' },
    distrito: { type: DataTypes.STRING(80), allowNull: false, defaultValue: '' },
    carrera: { type: DataTypes.STRING(120), allowNull: false, defaultValue: '' },
    ciclo: { type: DataTypes.STRING(30), allowNull: false, defaultValue: '' },
    resumen: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    foto: { type: DataTypes.TEXT, allowNull: true },
  },
  { tableName: 'estudiantes' },
)

export default Estudiante
