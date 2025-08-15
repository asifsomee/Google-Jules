const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.M365_SMTP_HOST,
  port: process.env.M365_SMTP_PORT,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.M365_USER,
    pass: process.env.M365_PASSWORD,
  },
});

const sendEmail = async ({ to, subject, text, html }) => {
  try {
    const info = await transporter.sendMail({
      from: `"IT Ticketing System" <${process.env.M365_USER}>`,
      to,
      subject,
      text,
      html,
    });
    console.log('Message sent: %s', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    // In a real app, you might have more robust error handling or a fallback
  }
};

module.exports = { sendEmail };
