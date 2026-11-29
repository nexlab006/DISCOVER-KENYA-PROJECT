const path = require("path");
const fs = require("fs");
const express = require("express");
const nodemailer = require("nodemailer");

// Load environment variables from server/.env when present.
const envPath = path.join(__dirname, ".env");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}


const app = express();
const PORT = Number(process.env.PORT) || 3000;
const PROJECT_ROOT = path.join(__dirname, "..");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Allow local development from Live Server/file-server origins.
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  }
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

// Serve the static website files.
app.use(express.static(PROJECT_ROOT));

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function createTransporter() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT) || 587;
  const secure = String(process.env.SMTP_SECURE).toLowerCase() === "true";
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    const missing = ["SMTP_HOST", "SMTP_USER", "SMTP_PASS"].filter(
      (key) => !process.env[key]
    );
    const error = new Error(
      `Missing email configuration: ${missing.join(", ")}. ` +
        "Copy server/.env.example to server/.env and fill in your SMTP details."
    );
    error.statusCode = 500;
    throw error;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });
}

app.post("/api/plan-trip", async (req, res) => {
  try {
    const firstName = String(req.body.firstName || "").trim();
    const lastName = String(req.body.lastName || "").trim();
    const email = String(req.body.email || "").trim();
    const travelDate = String(req.body.travelDate || "").trim();
    const travellers = String(req.body.travellers || "").trim();
    const message = String(req.body.message || "").trim();

    const errors = {};
    if (!firstName) errors.firstName = "First name is required.";
    if (!lastName) errors.lastName = "Last name is required.";
    if (!email) errors.email = "Email address is required.";
    else if (!isValidEmail(email)) errors.email = "Please enter a valid email address.";

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        ok: false,
        message: "Please correct the highlighted fields before submitting.",
        errors,
      });
    }

    const emailConfigured = process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS;
    if (!emailConfigured) {
      return res.status(503).json({
        ok: false,
        message:
          "The enquiry form is temporarily unavailable because email is not configured. Please email us directly at discoverkenya@gmail.com.",
      });
    }

    const toEmail = process.env.TO_EMAIL || "discoverkenya@gmail.com";
    const fromEmail =
      process.env.FROM_EMAIL || process.env.SMTP_USER || toEmail;
    const subject = `New trip enquiry from ${firstName} ${lastName}`;

    const text = [
      "New Discover Kenya trip enquiry",
      "",
      `First name: ${firstName}`,
      `Last name: ${lastName}`,
      `Email: ${email}`,
      `Travel date: ${travelDate || "Not specified"}`,
      `Travellers: ${travellers || "Not specified"}`,
      "",
      "Message:",
      message || "No message provided.",
    ].join("\n");

    const html = `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#222;max-width:640px">
        <h2 style="margin-bottom:8px;color:#1f4d3a">New Discover Kenya Trip Enquiry</h2>
        <p style="margin-top:0;color:#555">A visitor submitted the Plan Your Trip form.</p>
        <table style="border-collapse:collapse;width:100%">
          <tr><td style="padding:8px 0;font-weight:bold;width:180px">First name</td><td style="padding:8px 0">${escapeHtml(firstName)}</td></tr>
          <tr><td style="padding:8px 0;font-weight:bold">Last name</td><td style="padding:8px 0">${escapeHtml(lastName)}</td></tr>
          <tr><td style="padding:8px 0;font-weight:bold">Email</td><td style="padding:8px 0">${escapeHtml(email)}</td></tr>
          <tr><td style="padding:8px 0;font-weight:bold">Travel date</td><td style="padding:8px 0">${escapeHtml(travelDate || "Not specified")}</td></tr>
          <tr><td style="padding:8px 0;font-weight:bold">Travellers</td><td style="padding:8px 0">${escapeHtml(travellers || "Not specified")}</td></tr>
        </table>
        <h3 style="margin-top:24px;color:#1f4d3a">Message</h3>
        <p style="white-space:pre-wrap">${escapeHtml(message || "No message provided.")}</p>
      </div>
    `;

    const transporter = createTransporter();
    await transporter.sendMail({
      from: fromEmail,
      to: toEmail,
      replyTo: email,
      subject,
      text,
      html,
    });

    return res.status(200).json({
      ok: true,
      message: "Thank you! We have received your enquiry and will reply within 24 hours.",
    });
  } catch (error) {
    console.error("Plan trip submission failed:", error);

    const isConfigError =
      typeof error.message === "string" &&
      error.message.includes("Missing email configuration");
    const statusCode = error.statusCode || 500;

    let message = "Something went wrong while sending your enquiry. Please try again.";
    if (isConfigError) {
      message =
        "Email service is not configured yet. Please contact us directly at discoverkenya@gmail.com.";
    } else if (error.code === "EAUTH") {
      message =
        "Email authentication failed on the server. Please contact us directly at discoverkenya@gmail.com.";
    } else if (error.code === "ESOCKET" || error.code === "ECONNECTION" || error.code === "ETIMEDOUT") {
      message =
        "The email service is temporarily unavailable. Please try again in a few minutes.";
    } else if (statusCode >= 400 && statusCode < 500 && error.message) {
      message = error.message;
    } else if (statusCode >= 500) {
      message = "We could not send your enquiry right now. Please try again later.";
    }

    return res.status(statusCode).json({
      ok: false,
      message,
      ...(process.env.NODE_ENV !== "production" && error.code ? { code: error.code } : {}),
    });
  }
});

// Fallback: serve plan page for unknown non-API GET routes in simple static setups.
app.use((req, res, next) => {
  if (req.method === "GET" && !req.path.startsWith("/api/")) {
    return res.sendFile(path.join(PROJECT_ROOT, "index.html"));
  }
  return next();
});

app.listen(PORT, () => {
  console.log(`Discover Kenya server running at http://localhost:${PORT}`);
});
