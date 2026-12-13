const nodemailer = require('nodemailer');

// Sends an email from the Gmail account in .env (EMAIL_USER and EMAIL_PASS)
async function sendEmail(to, subject, text) {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });
  await transporter.sendMail({ from: `VenueGo <${process.env.EMAIL_USER}>`, to, subject, text });
}

module.exports = sendEmail;
