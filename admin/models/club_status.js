// admin/models/club_status.js
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const ClubStatus = sequelize.define('ClubStatus', {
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
  tableName: 'club_statuses',
  timestamps: false,
});

export default ClubStatus;
