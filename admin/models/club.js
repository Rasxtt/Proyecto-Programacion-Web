// admin/models/club.js
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Club = sequelize.define('Club', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING(80),
    allowNull: false,
    unique: true,
  },
  slug: {
    type: DataTypes.STRING(40),
    allowNull: false,
    unique: true,
  },
  meeting_place: {
    type: DataTypes.STRING(120),
    allowNull: true,
  },
  description: {
    type: DataTypes.STRING(1000),
    allowNull: false,
  },
  mission: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
  foundation_year: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  logo_url: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  cover_url: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  contact_email: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  contact_phone: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  category_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  club_status_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  admission_type_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
}, {
  tableName: 'clubs',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
});

export default Club;
