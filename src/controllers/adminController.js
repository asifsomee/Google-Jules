const db = require('../../config/db');
const { createObjectCsvWriter } = require('csv-writer');
const PDFDocument = require('pdfkit');
const { sendTeamsNotification } = require('../services/teamsNotifier');

// Display the admin dashboard with statistics
const getDashboard = async (req, res) => {
  try {
    const totalTickets = await db('tickets').count('id as count').first();
    const openTickets = await db('tickets').where({ status: 'open' }).count('id as count').first();
    const resolvedTickets = await db('tickets').where({ status: 'resolved' }).count('id as count').first();
    const inProgressTickets = await db('tickets').where({ status: 'in_progress' }).count('id as count').first();

    // Data for the chart (tickets created in the last 30 days)
    const ticketsByDay = await db('tickets')
      .select(db.raw("DATE(created_at) as date"), db.raw("COUNT(id) as count"))
      .where('created_at', '>=', db.raw("NOW() - INTERVAL '30 days'"))
      .groupBy('date')
      .orderBy('date', 'asc');

    const chartLabels = ticketsByDay.map(d => new Date(d.date).toLocaleDateString());
    const chartData = ticketsByDay.map(d => d.count);

    res.render('admin/dashboard', {
      stats: {
        total: totalTickets.count,
        open: openTickets.count,
        resolved: resolvedTickets.count,
        inProgress: inProgressTickets.count
      },
      chart: {
        labels: JSON.stringify(chartLabels),
        data: JSON.stringify(chartData)
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    res.status(500).send('Error loading dashboard.');
  }
};

// Display the ticket management page
const getTicketManagement = async (req, res) => {
    try {
        const { status, assigned_to } = req.query;
        let query = db('tickets')
            .leftJoin('users as creators', 'tickets.created_by', 'creators.id')
            .leftJoin('users as agents', 'tickets.assigned_to', 'agents.id')
            .select(
                'tickets.id',
                'tickets.title',
                'tickets.status',
                'creators.username as creator_name',
                'agents.username as agent_name',
                'tickets.created_at'
            )
            .orderBy('tickets.created_at', 'desc');

        if (status) {
            query = query.where('tickets.status', status);
        }
        if (assigned_to) {
            query = query.where('tickets.assigned_to', assigned_to);
        }

        const tickets = await query;
        const agents = await db('users').whereIn('role', ['agent', 'admin']);

        res.render('admin/ticket-management', { tickets, agents, filters: req.query });
    } catch (error) {
        console.error('Error fetching tickets for management:', error);
        res.status(500).send('Error loading ticket management page.');
    }
};

// API endpoint to update a ticket (e.g., assign or change status)
const updateTicket = async (req, res) => {
    const { id } = req.params;
    const { status, assigned_to } = req.body;

    try {
        const ticketBeforeUpdate = await db('tickets').where({ id }).first();

        const updateData = {};
        if (status) updateData.status = status;
        // Handle 'unassigned' case from the form
        if (assigned_to) updateData.assigned_to = assigned_to === 'null' ? null : Number(assigned_to);


        if (Object.keys(updateData).length > 0) {
            await db('tickets').where({ id }).update(updateData);
        }

        // Check if status was changed to 'resolved'
        if (status === 'resolved' && ticketBeforeUpdate.status !== 'resolved') {
            const message = `Ticket **#${id} - ${ticketBeforeUpdate.title}** has been marked as resolved.`;
            sendTeamsNotification(message);
        }

        // Redirect back to the management page, preserving filters if any
        const queryString = new URLSearchParams(req.query).toString();
        res.redirect(`/admin/tickets?${queryString}`);

    } catch (error) {
        console.error(`Error updating ticket #${id}:`, error);
        res.status(500).send('Error updating ticket.');
    }
};


// Render the settings page
const getSettingsPage = async (req, res) => {
    try {
        const settings = await db('settings');
        // Convert array of objects to a single object for easier access in the view
        const settingsObj = settings.reduce((obj, item) => {
            obj[item.key] = item.value;
            return obj;
        }, {});
        res.render('admin/settings', { settings: settingsObj });
    } catch (error) {
        console.error('Error fetching settings:', error);
        res.status(500).send('Error loading settings page.');
    }
};

// Handle updating settings
const updateSettings = async (req, res) => {
    const { teams_webhook_url, teams_notifications_enabled } = req.body;

    try {
        // Using Promise.all to run updates in parallel
        await Promise.all([
            db('settings').where({ key: 'teams_webhook_url' }).update({ value: teams_webhook_url }),
            db('settings').where({ key: 'teams_notifications_enabled' }).update({ value: teams_notifications_enabled === 'on' ? 'true' : 'false' })
        ]);

        res.redirect('/admin/settings?success=true');
    } catch (error) {
        console.error('Error updating settings:', error);
        res.status(500).send('Error updating settings.');
    }
};


module.exports = {
  getDashboard,
  getTicketManagement,
  updateTicket,
  getSettingsPage,
  updateSettings,
};
