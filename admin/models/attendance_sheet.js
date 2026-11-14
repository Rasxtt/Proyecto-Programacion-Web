// admin/models/attendance_sheet.js
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const AttendanceSheet = sequelize.define('AttendanceSheet', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  closed_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  activity_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
  },
  closed_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
}, {
  tableName: 'attendance_sheets',
  timestamps: false,
});

export default AttendanceSheet;
