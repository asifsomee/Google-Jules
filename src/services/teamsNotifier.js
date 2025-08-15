const axios = require('axios');
const db = require('../../config/db');

const sendTeamsNotification = async (message) => {
  try {
    const enabledSetting = await db('settings').where({ key: 'teams_notifications_enabled' }).first();
    if (!enabledSetting || enabledSetting.value !== 'true') {
      return; // Notifications are disabled
    }

    const webhookUrlSetting = await db('settings').where({ key: 'teams_webhook_url' }).first();
    const webhookUrl = webhookUrlSetting ? webhookUrlSetting.value : null;

    if (!webhookUrl) {
      console.warn('Teams webhook URL is not set. Skipping notification.');
      return;
    }

    // Teams uses a specific JSON structure called an "Adaptive Card"
    const card = {
      "@type": "MessageCard",
      "@context": "http://schema.org/extensions",
      "themeColor": "0076D7", // Blue
      "summary": "New Ticket Notification",
      "sections": [{
        "activityTitle": "IT Ticketing System",
        "activitySubtitle": message,
        "markdown": true
      }]
    };

    await axios.post(webhookUrl, card, {
      headers: { 'Content-Type': 'application/json' }
    });

    console.log('Teams notification sent successfully.');
  } catch (error) {
    console.error('Error sending Teams notification:', error.message);
  }
};

module.exports = {
  sendTeamsNotification,
};
