const nodemailer = require('nodemailer');

function getTransporter() {
  const user = process.env.SMTP_USER ? String(process.env.SMTP_USER).trim() : '';
  const pass = process.env.SMTP_PASS ? String(process.env.SMTP_PASS).replace(/\s+/g, '') : '';

  if (!user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
      user,
      pass,
    },
  });
}

/**
 * Send a 6-digit email verification code via Gmail SMTP.
 * Falls back gracefully to console logging if SMTP fails.
 */
async function sendVerificationEmail(toEmail, userName, verificationCode) {
  console.log(`\n======================================================`);
  console.log(`📧 [EMAIL VERIFICATION CODE]`);
  console.log(`Recipient: ${toEmail}`);
  console.log(`6-Digit OTP Code: ${verificationCode}`);
  console.log(`======================================================\n`);

  const transporter = getTransporter();
  if (!transporter) {
    console.warn('⚠️ SMTP_USER or SMTP_PASS not configured in .env; skipping real email send.');
    return { sent: false, error: 'SMTP credentials not configured' };
  }

  const fromEmail = process.env.SMTP_USER;
  const displayName = userName || toEmail.split('@')[0];

  const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 520px; margin: 0 auto; background: #0a0d14; color: #f3f4f6; border: 1px solid #1e293b; border-radius: 16px; overflow: hidden;">
      <div style="background: linear-gradient(135deg, #007BFF 0%, #0056b3 100%); padding: 24px 28px; text-align: center;">
        <h1 style="margin: 0; font-size: 20px; color: #ffffff; letter-spacing: -0.02em;">⚡ Student Micro-Job Marketplace</h1>
        <p style="margin: 6px 0 0; font-size: 13px; color: rgba(255,255,255,0.85);">Email Address Verification</p>
      </div>
      <div style="padding: 28px;">
        <p style="margin: 0 0 14px; font-size: 15px; color: #e2e8f0;">Hi <strong>${displayName}</strong>,</p>
        <p style="margin: 0 0 22px; font-size: 14px; line-height: 1.6; color: #94a3b8;">
          Welcome to Student Micro-Job Marketplace! Use the 6-digit verification code below to activate your account:
        </p>
        <div style="background: #05070b; border: 1px solid #007BFF; border-radius: 12px; padding: 18px; text-align: center; margin-bottom: 22px;">
          <span style="font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #389bff; font-family: monospace;">${verificationCode}</span>
        </div>
        <p style="margin: 0; font-size: 12px; color: #64748b; line-height: 1.5;">
          This code expires in 24 hours. If you did not create an account, you can safely ignore this email.
        </p>
      </div>
    </div>
  `;

  try {
    const info = await transporter.sendMail({
      from: `"Student Micro-Job Marketplace" <${fromEmail}>`,
      to: toEmail,
      subject: `Your Verification Code: ${verificationCode} — Micro-Job Marketplace`,
      text: `Hi ${displayName},\n\nYour 6-digit verification code is: ${verificationCode}\n\nThis code expires in 24 hours.`,
      html,
    });
    console.log(`✅ Verification email sent to ${toEmail} (MessageId: ${info.messageId})`);
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    console.error(`❌ Failed to send verification email to ${toEmail}:`, err.message);
    return { sent: false, error: err.message };
  }
}

module.exports = { sendVerificationEmail };
