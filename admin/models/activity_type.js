// admin/models/activity_type.js
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const ActivityType = sequelize.define('ActivityType', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING(30),
    allowNull: false,
    unique: true,
  },
}, {
  tableName: 'activity_types',
  timestamps: false,
});

export default ActivityType;
