const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { isAuthenticated, hasRole } = require('../middleware/authMiddleware');

// Protect all admin routes
router.use(isAuthenticated, hasRole(['admin', 'agent']));

// Admin dashboard
router.get('/dashboard', adminController.getDashboard);

// Ticket management
router.get('/tickets', adminController.getTicketManagement);
router.post('/tickets/:id', hasRole(['admin']), adminController.updateTicket); // Only admins can update

// Settings routes
router.get('/settings', hasRole(['admin']), adminController.getSettingsPage);
router.post('/settings', hasRole(['admin']), adminController.updateSettings);

// Reporting routes (to be implemented)
// router.get('/reports', adminController.getReportsPage);
// router.get('/reports/csv', adminController.exportCsv);
// router.get('/reports/pdf', adminController.exportPdf);

module.exports = router;
