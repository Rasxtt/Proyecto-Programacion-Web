// admin/models/visibility.js
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Visibility = sequelize.define('Visibility', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true,
  },
}, {
  tableName: 'visibilities',
  timestamps: false,
});

export default Visibility;
