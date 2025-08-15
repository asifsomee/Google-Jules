const knex = require('knex');
const knexfile = require('../knexfile');

// Determine the environment, defaulting to 'development'
const environment = process.env.NODE_ENV || 'development';

// Get the configuration for the current environment
const config = knexfile[environment];

// Initialize and export the knex instance
module.exports = knex(config);
