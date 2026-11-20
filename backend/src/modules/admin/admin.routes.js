const router = require('express').Router();
const ctrl = require('./admin.controller');
const auth = require('../../middlewares/fakeAuth.middleware');
const admin = require('../../middlewares/admin.middleware');

router.use(auth, admin);

router.get('/me', ctrl.me);
router.get('/stats', ctrl.stats);

// Users
router.get('/users', ctrl.listUsers);
router.patch('/users/:id/role', ctrl.setRole);
router.patch('/users/:id/status', ctrl.setStatus);
router.delete('/users/:id', ctrl.removeUser);

// Jobs
router.get('/jobs', ctrl.listJobs);
router.delete('/jobs/:id', ctrl.removeJob);

// Proposals
router.get('/proposals', ctrl.listProposals);
router.delete('/proposals/:id', ctrl.removeProposal);

// Categories
router.get('/categories', ctrl.listCategories);
router.post('/categories', ctrl.createCategory);
router.put('/categories/:id', ctrl.updateCategory);
router.delete('/categories/:id', ctrl.removeCategory);

// Reports & Monitoring
router.get('/reports', ctrl.reports);

module.exports = router;
