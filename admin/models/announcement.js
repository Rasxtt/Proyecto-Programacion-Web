// admin/models/announcement.js
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Announcement = sequelize.define('Announcement', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  title: {
    type: DataTypes.STRING(120),
    allowNull: false,
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  is_pinned: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },
  club_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  priority_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  visibility_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  author_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
}, {
  tableName: 'announcements',
  timestamps: true,
  createdAt: 'published_at',
  updatedAt: 'updated_at',
});

export default Announcement;
