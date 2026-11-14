// admin/models/category.js
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Category = sequelize.define('Category', {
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
  color: {
    type: DataTypes.STRING(7),
    allowNull: false,
  },
}, {
  tableName: 'categories',
  timestamps: false,
});

export default Category;
