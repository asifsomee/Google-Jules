const express = require('express');
const router = express.Router();
const ticketsController = require('../controllers/ticketsController');
const { isAuthenticated } = require('../middleware/authMiddleware');

// Protect all routes in this file
router.use(isAuthenticated);

// GET /tickets -> List all tickets for the user
router.get('/', ticketsController.listTickets);

// GET /tickets/new -> Display form to create a new ticket
router.get('/new', ticketsController.createTicketForm);

// POST /tickets -> Handle creation of a new ticket
router.post('/', ticketsController.createTicket);

// GET /tickets/:id -> Display a single ticket
router.get('/:id', ticketsController.getTicket);

// POST /tickets/:id/comments -> Add a comment to a ticket
router.post('/:id/comments', ticketsController.addComment);

module.exports = router;
