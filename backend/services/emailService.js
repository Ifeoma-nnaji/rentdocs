"use strict";

const env = require("../config/env.config");

const SENDLIBERTY_URL = "https://sendliberty.com/api/send";
const REQUEST_TIMEOUT_MS = 15000;

const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });

const getSendlibertyConfig = () => {
  const { apiKey, from } = env.sendliberty || {};

  if (!apiKey || !from) {
    const error = new Error(
      "Email service is not configured. Set SL_API_KEY and SL_FROM in the backend environment."
    );

    error.code = "EMAIL_NOT_CONFIGURED";
    throw error;
  }

  return { apiKey, from };
};

const sendWithSendliberty = async ({ to, subject, text, html }) => {
  const { apiKey, from } = getSendlibertyConfig();

  const requestBody = {
    from,
    to,
    subject,
    text,
    html,
  };

  const makeRequest = async () => {
    let response;

    try {
      response = await fetch(SENDLIBERTY_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (cause) {
      const error = new Error(
        `Could not connect to Sendliberty: ${cause.message}`
      );

      error.code = "EMAIL_PROVIDER_CONNECTION_ERROR";
      throw error;
    }

    const responseText = await response.text();
    let result = {};

    if (responseText) {
      try {
        result = JSON.parse(responseText);
      } catch {
        result = { message: responseText };
      }
    }

    if (!response.ok || result.success === false) {
      const detail =
        result.message ||
        result.error ||
        `Sendliberty returned HTTP ${response.status}.`;

      const error = new Error(
        `Sendliberty email request failed: ${detail}`
      );

      error.code =
        response.status === 429
          ? "EMAIL_RATE_LIMITED"
          : "EMAIL_PROVIDER_ERROR";
      error.status = response.status;
      error.retryAfter = response.headers.get("retry-after");
      throw error;
    }

    return result;
  };

  try {
    return await makeRequest();
  } catch (error) {
    if (error.status !== 429) {
      throw error;
    }

    const retryAfterSeconds = Number(error.retryAfter);
    const delayMs =
      Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0
        ? Math.min(retryAfterSeconds, 30) * 1000
        : 1000;

    await new Promise((resolve) => setTimeout(resolve, delayMs));
    return makeRequest();
  }
};

const sendPasswordResetEmail = async ({ email, resetUrl }) => {
  const safeResetUrl = escapeHtml(resetUrl);

  return sendWithSendliberty({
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
          <a href="${safeResetUrl}"
             style="display:inline-block;padding:12px 20px;background:#2563eb;color:#fff;text-decoration:none;border-radius:6px">
            Reset Password
          </a>
        </p>
        <p>This link expires in 30 minutes and can only be used once.</p>
        <p>If you did not request a password reset, you can safely ignore this email.</p>
      </div>
    `,
  });
};

const sendAccountDeletionVerificationEmail = async ({
  email,
  firstName,
  verificationUrl,
}) => {
  const safeFirstName = escapeHtml(firstName || "there");
  const safeVerificationUrl = escapeHtml(verificationUrl);

  return sendWithSendliberty({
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
        <p>Hello ${safeFirstName},</p>
        <p>We received a request to delete your RentDocs account.</p>
        <p>
          <a href="${safeVerificationUrl}"
             style="display:inline-block;padding:12px 20px;background:#b42318;color:#fff;text-decoration:none;border-radius:6px">
            Verify deletion request
          </a>
        </p>
        <p>This verification link expires in 30 minutes and can only be used once.</p>
        <p><strong>Your account will not be deleted simply by requesting this link.</strong></p>
        <p>If you did not make this request, ignore this email and contact
        <a href="mailto:rentdocssupport@gmail.com">RentDocs Support</a>.</p>
      </div>
    `,
  });
};

const sendEmailVerificationEmail = async ({
  email,
  firstName,
  verificationUrl,
}) => {
  const safeFirstName = escapeHtml(firstName || "there");
  const safeVerificationUrl = escapeHtml(verificationUrl);

  return sendWithSendliberty({
    to: email,
    subject: "Verify your email address for RentDocs",
    text: [
      `Hello ${firstName || "there"},`,
      "",
      "Thank you for creating a RentDocs account.",
      "Please verify your email address by opening the link below:",
      verificationUrl,
      "",
      "This link expires in 24 hours and can only be used once.",
      "If you did not create a RentDocs account, you can ignore this email.",
      "",
      "RentDocs Support",
    ].join("\n"),
    html: `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#222;line-height:1.65">
        <div style="display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;background:#6d4aff;color:#fff;border-radius:12px;font-size:22px;font-weight:700">R</div>
        <h2 style="margin:22px 0 10px">Verify your email address</h2>
        <p>Hello ${safeFirstName},</p>
        <p>Thank you for creating a RentDocs account. Please confirm that this is your email address to finish setting up your account.</p>
        <p style="margin:26px 0">
          <a href="${safeVerificationUrl}"
             style="display:inline-block;padding:13px 22px;background:#6d4aff;color:#fff;text-decoration:none;border-radius:8px;font-weight:700">
            Verify email address
          </a>
        </p>
        <p>This link expires in 24 hours and can only be used once.</p>
        <p>If you did not create a RentDocs account, you can safely ignore this email.</p>
        <p style="margin-top:28px;color:#777;font-size:13px">RentDocs Support</p>
      </div>
    `,
  });
};

module.exports = {
  sendPasswordResetEmail,
  sendAccountDeletionVerificationEmail,
  sendEmailVerificationEmail,
};
