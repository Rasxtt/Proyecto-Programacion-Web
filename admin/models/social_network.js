// admin/models/social_network.js
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const SocialNetwork = sequelize.define('SocialNetwork', {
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
  tableName: 'social_networks',
  timestamps: false,
});

export default SocialNetwork;
