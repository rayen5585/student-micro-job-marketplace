const User = require('../modules/users/user.model');

// Ensures only admin users (or rayenkh683@gmail.com, or dev user 4) have access
module.exports = async (req, res, next) => {
  try {
    let user = null;
    const userId = req.user?.id;
    const userEmail = req.user?.email;

    if (userId) {
      user = await User.findByPk(userId);
    }
    if (!user && userEmail) {
      user = await User.findOne({ where: { email: userEmail } });
    }

    const isRayen = userEmail === 'rayenkh683@gmail.com' || (user && user.email === 'rayenkh683@gmail.com');
    const isDevAdmin = Number(userId) === 4;
    const isAdmin = isRayen || isDevAdmin || (user && user.role === 'admin');

    if (!isAdmin) {
      return res.status(403).json({ message: 'Admin access required. This dashboard is restricted to administrators.' });
    }

    req.admin = user || {
      id: userId || 4,
      name: user?.name || (isRayen ? 'Rayen Admin' : 'Admin User'),
      email: userEmail || 'rayenkh683@gmail.com',
      role: 'admin'
    };
    next();
  } catch (err) {
    next(err);
  }
};
