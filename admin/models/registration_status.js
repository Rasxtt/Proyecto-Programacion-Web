// admin/models/registration_status.js
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const RegistrationStatus = sequelize.define('RegistrationStatus', {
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
  tableName: 'registration_statuses',
  timestamps: false,
});

export default RegistrationStatus;
