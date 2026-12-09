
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

const sendAccountDeletionVerificationEmail = async ({
  email,
  firstName,
  verificationUrl,
}) => {
  const mailer = getTransporter();

  await mailer.sendMail({
    from: env.mail.from,
    to: email,
    subject: "Verify your RentDocs account deletion request",
    text: [
      `Hello ${firstName || "there"},`,
      "",
      "We received a request to delete your RentDocs account.",
      "",
      `To verify this request, open: ${verificationUrl}`,
      "",
      "This verification link expires in 30 minutes and can only be used once.",
      "Your account will not be deleted simply by requesting this link.",
      "If you did not make this request, you can ignore this email and contact RentDocs support.",
      "",
      "RentDocs Support",
      "rentdocssupport@gmail.com",
    ].join("\n"),
    html: `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#222;line-height:1.6">
        <h2>Verify your account deletion request</h2>
        <p>Hello ${String(firstName || "there").replace(/[&<>"']/g, "")},</p>
        <p>We received a request to delete your RentDocs account.</p>
        <p>
          <a href="${verificationUrl}"
             style="display:inline-block;padding:12px 20px;background:#b42318;color:#fff;text-decoration:none;border-radius:6px">
            Verify deletion request
          </a>
        </p>
        <p>This link expires in 30 minutes and can only be used once.</p>
        <p><strong>Your account will not be deleted simply by requesting this link.</strong></p>
        <p>If you did not make this request, ignore this email and contact
        <a href="mailto:rentdocssupport@gmail.com">RentDocs Support</a>.</p>
      </div>
    `,
  });
};

module.exports = {
  sendPasswordResetEmail,
  sendAccountDeletionVerificationEmail,
};
