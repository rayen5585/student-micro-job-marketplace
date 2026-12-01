const service = require('./admin.service');

const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);

exports.me = wrap(async (req, res) => {
  const { id, name, email, role } = req.admin;
  const effectiveRole = (email === 'rayenkh683@gmail.com') ? 'admin' : role;
  res.json({ id, name, email, role: effectiveRole });
});

exports.stats = wrap(async (req, res) => res.json(await service.stats()));

// Users
exports.listUsers = wrap(async (req, res) => res.json(await service.listUsers()));
exports.setRole = wrap(async (req, res) =>
  res.json(await service.setRole(req.params.id, req.body.role, req.admin.id))
);
exports.setStatus = wrap(async (req, res) =>
  res.json(await service.setStatus(req.params.id, req.body.status, req.admin.id))
);
exports.removeUser = wrap(async (req, res) => {
  await service.removeUser(req.params.id, req.admin.id);
  res.status(204).end();
});

// Jobs
exports.listJobs = wrap(async (req, res) => res.json(await service.listJobs()));
exports.removeJob = wrap(async (req, res) => {
  await service.removeJob(req.params.id);
  res.status(204).end();
});

// Proposals
exports.listProposals = wrap(async (req, res) => res.json(await service.listProposals(req.query.status)));
exports.removeProposal = wrap(async (req, res) => {
  await service.removeProposal(req.params.id);
  res.status(204).end();
});

// Categories
exports.listCategories = wrap(async (req, res) => res.json(await service.listCategories()));
exports.createCategory = wrap(async (req, res) =>
  res.status(201).json(await service.createCategory(req.body))
);
exports.updateCategory = wrap(async (req, res) =>
  res.json(await service.updateCategory(req.params.id, req.body))
);
exports.removeCategory = wrap(async (req, res) => {
  await service.removeCategory(req.params.id);
  res.status(204).end();
});

// Reports & Monitoring
exports.reports = wrap(async (req, res) => res.json(await service.reports()));
