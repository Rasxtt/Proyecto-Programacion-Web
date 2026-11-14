// admin/models/membership_status.js
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const MembershipStatus = sequelize.define('MembershipStatus', {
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
  tableName: 'membership_statuses',
  timestamps: false,
});

export default MembershipStatus;
