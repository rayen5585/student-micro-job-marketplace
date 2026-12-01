const { DataTypes } = require('sequelize');
const sequelize = require('../../config/db');

const Payment = sequelize.define('Payment', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  jobId: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  proposalId: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  payerId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'User ID of the client paying',
  },
  recipientId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'User ID of the freelancer receiving payment',
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  currency: {
    type: DataTypes.STRING(10),
    defaultValue: 'TND',
  },
  method: {
    type: DataTypes.ENUM('card', 'd17', 'flouci', 'sobflous', 'paypal', 'escrow'),
    defaultValue: 'card',
  },
  status: {
    type: DataTypes.ENUM('escrowed', 'released', 'refunded', 'pending', 'failed'),
    defaultValue: 'escrowed',
  },
  transactionRef: {
    type: DataTypes.STRING(64),
    allowNull: false,
    unique: true,
  },
  payerCardLast4: {
    type: DataTypes.STRING(4),
    allowNull: true,
  },
  payerPhone: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'payments',
  timestamps: true,
});

module.exports = Payment;
