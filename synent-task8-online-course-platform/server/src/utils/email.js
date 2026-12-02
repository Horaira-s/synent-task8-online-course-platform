import nodemailer from 'nodemailer';

function hasSMTP() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

export async function sendEmail({ to, subject, html }) {
  if (!hasSMTP()) {
    console.log(`\\n[DEV EMAIL] To: ${to}\\nSubject: ${subject}\\n${html.replace(/<[^>]*>/g, ' ')}\\n`);
    return;
  }
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE).toLowerCase() === 'true',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
  await transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to, subject, html
  });
}
