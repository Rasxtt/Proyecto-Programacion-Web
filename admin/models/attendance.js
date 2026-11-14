// admin/models/attendance.js
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Attendance = sequelize.define('Attendance', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  attended: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },
  marked_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  registration_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
  },
  marked_by: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
}, {
  tableName: 'attendances',
  timestamps: false,
});

export default Attendance;
