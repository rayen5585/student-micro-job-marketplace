const express = require('express');
const router = express.Router();
const User = require('./user.model');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const verifyToken = require('../../middleware/verifyToken');
const { JWT_SECRET } = require('../../config/jwt');

// Create JWT token for a user
function createToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '1h' });
}

// Scrypt password hashing
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

// Verify password
function checkPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, hash] = stored.split(':');
  const test = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), test);
}

// Format user object for client
function format(user) {
  const isRayenAdmin = user.email === 'rayenkh683@gmail.com';
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    skills: user.skills || [],
    portfolio: user.portfolio || '',
    role: isRayenAdmin ? 'admin' : (user.role || 'freelancer'),
    status: user.status || 'active',
    createdAt: user.createdAt
  };
}

// GET /students and /users - List all users
const listUsersHandler = async (req, res) => {
  try {
    const users = await User.findAll({ order: [['id', 'ASC']] });
    res.json(users.map(format));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};
router.get('/students', verifyToken, listUsersHandler);
router.get('/users', verifyToken, listUsersHandler);

// GET /students/:id and /users/:id - Get by ID
const getUserHandler = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(format(user));
  } catch (err) {
    res.status(500).json({ error: 'Error fetching user' });
  }
};
router.get('/students/:id', verifyToken, getUserHandler);
router.get('/users/:id', verifyToken, getUserHandler);

// POST /students and /users - Register user
const createUserHandler = async (req, res) => {
  const { name, email, skills, portfolio, password, role } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: 'Name and Email are required' });
  }

  try {
    const effectiveRole = email === 'rayenkh683@gmail.com' ? 'admin' : (role && ['client', 'freelancer', 'admin'].includes(role) ? role : 'freelancer');
    const user = await User.create({
      name,
      email,
      password: password ? hashPassword(password) : null,
      skills: skills || [],
      portfolio: portfolio || '',
      role: effectiveRole,
      status: 'active'
    });
    res.status(201).json(format(user));
  } catch (e) {
    if (e.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ error: 'Email already registered' });
    }
    res.status(500).json({ error: e.message || 'Registration failed' });
  }
};
router.post('/students', createUserHandler);
router.post('/users', createUserHandler);

// PUT /students/:id and /users/:id - Update user
const updateUserHandler = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (req.body.role !== undefined && !['client', 'freelancer', 'admin'].includes(req.body.role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    const effectiveRole = user.email === 'rayenkh683@gmail.com' ? 'admin' : (req.body.role ?? user.role);

    await user.update({
      name: req.body.name ?? user.name,
      email: req.body.email ?? user.email,
      skills: req.body.skills ?? user.skills,
      portfolio: req.body.portfolio ?? user.portfolio,
      role: effectiveRole,
      status: req.body.status ?? user.status
    });

    res.json(format(user));
  } catch (err) {
    res.status(500).json({ error: 'Update failed' });
  }
};
router.put('/students/:id', verifyToken, updateUserHandler);
router.put('/users/:id', verifyToken, updateUserHandler);

// DELETE /students/:id and /users/:id
const deleteUserHandler = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    const data = format(user);
    await user.destroy();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Delete failed' });
  }
};
router.delete('/students/:id', verifyToken, deleteUserHandler);
router.delete('/users/:id', verifyToken, deleteUserHandler);

// POST /auth/login - Email + Password Login
router.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ where: { email } });
    if (!user || !user.password || !checkPassword(password || '', user.password)) {
      return res.status(401).json({ error: 'Incorrect email or password' });
    }
    res.json({ ...format(user), token: createToken(user) });
  } catch (err) {
    res.status(500).json({ error: 'Login service unavailable' });
  }
});

// POST /auth/google - Google OAuth
router.post('/auth/google', async (req, res) => {
  try {
    const r = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${req.body.accessToken}` }
    });
    if (!r.ok) return res.status(401).json({ error: 'Invalid Google token' });
    const g = await r.json();

    const [user] = await User.findOrCreate({
      where: { email: g.email },
      defaults: {
        name: g.name,
        skills: [],
        portfolio: '',
        role: g.email === 'rayenkh683@gmail.com' ? 'admin' : 'freelancer',
        status: 'active'
      }
    });
    res.json({ ...format(user), token: createToken(user) });
  } catch (err) {
    res.status(500).json({ error: 'Google login failed' });
  }
});

module.exports = router;
