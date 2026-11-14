// admin/models/user_interest.js
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const UserInterest = sequelize.define('UserInterest', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  interest_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
}, {
  tableName: 'users_interests',
  timestamps: false,
});

export default UserInterest;
