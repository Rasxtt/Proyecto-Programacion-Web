// admin/models/activity.js
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Activity = sequelize.define('Activity', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  title: {
    type: DataTypes.STRING(120),
    allowNull: false,
  },
  description: {
    type: DataTypes.STRING(2000),
    allowNull: true,
  },
  activity_date: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  start_time: {
    type: DataTypes.TIME,
    allowNull: true,
  },
  end_time: {
    type: DataTypes.TIME,
    allowNull: true,
  },
  location: {
    type: DataTypes.STRING(120),
    allowNull: true,
  },
  capacity: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  open_to_non_members: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  },
  image_url: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  cancellation_reason: {
    type: DataTypes.STRING(300),
    allowNull: true,
  },
  cancelled_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  published_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  club_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  activity_type_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  activity_status_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  source_activity_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
}, {
  tableName: 'activities',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
});

export default Activity;
