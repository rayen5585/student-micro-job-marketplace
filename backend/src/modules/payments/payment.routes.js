const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const Payment = require('./payment.model');
const Proposal = require('../proposals/proposal.model');
const Job = require('../jobs/job.model');
const User = require('../users/user.model');
const crypto = require('crypto');

// Generate unique transaction reference
function generateTxnRef(prefix = 'TXN') {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

// Helper to get current user ID
function getUserId(req) {
  const headerId = req.headers['x-user-id'];
  if (headerId && !isNaN(Number(headerId))) {
    return Number(headerId);
  }
  return 1;
}

// ─── POST /api/payments/pay ─────────────────────────────────────────────────
// Process payment into Escrow (via Card, D17, Flouci, etc.)
router.post('/pay', async (req, res) => {
  try {
    const {
      jobId,
      proposalId,
      amount,
      method = 'card',
      recipientId,
      payerCardLast4,
      payerPhone,
      notes,
    } = req.body;

    const payerId = getUserId(req);

    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({ error: 'Valid payment amount is required' });
    }

    const transactionRef = generateTxnRef('ESC');

    const payment = await Payment.create({
      jobId: jobId ? Number(jobId) : null,
      proposalId: proposalId ? Number(proposalId) : null,
      payerId,
      recipientId: recipientId ? Number(recipientId) : null,
      amount: Number(amount),
      currency: 'TND',
      method,
      status: 'escrowed',
      transactionRef,
      payerCardLast4: payerCardLast4 ? String(payerCardLast4).slice(-4) : null,
      payerPhone: payerPhone || null,
      notes: notes || `Escrow funded for task #${jobId || 'N/A'} via ${method.toUpperCase()}`,
    });

    // If associated with a proposal, update its status
    if (proposalId) {
      await Proposal.update(
        { status: 'accepted' },
        { where: { id: Number(proposalId) } }
      ).catch(() => {});
    }

    res.status(201).json({
      success: true,
      message: 'Payment received successfully and secured in Escrow protection.',
      payment,
    });
  } catch (err) {
    console.error('Payment processing error:', err);
    res.status(500).json({ error: 'Payment processing failed: ' + (err.message || 'Server error') });
  }
});

// ─── POST /api/payments/:id/release ─────────────────────────────────────────
// Release Escrow funds to Freelancer
router.post('/:id/release', async (req, res) => {
  try {
    const payment = await Payment.findByPk(req.params.id);
    if (!payment) {
      return res.status(404).json({ error: 'Payment record not found' });
    }

    if (payment.status !== 'escrowed') {
      return res.status(400).json({ error: `Cannot release funds in '${payment.status}' state` });
    }

    await payment.update({
      status: 'released',
      notes: (payment.notes || '') + ' | Escrow funds approved & released to freelancer.',
    });

    // Mark proposal completed if attached
    if (payment.proposalId) {
      await Proposal.update(
        { status: 'completed' },
        { where: { id: payment.proposalId } }
      ).catch(() => {});
    }

    res.json({
      success: true,
      message: 'Escrow funds successfully released to the freelancer.',
      payment,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to release funds: ' + err.message });
  }
});

// ─── POST /api/payments/:id/refund ──────────────────────────────────────────
// Refund Escrow payment back to Client
router.post('/:id/refund', async (req, res) => {
  try {
    const payment = await Payment.findByPk(req.params.id);
    if (!payment) {
      return res.status(404).json({ error: 'Payment record not found' });
    }

    if (payment.status !== 'escrowed') {
      return res.status(400).json({ error: `Cannot refund payment in '${payment.status}' state` });
    }

    await payment.update({
      status: 'refunded',
      notes: (payment.notes || '') + ' | Refund issued back to original payment method.',
    });

    res.json({
      success: true,
      message: 'Payment refunded successfully.',
      payment,
    });
  } catch (err) {
    res.status(500).json({ error: 'Refund failed: ' + err.message });
  }
});

// ─── GET /api/payments/my ───────────────────────────────────────────────────
// Transactions for the logged-in user (as client or freelancer)
router.get('/my', async (req, res) => {
  try {
    const userId = getUserId(req);
    const payments = await Payment.findAll({
      where: {
        [Op.or]: [{ payerId: userId }, { recipientId: userId }],
      },
      order: [['createdAt', 'DESC']],
    });
    res.json(payments);
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch payments: ' + err.message });
  }
});

// ─── GET /api/payments/admin/all ────────────────────────────────────────────
// Admin view: all transactions + metrics
router.get('/admin/all', async (req, res) => {
  try {
    const all = await Payment.findAll({
      order: [['createdAt', 'DESC']],
    });

    const totalVolume = all.reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const inEscrow = all.filter(p => p.status === 'escrowed').reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const released = all.filter(p => p.status === 'released').reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const refunded = all.filter(p => p.status === 'refunded').reduce((sum, p) => sum + Number(p.amount || 0), 0);

    res.json({
      stats: {
        totalVolume: totalVolume.toFixed(2),
        inEscrow: inEscrow.toFixed(2),
        released: released.toFixed(2),
        refunded: refunded.toFixed(2),
        totalCount: all.length,
      },
      payments: all,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch admin payments: ' + err.message });
  }
});

module.exports = router;
