require('dotenv').config();
const express = require('express');
const cors = require('cors');
const sequelize = require('./config/db');

// ─── Models (must be loaded before sync) ────────────────────────────────────
const User = require('./modules/users/user.model');           // Single unified users table
const Category = require('./modules/categories/category.model'); // Categories table
require('./modules/jobs/job.model');                          // Jobs table
require('./modules/proposals/proposal.associations');          // Proposals + FK relations

const app = express();

// ─── Middleware ──────────────────────────────────────────────────────────────
app.use(cors({
  origin: ['http://localhost:4200', 'http://localhost:4000'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-user-id'],
}));
app.use(express.json());

// ─── Routes ──────────────────────────────────────────────────────────────────

// Auth & Users: /api/students & /api/users
app.use('/api', require('./modules/users/users.routes'));

// Jobs CRUD
app.use('/api/jobs', require('./modules/jobs/job.routes'));

// Proposals (submit, accept, reject, complete)
app.use('/api/proposals', require('./modules/proposals/proposal.routes'));

// Search, facets, bid sorting
app.use('/api/search', require('./modules/search/search.routes'));

// Admin panel (overview, users, jobs, proposals, categories, stats, reports)
app.use('/api/admin', require('./modules/admin/admin.routes'));

// Notifications
app.use('/api/notifications', require('./modules/notifications/notification.routes'));

// Messages / Chat
app.use('/api/messages', require('./modules/messages/message.routes'));

// Ratings
app.use('/api/ratings', require('./modules/ratings/rating.routes'));

// ─── Global Error Handler (must be last) ────────────────────────────────────
app.use(require('./middlewares/error.middleware'));

// ─── Start ───────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;

async function bootstrap() {
  try {
    await sequelize.sync({ alter: true });
    console.log('✅ Database connected & tables synced');

    // Remove obsolete students table if present
    await sequelize.query('DROP TABLE IF EXISTS students').catch(() => {});

    // Ensure default admin exists
    const [adminUser] = await User.findOrCreate({
      where: { email: 'rayenkh683@gmail.com' },
      defaults: {
        name: 'Rayen Admin',
        role: 'admin',
        status: 'active',
        skills: ['Management', 'Platform Admin', 'Security'],
        portfolio: ''
      }
    });
    if (adminUser && adminUser.role !== 'admin') {
      await adminUser.update({ role: 'admin' });
    }

    // Ensure default categories exist
    const defaultCategories = [
      { name: 'Web & Mobile Dev', description: 'Full-stack, frontend, mobile apps & backend APIs', icon: '💻' },
      { name: 'UI/UX & Graphic Design', description: 'User interfaces, logos, wireframes and branding', icon: '🎨' },
      { name: 'Academic Tutoring', description: 'Math, physics, programming & university exam prep', icon: '📚' },
      { name: 'Content & Copywriting', description: 'Technical reports, essays, translations and articles', icon: '✍️' },
      { name: 'AI & Data Science', description: 'Python scripts, machine learning, data analysis', icon: '🤖' },
      { name: 'Video & Animation', description: 'Video editing, motion graphics and presentation slides', icon: '🎬' },
    ];

    for (const cat of defaultCategories) {
      await Category.findOrCreate({
        where: { name: cat.name },
        defaults: cat
      }).catch(() => {});
    }

    app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
  } catch (err) {
    console.error('❌ Database error:', err.message || err);
    // Start HTTP server anyway so frontend does not face hard network errors
    app.listen(PORT, () => console.log(`🚀 Server running in fallback mode on http://localhost:${PORT}`));
  }
}

bootstrap();
