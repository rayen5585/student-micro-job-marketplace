const { DataTypes } = require('sequelize');
const sequelize = require('../../config/db');

const Category = sequelize.define(
  'Category',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    description: { type: DataTypes.STRING(255), defaultValue: '' },
    icon: { type: DataTypes.STRING(50), defaultValue: '⚡' },
    status: { type: DataTypes.STRING(20), defaultValue: 'active' }, // active | disabled
  },
  {
    tableName: 'categories',
    timestamps: true,
  }
);

module.exports = Category;
