require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const mysql = require('mysql2/promise');
const sequelize = require('./config/db');
const { initWebSocket } = require('./websocket/ws.manager');

// ─── Models (must be loaded before sync) ────────────────────────────────────
const User = require('./modules/users/user.model');           // Single unified users table
const Category = require('./modules/categories/category.model'); // Categories table
require('./modules/jobs/job.model');                          // Jobs table
require('./modules/proposals/proposal.associations');          // Proposals + FK relations
require('./modules/payments/payment.model');                   // Escrow & Payments table

const app = express();

// ─── Middleware ──────────────────────────────────────────────────────────────
app.use(cors({
  origin: ['http://localhost:4200', 'http://localhost:4000'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-user-id'],
}));
app.use(express.json());

// ─── Routes ──────────────────────────────────────────────────────────────────

// Google OAuth 2.0 Redirect & Callback: /auth/google & /auth/google/callback
app.use('/', require('./modules/users/google-oauth.routes'));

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

// Payments & Escrow Protection
app.use('/api/payments', require('./modules/payments/payment.routes'));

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

async function ensureDatabase() {
  const host = process.env.DB_HOST || '127.0.0.1';
  const port = process.env.DB_PORT || 3306;
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASS || '';
  const database = process.env.DB_NAME || 'student_micro_job_marketplace';

  const connection = await mysql.createConnection({ host, port, user, password });
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\`;`);
  await connection.end();
}

async function bootstrap() {
  try {
    // 1. Ensure MySQL database exists before Sequelize connects
    await ensureDatabase();

    // 2. Sync database schema
    await sequelize.sync({ alter: true });
    console.log('✅ Database connected & tables synced');

    // Remove obsolete students table if present
    await sequelize.query('DROP TABLE IF EXISTS students').catch(() => {});

    // Ensure email verification columns exist on users table
    await sequelize.query('ALTER TABLE users ADD COLUMN isEmailVerified TINYINT(1) DEFAULT 0').catch(() => {});
    await sequelize.query('ALTER TABLE users ADD COLUMN verificationCode VARCHAR(6) NULL').catch(() => {});
    await sequelize.query('ALTER TABLE users ADD COLUMN verificationExpires DATETIME NULL').catch(() => {});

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

    const server = http.createServer(app);
    initWebSocket(server);

    server.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
  } catch (err) {
    const isConnIssue = 
      err.code === 'ECONNREFUSED' || 
      err.code === 'EACCES' || 
      (err.parent && (err.parent.code === 'ECONNREFUSED' || err.parent.code === 'EACCES'));

    if (isConnIssue) {
      console.error('\n======================================================');
      console.error('❌ [MySQL Connection Error: ' + (err.code || (err.parent && err.parent.code)) + ']');
      console.error('MySQL is not running on 127.0.0.1:3306.');
      console.error('👉 Please open XAMPP Control Panel and click "Start" next to MySQL.');
      console.error('======================================================\n');
    } else {
      console.error('❌ Database error:', err.message || err);
    }
    // Start HTTP & WS server anyway so frontend does not face hard network errors
    const server = http.createServer(app);
    initWebSocket(server);
    server.listen(PORT, () => console.log(`🚀 Server running in fallback mode on http://localhost:${PORT}`));
  }
}

bootstrap();
