// admin/models/club_social_link.js
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const ClubSocialLink = sequelize.define('ClubSocialLink', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  url: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  club_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  social_network_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
}, {
  tableName: 'club_social_links',
  timestamps: false,
});

export default ClubSocialLink;
