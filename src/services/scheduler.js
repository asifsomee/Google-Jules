const cron = require('node-cron');
const db = require('../../config/db');
const { sendEmail } = require('./email');

// Schedule a job to run every day at 8:00 AM
const startDailySummary = () => {
  cron.schedule('0 8 * * *', async () => {
    console.log('Running daily summary job...');

    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const newTickets = await db('tickets').where('created_at', '>=', today).count('id as count').first();
      const resolvedTickets = await db('tickets').where('status', 'resolved').where('updated_at', '>=', today).count('id as count').first();
      const pendingTickets = await db('tickets').whereIn('status', ['open', 'in_progress']).count('id as count').first();

      const subject = `Daily Ticket Summary - ${new Date().toLocaleDateString()}`;
      const text = `Here is your daily summary:\n\nNew Tickets Today: ${newTickets.count}\nTickets Resolved Today: ${resolvedTickets.count}\nTotal Pending Tickets: ${pendingTickets.count}`;
      const html = `
        <h1>Daily Ticket Summary</h1>
        <p>Here is your summary for ${new Date().toLocaleDateString()}:</p>
        <ul>
          <li><strong>New Tickets Today:</strong> ${newTickets.count}</li>
          <li><strong>Tickets Resolved Today:</strong> ${resolvedTickets.count}</li>
          <li><strong>Total Pending Tickets:</strong> ${pendingTickets.count}</li>
        </ul>
      `;

      const adminEmail = process.env.ADMIN_EMAIL;
      if (adminEmail) {
        await sendEmail({
          to: adminEmail,
          subject,
          text,
          html
        });
      } else {
        console.warn('ADMIN_EMAIL not set. Skipping summary email.');
      }

    } catch (error) {
      console.error('Error running daily summary job:', error);
    }
  }, {
    scheduled: true,
    timezone: "UTC" // Or your preferred timezone
  });
};

module.exports = {
  startDailySummary,
};
