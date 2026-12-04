import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const Empresa = sequelize.define(
  'Empresa',
  {
    id: { type: DataTypes.STRING(40), primaryKey: true },
    razonSocial: { type: DataTypes.STRING(200), allowNull: false, field: 'razon_social' },
    nombreComercial: { type: DataTypes.STRING(200), allowNull: false, field: 'nombre_comercial' },
    iniciales: { type: DataTypes.STRING(5), allowNull: false },
    ruc: { type: DataTypes.STRING(20), allowNull: false, unique: true },
    sector: { type: DataTypes.STRING(80), allowNull: false },
    tamano: { type: DataTypes.STRING(40), allowNull: false },
    distrito: { type: DataTypes.STRING(80), allowNull: false, defaultValue: '' },
    descripcion: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    sitioWeb: { type: DataTypes.STRING(200), allowNull: false, defaultValue: '' },
    direccion: { type: DataTypes.STRING(200), allowNull: false, defaultValue: '' },
    correo: { type: DataTypes.STRING(160), allowNull: false, defaultValue: '' },
    telefono: { type: DataTypes.STRING(40), allowNull: false, defaultValue: '' },
  },
  { tableName: 'empresas' },
)

export default Empresa
