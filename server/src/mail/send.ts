import { createTransport } from 'nodemailer';
import { config } from '../config.js';

// Mail to a reader, from alcove's mailbox through its mail server (SMTP):
// plain words, and the same as a page, for the mail apps that show one.
// With no server set (in development, in the tests), what would be sent
// is written to the log instead, and in the tests kept (`outbox`) for
// them to read.

export type Mail = { to: string; subject: string; text: string; html: string };

export const outbox: Mail[] = [];

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM } = config;

// Over TLS from the first word (465), or made so after (587)
const transport =
  SMTP_HOST && SMTP_USER && SMTP_PASS
    ? createTransport({
        host: SMTP_HOST,
        port: SMTP_PORT,
        secure: SMTP_PORT === 465,
        auth: { user: SMTP_USER, pass: SMTP_PASS },
      })
    : null;

export async function sendMail(mail: Mail) {
  if (!transport) {
    if (config.NODE_ENV === 'test') outbox.push(mail);
    else console.info(`Mail to ${mail.to}: ${mail.subject}\n${mail.text}`);
    return;
  }
  try {
    await transport.sendMail({
      // The mailbox's own address: mail servers send only as that
      from: MAIL_FROM ?? `alcove <${SMTP_USER}>`,
      ...mail,
    });
  } catch (err) {
    console.error(`Mail to ${mail.to} not sent:`, err);
  }
}
