// admin/models/career.js
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Career = sequelize.define('Career', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING(60),
    allowNull: false,
    unique: true,
  },
}, {
  tableName: 'careers',
  timestamps: false,
});

export default Career;
