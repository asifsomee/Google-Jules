const db = require('../../config/db');
const { sendTeamsNotification } = require('../services/teamsNotifier');

// Display a list of tickets for the logged-in user
const listTickets = async (req, res) => {
  try {
    const tickets = await db('tickets')
      .where({ created_by: req.session.user.id })
      .orderBy('created_at', 'desc');
    res.render('tickets/list', { tickets });
  } catch (error) {
    console.error('Error fetching tickets:', error);
    res.status(500).send('Error fetching tickets.');
  }
};

// Display the form to create a new ticket
const createTicketForm = (req, res) => {
  res.render('tickets/new');
};

// Handle the creation of a new ticket
const createTicket = async (req, res) => {
  const { title, description } = req.body;
  if (!title || !description) {
    return res.status(400).render('tickets/new', { error: 'Title and description are required.' });
  }

  try {
    const [newTicket] = await db('tickets')
      .insert({
        title,
        description,
        created_by: req.session.user.id,
        status: 'open'
      })
      .returning('*');

    // Send notification
    const message = `A new ticket has been created: **#${newTicket.id} - ${newTicket.title}**`;
    sendTeamsNotification(message);

    res.redirect(`/tickets/${newTicket.id}`);
  } catch (error) {
    console.error('Error creating ticket:', error);
    res.status(500).render('tickets/new', { error: 'Could not create the ticket.' });
  }
};

// Display a single ticket and its comments
const getTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const ticket = await db('tickets').where({ id }).first();

    if (!ticket) {
      return res.status(404).send('Ticket not found.');
    }

    // For now, only the creator can see the ticket. This will be expanded for agents/admins.
    if (ticket.created_by !== req.session.user.id) {
      return res.status(403).send('You do not have permission to view this ticket.');
    }

    const comments = await db('comments')
      .where({ ticket_id: id })
      .join('users', 'comments.author_id', 'users.id')
      .select('comments.*', 'users.username as author_name')
      .orderBy('created_at', 'asc');

    res.render('tickets/detail', { ticket, comments });
  } catch (error) {
    console.error('Error fetching ticket:', error);
    res.status(500).send('Error fetching ticket details.');
  }
};

// Add a new comment to a ticket
const addComment = async (req, res) => {
    const { id } = req.params;
    const { body } = req.body;

    if (!body) {
        // Redirect back with an error message if possible, or just fail
        return res.status(400).redirect(`/tickets/${id}?error=Comment body cannot be empty.`);
    }

    try {
        // First, verify the ticket exists and the user has permission
        const ticket = await db('tickets').where({ id }).first();
        if (!ticket || ticket.created_by !== req.session.user.id) {
            return res.status(403).send('Forbidden.');
        }

        await db('comments').insert({
            ticket_id: id,
            author_id: req.session.user.id,
            body: body
        });

        res.redirect(`/tickets/${id}`);
    } catch (error) {
        console.error('Error adding comment:', error);
        res.status(500).redirect(`/tickets/${id}?error=Could not add comment.`);
    }
};

module.exports = {
  listTickets,
  createTicketForm,
  createTicket,
  getTicket,
  addComment
};
