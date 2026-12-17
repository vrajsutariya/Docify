import nodemailer from 'nodemailer';

let transporter = null;

/**
 * Lazily create and cache the Nodemailer Gmail transporter.
 */
const getTransporter = () => {
  if (transporter) return transporter;

  const user = process.env.EMAIL_USER;
  const pass = (process.env.EMAIL_PASS || '').replace(/\s+/g, '');

  if (!user || !pass) {
    throw new Error('Email service is not configured. Missing EMAIL_USER or EMAIL_PASS.');
  }

  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user,
      pass,
    },
  });

  return transporter;
};

/**
 * Send a welcome / registration confirmation email to a newly registered user.
 */
export const sendRegistrationEmail = async ({ to, name }) => {
  const mailer = getTransporter();
  const fromAddress = process.env.EMAIL_USER;
  const safeName = name || 'there';

  const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #0b1329; color: #f1f5f9; border-radius: 16px; overflow: hidden; border: 1px solid #1e293b;">
      <div style="background: linear-gradient(135deg, #06b6d4, #0891b2); padding: 28px 24px; text-align: center;">
        <h1 style="margin: 0; font-size: 24px; font-weight: 800; color: #030712; letter-spacing: -0.5px;">Welcome to Docify</h1>
        <p style="margin: 6px 0 0; font-size: 13px; color: #082f49; font-weight: 600;">One Platform. End-to-End Document &amp; Data Intelligence.</p>
      </div>
      <div style="padding: 28px 24px; line-height: 1.6; font-size: 14px; color: #cbd5e1;">
        <p style="margin-top: 0;">Hi <strong style="color: #ffffff;">${safeName}</strong>,</p>
        <p>Your Docify account (<strong style="color: #22d3ee;">${to}</strong>) has been created successfully.</p>
        <p>You can now sign in and start using <strong>DocuMind</strong>, <strong>DataInsight</strong>, and <strong>SmartTools</strong>.</p>
        <div style="margin: 24px 0; padding: 14px 16px; background: #060b1b; border: 1px solid #1e293b; border-radius: 10px; font-size: 12px; color: #94a3b8;">
          If you did not create this account, please ignore this email or contact support.
        </div>
        <p style="margin-bottom: 0; font-size: 12px; color: #64748b;">— The Docify Team</p>
      </div>
    </div>
  `;

  return mailer.sendMail({
    from: `"Docify" <${fromAddress}>`,
    to,
    subject: 'Welcome to Docify — Account Created Successfully',
    text: `Hi ${safeName},\n\nYour Docify account (${to}) has been created successfully. You can now sign in and start using Docify.\n\n— The Docify Team`,
    html,
  });
};

/**
 * Send a 6-digit OTP email for password reset verification.
 */
export const sendPasswordResetOtpEmail = async ({ to, name, otp }) => {
  const mailer = getTransporter();
  const fromAddress = process.env.EMAIL_USER;
  const safeName = name || 'User';

  const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #0b1329; color: #f1f5f9; border-radius: 16px; overflow: hidden; border: 1px solid #1e293b;">
      <div style="background: linear-gradient(135deg, #06b6d4, #0891b2); padding: 24px; text-align: center;">
        <h1 style="margin: 0; font-size: 22px; font-weight: 800; color: #030712;">Password Reset OTP</h1>
        <p style="margin: 4px 0 0; font-size: 12px; color: #082f49; font-weight: 600;">Docify Account Security</p>
      </div>
      <div style="padding: 28px 24px; line-height: 1.6; font-size: 14px; color: #cbd5e1;">
        <p style="margin-top: 0;">Hi <strong style="color: #ffffff;">${safeName}</strong>,</p>
        <p>Use the verification code below to reset your Docify password. This OTP is valid for <strong>10 minutes</strong>.</p>
        <div style="margin: 24px 0; text-align: center;">
          <span style="display: inline-block; padding: 14px 28px; font-size: 28px; font-weight: 800; letter-spacing: 8px; color: #22d3ee; background: #060b1b; border: 1px solid #06b6d4; border-radius: 12px; font-family: monospace;">
            ${otp}
          </span>
        </div>
        <p style="font-size: 12px; color: #94a3b8;">If you didn't request a password reset, you can safely ignore this email.</p>
        <p style="margin-bottom: 0; font-size: 12px; color: #64748b;">— The Docify Team</p>
      </div>
    </div>
  `;

  return mailer.sendMail({
    from: `"Docify Security" <${fromAddress}>`,
    to,
    subject: `${otp} is your Docify Password Reset OTP`,
    text: `Hi ${safeName},\n\nYour Docify password reset OTP is: ${otp}\nThis code is valid for 10 minutes.\n\nIf you did not request this, please ignore this email.\n\n— The Docify Team`,
    html,
  });
};

/**
 * Send a 6-digit OTP email for new account registration verification.
 */
export const sendRegistrationOtpEmail = async ({ to, name, otp }) => {
  const mailer = getTransporter();
  const fromAddress = process.env.EMAIL_USER;
  const safeName = name || 'there';

  const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #0b1329; color: #f1f5f9; border-radius: 16px; overflow: hidden; border: 1px solid #1e293b;">
      <div style="background: linear-gradient(135deg, #06b6d4, #0891b2); padding: 24px; text-align: center;">
        <h1 style="margin: 0; font-size: 22px; font-weight: 800; color: #030712;">Verify Your Email</h1>
        <p style="margin: 4px 0 0; font-size: 12px; color: #082f49; font-weight: 600;">Docify Account Registration</p>
      </div>
      <div style="padding: 28px 24px; line-height: 1.6; font-size: 14px; color: #cbd5e1;">
        <p style="margin-top: 0;">Hi <strong style="color: #ffffff;">${safeName}</strong>,</p>
        <p>Use the verification code below to complete your Docify registration. This OTP is valid for <strong>10 minutes</strong>.</p>
        <div style="margin: 24px 0; text-align: center;">
          <span style="display: inline-block; padding: 14px 28px; font-size: 28px; font-weight: 800; letter-spacing: 8px; color: #22d3ee; background: #060b1b; border: 1px solid #06b6d4; border-radius: 12px; font-family: monospace;">
            ${otp}
          </span>
        </div>
        <p style="font-size: 12px; color: #94a3b8;">If you didn't try to create a Docify account, you can safely ignore this email.</p>
        <p style="margin-bottom: 0; font-size: 12px; color: #64748b;">— The Docify Team</p>
      </div>
    </div>
  `;

  return mailer.sendMail({
    from: `"Docify" <${fromAddress}>`,
    to,
    subject: `${otp} is your Docify Registration OTP`,
    text: `Hi ${safeName},\n\nYour Docify registration OTP is: ${otp}\nThis code is valid for 10 minutes.\n\nIf you did not request this, please ignore this email.\n\n— The Docify Team`,
    html,
  });
};

export default {
  sendRegistrationEmail,
  sendRegistrationOtpEmail,
  sendPasswordResetOtpEmail,
};
