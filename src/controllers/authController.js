const bcrypt = require('bcrypt');
const db = require('../../config/db'); // db is now a knex instance

const saltRounds = 10;

// Render registration page
const getRegister = (req, res) => {
  res.render('register');
};

// Handle new user registration
const postRegister = async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).render('register', { error: 'All fields are required.' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Using knex to insert and return the new user
    const [newUser] = await db('users')
      .insert({
        username,
        email,
        password_hash: hashedPassword,
        role: 'user'
      })
      .returning(['id', 'username', 'email', 'role']);

    // Automatically log in the user after registration
    req.session.user = newUser;
    res.redirect('/');
  } catch (error) {
    console.error('Registration error:', error);
    // Use a more generic error message for security
    res.status(500).render('register', { error: 'Could not create account. The username or email might be taken.' });
  }
};

// Render login page
const getLogin = (req, res) => {
  res.render('login');
};

// Handle user login
const postLogin = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).render('login', { error: 'Email and password are required.' });
  }

  try {
    // Using knex to find the user
    const user = await db('users').where({ email }).first();

    if (user) {
      const match = await bcrypt.compare(password, user.password_hash);
      if (match) {
        // Store user info in session, but not the password hash
        req.session.user = {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role
        };
        return res.redirect('/');
      }
    }

    // If user not found or password doesn't match
    res.status(401).render('login', { error: 'Invalid credentials.' });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).render('login', { error: 'An internal server error occurred.' });
  }
};

// Handle user logout
const getLogout = (req, res) => {
  req.session.destroy(err => {
    if (err) {
      console.error('Logout error:', err);
      return res.redirect('/');
    }
    res.clearCookie('connect.sid'); // The default session cookie name
    res.redirect('/auth/login');
  });
};

module.exports = {
  getRegister,
  postRegister,
  getLogin,
  postLogin,
  getLogout,
};
