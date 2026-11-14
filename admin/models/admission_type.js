// admin/models/admission_type.js
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const AdmissionType = sequelize.define('AdmissionType', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true,
  },
}, {
  tableName: 'admission_types',
  timestamps: false,
});

export default AdmissionType;
