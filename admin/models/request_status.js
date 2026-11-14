// admin/models/request_status.js
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const RequestStatus = sequelize.define('RequestStatus', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING(15),
    allowNull: false,
    unique: true,
  },
}, {
  tableName: 'request_statuses',
  timestamps: false,
});

export default RequestStatus;
