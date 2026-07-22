const jwt = require('jsonwebtoken');
const db = require('../models/db');

// Middleware to verify JWT token and extract user details
const protect = (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];

      // Decode token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'campusconnect_secret_token_key_987654321');

      // Fetch user from DB
      const user = db.users.findOne({ id: decoded.id });
      if (!user) {
        return res.status(401).json({ message: 'User not found. Authorization failed.' });
      }

      // Exclude password
      const { password, ...userWithoutPassword } = user;
      req.user = userWithoutPassword;
      next();
    } catch (error) {
      console.error('JWT verification error:', error);
      return res.status(401).json({ message: 'Not authorized, token invalid or expired' });
    }
  } else {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }
};

// Middleware to verify if user is Admin
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({ message: 'Forbidden. Access restricted to Administrators only.' });
  }
};

// Optional JWT checking (doesn't throw 401 if token is absent)
const optionalAuth = (req, res, next) => {
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'campusconnect_secret_token_key_987654321');
      const user = db.users.findOne({ id: decoded.id });
      if (user) {
        const { password, ...userWithoutPassword } = user;
        req.user = userWithoutPassword;
      }
    } catch (error) {
      // Quietly ignore and proceed as guest
      console.log('Optional authentication failed. Proceeding as guest.');
    }
  }
  next();
};

module.exports = {
  protect,
  adminOnly,
  optionalAuth
};
