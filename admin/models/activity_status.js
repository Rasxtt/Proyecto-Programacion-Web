// admin/models/activity_status.js
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const ActivityStatus = sequelize.define('ActivityStatus', {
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
  tableName: 'activity_statuses',
  timestamps: false,
});

export default ActivityStatus;
