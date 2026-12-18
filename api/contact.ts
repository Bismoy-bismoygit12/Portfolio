import type { ApiRequest, ApiResponse } from './_lib/http.js';
import nodemailer from 'nodemailer';
import { getClientIp, readJsonBody, sendJson, verifyCsrfProtection } from './_lib/http.js';

const contactRateWindow = new Map<string, { count: number; resetAt: number }>();

function checkContactRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = contactRateWindow.get(ip);
  if (!entry || entry.resetAt <= now) {
    contactRateWindow.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 5) {
    return false;
  }
  entry.count += 1;
  return true;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if ((req.method || 'GET').toUpperCase() !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  if (!verifyCsrfProtection(req)) {
    return sendJson(res, 403, { ok: false, error: 'Invalid request origin.' });
  }

  const ip = getClientIp(req);
  if (!checkContactRateLimit(ip)) {
    return sendJson(res, 429, {
      ok: false,
      error: 'Too many messages sent recently. Please try again in 15 minutes.',
    });
  }

  try {
    const body = (await readJsonBody(req, 64 * 1024)) as Record<string, unknown>;

    // Spam honeypot check: silently accept bots without sending email
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      return sendJson(res, 200, { ok: true });
    }

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (/[\r\n]/.test(name) || /[\r\n]/.test(subject) || /[\r\n]/.test(email)) {
      return sendJson(res, 400, { ok: false, error: 'Name, email and subject must be a single line.' });
    }

    if (name.length < 2 || name.length > 100) {
      return sendJson(res, 400, { ok: false, error: 'Please enter a valid name (2–100 characters).' });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailPattern.test(email) || email.length > 160) {
      return sendJson(res, 400, { ok: false, error: 'Please enter a valid email address.' });
    }

    if (subject.length < 2 || subject.length > 180) {
      return sendJson(res, 400, { ok: false, error: 'Please enter a subject (2–180 characters).' });
    }

    if (message.length < 10 || message.length > 4000) {
      return sendJson(res, 400, { ok: false, error: 'Message must be between 10 and 4000 characters.' });
    }

    // Gmail delivery: the site signs in to the owner's Gmail with an app password
    // (Google Account > Security > 2-Step Verification > App passwords).
    const gmailUser = process.env.GMAIL_USER?.trim();
    // Google shows the 16 characters in groups of four; the spaces are not part of it
    const gmailAppPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, '');
    const resendKey = process.env.RESEND_API_KEY?.trim();
    const toEmail =
      process.env.CONTACT_TO_EMAIL?.trim() || gmailUser || 'bismoybalaxyz@gmail.com';
    const mailSubject = `[Portfolio] ${subject}`;
    const mailText = `Sender: ${name} <${email}>\nSubject: ${subject}\n\n${message}`;

    if (gmailUser && gmailAppPassword) {
      try {
        const transporter = nodemailer.createTransport({
          host: 'smtp.gmail.com',
          port: 465,
          secure: true,
          auth: { user: gmailUser, pass: gmailAppPassword },
          connectionTimeout: 10_000,
          greetingTimeout: 10_000,
          socketTimeout: 15_000,
        });
        await transporter.sendMail({
          // Gmail only sends as the signed-in account; the visitor goes in Reply-To
          from: { name: `${name} via Portfolio`, address: gmailUser },
          to: toEmail,
          replyTo: { name, address: email },
          subject: mailSubject,
          text: mailText,
        });
        return sendJson(res, 200, { ok: true });
      } catch (mailError) {
        const code = (mailError as { code?: string }).code;
        console.error('Gmail SMTP error:', code, (mailError as Error).message);
        return sendJson(res, 502, {
          ok: false,
          error:
            code === 'EAUTH'
              ? 'Email delivery is misconfigured (Gmail sign-in was rejected). Please email directly.'
              : 'Email delivery failed. Please try again or email directly.',
        });
      }
    }

    if (!resendKey) {
      return sendJson(res, 503, {
        ok: false,
        error: `Email delivery is not configured yet. Please email ${toEmail} directly.`,
      });
    }

    const fromEmail =
      process.env.RESEND_FROM_EMAIL?.trim() || 'Portfolio Transmission <onboarding@resend.dev>';
    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject: mailSubject,
        text: mailText,
      }),
    });

    if (!resendResponse.ok) {
      const errBody = await resendResponse.text();
      console.error('Resend API error:', resendResponse.status, errBody);
      return sendJson(res, 502, {
        ok: false,
        error: 'Email delivery service rejected the request. Please try emailing directly.',
      });
    }

    return sendJson(res, 200, { ok: true });
  } catch (error) {
    console.error('Contact transmission error:', error);
    return sendJson(res, 400, { ok: false, error: 'Invalid transmission payload.' });
  }
}
