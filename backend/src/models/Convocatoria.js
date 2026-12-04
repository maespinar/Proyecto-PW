import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const Convocatoria = sequelize.define(
  'Convocatoria',
  {
    id: { type: DataTypes.STRING(40), primaryKey: true },
    empresaId: { type: DataTypes.STRING(40), allowNull: false, field: 'empresa_id' },
    puesto: { type: DataTypes.STRING(200), allowNull: false },
    descripcion: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    funciones: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
    carreras: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
    cicloMinimo: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1, field: 'ciclo_minimo' },
    habilidades: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
    modalidad: { type: DataTypes.STRING(30), allowNull: false },
    jornada: { type: DataTypes.STRING(30), allowNull: false },
    horasSemanales: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 30, field: 'horas_semanales' },
    distrito: { type: DataTypes.STRING(80), allowNull: false },
    subvencion: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
    duracionMeses: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 6, field: 'duracion_meses' },
    vacantes: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    beneficios: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    fechaPublicacion: { type: DataTypes.DATEONLY, allowNull: true, field: 'fecha_publicacion' },
    fechaCierre: { type: DataTypes.DATEONLY, allowNull: true, field: 'fecha_cierre' },
    estado: {
      type: DataTypes.ENUM('borrador', 'publicada', 'cerrada'),
      allowNull: false,
      defaultValue: 'borrador',
    },
  },
  { tableName: 'convocatorias' },
)

export default Convocatoria
