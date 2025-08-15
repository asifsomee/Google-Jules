// Checks if a user is logged in
const isAuthenticated = (req, res, next) => {
  if (req.session.user) {
    return next();
  }
  // If not logged in, redirect to the login page
  res.redirect('/auth/login');
};

// Middleware factory to check for specific roles
const hasRole = (roles) => {
  // The roles parameter should be an array of strings (e.g., ['admin', 'agent'])
  return (req, res, next) => {
    // This middleware should be used after isAuthenticated, so req.session.user is available
    if (!req.session.user) {
      // This case should ideally not be reached if isAuthenticated is used first
      return res.status(401).send('Authentication required.');
    }

    const userRole = req.session.user.role;
    if (roles.includes(userRole)) {
      return next();
    }

    // If user does not have the required role
    res.status(403).send('Forbidden: You do not have the required permissions.');
  };
};

module.exports = {
  isAuthenticated,
  hasRole,
};
