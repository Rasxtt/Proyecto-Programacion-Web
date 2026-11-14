// admin/models/priority.js
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Priority = sequelize.define('Priority', {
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
  tableName: 'priorities',
  timestamps: false,
});

export default Priority;
