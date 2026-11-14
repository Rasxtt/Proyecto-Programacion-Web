// admin/models/interest.js
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Interest = sequelize.define('Interest', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING(40),
    allowNull: false,
    unique: true,
  },
}, {
  tableName: 'interests',
  timestamps: false,
});

export default Interest;
