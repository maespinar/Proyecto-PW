import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const Postulacion = sequelize.define(
  'Postulacion',
  {
    id: { type: DataTypes.STRING(60), primaryKey: true },
    convocatoriaId: { type: DataTypes.STRING(40), allowNull: false, field: 'convocatoria_id' },
    estudianteId: { type: DataTypes.STRING(40), allowNull: false, field: 'estudiante_id' },
    fechaPostulacion: { type: DataTypes.DATEONLY, allowNull: false, field: 'fecha_postulacion' },
    estado: {
      type: DataTypes.ENUM('recibida', 'en_revision', 'aceptada', 'descartada', 'retirada'),
      allowNull: false,
      defaultValue: 'recibida',
    },
    fechaActualizacion: { type: DataTypes.DATEONLY, allowNull: true, field: 'fecha_actualizacion' },
    mensaje: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    perfilResumen: { type: DataTypes.JSONB, allowNull: true, field: 'perfil_resumen' },
    trazabilidad: { type: DataTypes.JSONB, allowNull: true },
  },
  {
    tableName: 'postulaciones',
    indexes: [{ unique: true, fields: ['estudiante_id', 'convocatoria_id'] }],
  },
)

export default Postulacion
