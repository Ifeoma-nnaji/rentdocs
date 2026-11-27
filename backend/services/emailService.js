
"use strict";

const nodemailer = require("nodemailer");
const env = require("../config/env.config");

let transporter;

const getTransporter = () => {
  if (
    !env.mail.host ||
    !env.mail.user ||
    !env.mail.password ||
    !env.mail.from
  ) {
    const error = new Error(
      "Email service is not configured. Set the SMTP environment variables."
    );

    error.code = "EMAIL_NOT_CONFIGURED";
    throw error;
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.mail.host,
      port: env.mail.port,
      secure: env.mail.secure,
      auth: {
        user: env.mail.user,
        pass: env.mail.password,
      },
    });
  }

  return transporter;
};

const sendPasswordResetEmail = async ({ email, resetUrl }) => {
  const mailer = getTransporter();

  await mailer.sendMail({
    from: env.mail.from,
    to: email,
    subject: "Reset your RentDocs password",
    text: [
      "We received a request to reset your RentDocs password.",
      "",
      `Use this link to reset your password: ${resetUrl}`,
      "",
      "This link expires in 30 minutes and can only be used once.",
      "If you did not request a password reset, you can ignore this email.",
    ].join("\n"),
    html: `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#222">
        <h2>Reset your RentDocs password</h2>
        <p>We received a request to reset your RentDocs password.</p>
        <p>
          <a href="${resetUrl}"
             style="display:inline-block;padding:12px 20px;background:#2563eb;color:#fff;text-decoration:none;border-radius:6px">
            Reset Password
          </a>
        </p>
        <p>This link expires in 30 minutes and can only be used once.</p>
        <p>If you did not request this, you can safely ignore this email.</p>
      </div>
    `,
  });
};

module.exports = {
  sendPasswordResetEmail,
};
