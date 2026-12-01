const { DataTypes } = require('sequelize');
const sequelize = require('../../config/db');

const User = sequelize.define(
  'User',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    email: { type: DataTypes.STRING(150), allowNull: false, unique: true },
    password: { type: DataTypes.STRING(255), allowNull: true },
    skills: {
      type: DataTypes.TEXT,
      allowNull: true,
      get() {
        try {
          return JSON.parse(this.getDataValue('skills') || '[]');
        } catch {
          return [];
        }
      },
      set(value) {
        this.setDataValue('skills', JSON.stringify(Array.isArray(value) ? value : []));
      },
    },
    portfolio: { type: DataTypes.STRING(255), defaultValue: '' },
    role: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'freelancer',
    },
    status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'active',
    },
    isEmailVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    verificationCode: {
      type: DataTypes.STRING(6),
      allowNull: true,
    },
    verificationExpires: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'users',
    timestamps: true,
  }
);

module.exports = User;