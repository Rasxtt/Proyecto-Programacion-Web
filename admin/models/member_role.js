// admin/models/member_role.js
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const MemberRole = sequelize.define('MemberRole', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING(40),
    allowNull: false,
    unique: true,
  },
  is_board: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },
}, {
  tableName: 'member_roles',
  timestamps: false,
});

export default MemberRole;
