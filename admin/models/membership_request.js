// admin/models/membership_request.js
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const MembershipRequest = sequelize.define('MembershipRequest', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  message: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
  requested_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  resolved_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  rejection_reason: {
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
  request_status_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  resolved_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
}, {
  tableName: 'membership_requests',
  timestamps: false,
});

export default MembershipRequest;
