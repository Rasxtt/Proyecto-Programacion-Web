// admin/models/registration.js
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Registration = sequelize.define('Registration', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  registered_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  waitlist_position: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  cancelled_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  activity_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  registration_status_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
}, {
  tableName: 'registrations',
  timestamps: false,
});

export default Registration;
