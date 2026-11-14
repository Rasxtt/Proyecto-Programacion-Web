// admin/models/membership.js
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Membership = sequelize.define('Membership', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  joined_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  left_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  removal_reason: {
    type: DataTypes.STRING(300),
    allowNull: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  club_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  member_role_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  membership_status_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  removed_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
}, {
  tableName: 'memberships',
  timestamps: false,
});

export default Membership;
