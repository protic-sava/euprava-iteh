import nodemailer from 'nodemailer';
import { config } from '../../config.js';

const transporter = nodemailer.createTransport({
  host: config.smtp.host,
  port: config.smtp.port,
  secure: false,
  ...(config.smtp.user && { auth: { user: config.smtp.user, pass: config.smtp.password } }),
});

// Email delivery must never break the main request, so errors are only logged.
export async function sendMail({ to, subject, html, text }) {
  if (!config.smtp.enabled) return;
  try {
    await transporter.sendMail({ from: config.smtp.from, to, subject, html, text });
  } catch (err) {
    console.error(`Failed to send email to ${to}: ${err.message}`);
  }
}
