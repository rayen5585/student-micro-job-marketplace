const express = require('express');
const router = express.Router();
const User = require('./user.model');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const verifyToken = require('../../middlewares/verifyToken.middleware');
const { JWT_SECRET } = require('../../config/jwt');
const { sendVerificationEmail } = require('../../services/email.service');

// Create JWT token for a user
function createToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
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
    isEmailVerified: isRayenAdmin ? true : !!user.isEmailVerified,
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
    const isRayen = email.trim().toLowerCase() === 'rayenkh683@gmail.com';
    const effectiveRole = isRayen ? 'admin' : (role && ['client', 'freelancer', 'admin'].includes(role) ? role : 'freelancer');
    
    // Generate 6-digit OTP verification code
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    const cleanEmail = email.trim().toLowerCase();

    const existing = await User.findOne({ where: { email: cleanEmail } });
    let user;
    if (existing) {
      if (existing.isEmailVerified) {
        return res.status(409).json({ error: 'Email already registered' });
      }
      // Allow unverified account to re-register and receive a fresh verification code
      await existing.update({
        name,
        password: password ? hashPassword(password) : existing.password,
        skills: skills || existing.skills,
        portfolio: portfolio || existing.portfolio,
        role: effectiveRole,
        verificationCode: isRayen ? null : verificationCode,
        verificationExpires: isRayen ? null : verificationExpires
      });
      user = existing;
    } else {
      user = await User.create({
        name,
        email: cleanEmail,
        password: password ? hashPassword(password) : null,
        skills: skills || [],
        portfolio: portfolio || '',
        role: effectiveRole,
        status: 'active',
        isEmailVerified: isRayen ? true : false,
        verificationCode: isRayen ? null : verificationCode,
        verificationExpires: isRayen ? null : verificationExpires
      });
    }

    let mailResult = { sent: true };
    if (!isRayen) {
      mailResult = await sendVerificationEmail(cleanEmail, name, verificationCode);
    }

    res.status(201).json({
      ...format(user),
      emailSent: mailResult.sent,
      emailError: mailResult.error || null
    });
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

// POST /auth/verify-email - Verify 6-digit email code
router.post('/auth/verify-email', async (req, res) => {
  const { email, code } = req.body;
  if (!email || !code) {
    return res.status(400).json({ error: 'Email and 6-digit verification code are required' });
  }

  try {
    const user = await User.findOne({ where: { email: email.trim().toLowerCase() } });
    if (!user) {
      return res.status(404).json({ error: 'User account not found' });
    }

    if (user.isEmailVerified) {
      return res.json({
        success: true,
        message: 'Email is already verified',
        ...format(user),
        token: createToken(user)
      });
    }

    if (!user.verificationCode || user.verificationCode !== String(code).trim()) {
      return res.status(400).json({ error: 'Invalid verification code. Please check your email or request a new code.' });
    }

    if (user.verificationExpires && new Date() > new Date(user.verificationExpires)) {
      return res.status(400).json({ error: 'Verification code has expired. Please request a new one.' });
    }

    await user.update({
      isEmailVerified: true,
      verificationCode: null,
      verificationExpires: null
    });

    res.json({
      success: true,
      message: 'Email successfully verified! Welcome aboard.',
      ...format(user),
      token: createToken(user)
    });
  } catch (err) {
    res.status(500).json({ error: 'Verification error: ' + err.message });
  }
});

// POST /auth/resend-code - Resend verification OTP
router.post('/auth/resend-code', async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  try {
    const user = await User.findOne({ where: { email: email.trim().toLowerCase() } });
    if (!user) {
      return res.status(404).json({ error: 'User account not found' });
    }

    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await user.update({
      verificationCode,
      verificationExpires
    });

    const mailResult = await sendVerificationEmail(user.email, user.name, verificationCode);

    res.json({
      success: mailResult.sent,
      emailSent: mailResult.sent,
      emailError: mailResult.error || null,
      message: mailResult.sent
        ? 'A new 6-digit verification code has been sent to your email inbox.'
        : 'Failed to send verification email via SMTP.'
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to resend code: ' + err.message });
  }
});

// POST /auth/login - Email + Password Login
router.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  try {
    const cleanEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ where: { email: cleanEmail } });
    if (!user || !user.password || !checkPassword(password || '', user.password)) {
      return res.status(401).json({ error: 'Incorrect email or password' });
    }
    if (!user.isEmailVerified && cleanEmail !== 'rayenkh683@gmail.com') {
      return res.status(403).json({
        error: 'Please verify your email address before signing in.',
        needsVerification: true,
        email: user.email
      });
    }
    res.json({ ...format(user), token: createToken(user) });
  } catch (err) {
    res.status(500).json({ error: 'Login service unavailable' });
  }
});

// POST /auth/google - Google OAuth & Google Identity Services
router.post('/auth/google', async (req, res) => {
  try {
    let email = null;
    let name = null;

    // 1. If Google ID Token credential was provided (GSI One-Tap)
    if (req.body.credential) {
      try {
        const tokenInfoRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(req.body.credential)}`);
        if (tokenInfoRes.ok) {
          const payload = await tokenInfoRes.json();
          if (!process.env.GOOGLE_CLIENT_ID || payload.aud === process.env.GOOGLE_CLIENT_ID) {
            email = payload.email;
            name = payload.name;
          }
        }
      } catch (e) {
        console.warn('Could not verify credential token:', e.message);
      }
    }

    // 2. If OAuth2 accessToken was provided
    if (!email && req.body.accessToken) {
      try {
        const r = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${req.body.accessToken}` }
        });
        if (r.ok) {
          const g = await r.json();
          email = g.email;
          name = g.name;
        }
      } catch (e) {
        console.warn('Google userinfo fetch failed:', e.message);
      }
    }

    if (!email) {
      return res.status(400).json({ error: 'Valid Google OAuth credential or accessToken is required' });
    }

    email = String(email).trim().toLowerCase();
    const isRayen = email === 'rayenkh683@gmail.com';
    const chosenRole = isRayen ? 'admin' : (['client', 'freelancer'].includes(req.body.role) ? req.body.role : 'freelancer');

    const [user] = await User.findOrCreate({
      where: { email },
      defaults: {
        name: name || email.split('@')[0],
        skills: isRayen ? ['Platform Management', 'Security', 'Auditing'] : (chosenRole === 'client' ? [] : ['Web Development', 'Student Gigs']),
        portfolio: '',
        role: chosenRole,
        status: 'active',
        isEmailVerified: true
      }
    });

    // Make sure Rayen is always admin and Google users are email-verified
    const updates = {};
    if (isRayen && user.role !== 'admin') updates.role = 'admin';
    if (!user.isEmailVerified) updates.isEmailVerified = true;
    if (Object.keys(updates).length > 0) {
      await user.update(updates);
    }

    res.json({ ...format(user), token: createToken(user) });
  } catch (err) {
    console.error('Google Auth error:', err);
    res.status(500).json({ error: 'Google login failed: ' + (err.message || 'Server error') });
  }
});

module.exports = router;
