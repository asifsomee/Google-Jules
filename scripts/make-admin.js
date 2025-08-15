/*
 * A simple script to promote a user to an admin.
 * Usage: node scripts/make-admin.js <username>
 */

const db = require('../config/db');

const username = process.argv[2];

if (!username) {
  console.error('Please provide a username.');
  process.exit(1);
}

const makeAdmin = async () => {
  try {
    const user = await db('users').where({ username }).first();
    if (!user) {
      console.error(`User with username "${username}" not found.`);
      process.exit(1);
    }

    await db('users').where({ id: user.id }).update({ role: 'admin' });
    console.log(`User "${username}" has been promoted to admin.`);
  } catch (error) {
    console.error('An error occurred:', error);
  } finally {
    // Ensure the database connection is closed
    db.destroy();
  }
};

makeAdmin();
