// admin/models/club_image.js
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const ClubImage = sequelize.define('ClubImage', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  url: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  caption: {
    type: DataTypes.STRING(120),
    allowNull: true,
  },
  sort_order: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  club_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
}, {
  tableName: 'club_images',
  timestamps: false,
});

export default ClubImage;
