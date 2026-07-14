import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const isEmailConfigured = 
  process.env.EMAIL_USER && 
  process.env.EMAIL_USER !== 'dummy_user' &&
  process.env.EMAIL_PASS && 
  process.env.EMAIL_PASS !== 'dummy_pass';

let transporter;

if (isEmailConfigured) {
  transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.mailtrap.io',
    port: parseInt(process.env.EMAIL_PORT || '2525'),
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
  console.log('Nodemailer transporter configured.');
} else {
  console.warn('Nodemailer using console logging fallback due to default/missing credentials.');
}

const sendEmail = async ({ to, subject, text, html }) => {
  if (isEmailConfigured && transporter) {
    try {
      const info = await transporter.sendMail({
        from: `"AI Recruitment Platform" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        text,
        html,
      });
      console.log(`Email sent: ${info.messageId}`);
      return info;
    } catch (error) {
      console.error(`Email sending error: ${error.message}`);
      // Log to console as fallback anyway
      console.log(`[MOCKED EMAIL] To: ${to}\nSubject: ${subject}\nBody: ${text || html}`);
      return { messageId: 'mock-id-' + Date.now() };
    }
  } else {
    console.log(`\n================ MOCK EMAIL SENT ================`);
    console.log(`To:      ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Content:\n${text || html}`);
    console.log(`=================================================\n`);
    return { messageId: 'mock-id-' + Date.now() };
  }
};

export default sendEmail;
export { isEmailConfigured };
