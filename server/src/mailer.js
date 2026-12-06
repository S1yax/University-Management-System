// Sends email. Used for the one-time password links.
//
// SMTP_URL set      -> real email through that server, e.g. smtps://user:pass@smtp.example.com:465
//                      (MAIL_FROM is the sender address, e.g. "KBTU Portal <no-reply@kbtu.kz>")
// SMTP_URL not set  -> development only: the message is printed in the server console
//                      and kept in memory (the tests read it). In production this is an error,
//                      so a link is never shown anywhere except the person's mailbox.
import nodemailer from 'nodemailer';

export const devOutbox = [];
let transport;
let transportUrl;

export class MailNotConfigured extends Error {}

export async function sendMail({ to, subject, text }) {
  const url = process.env.SMTP_URL;
  if (!url) {
    if (process.env.NODE_ENV === 'production') throw new MailNotConfigured('SMTP_URL is not set.');
    devOutbox.push({ to, subject, text, at: new Date() });
    if (devOutbox.length > 50) devOutbox.shift();
    if (process.env.MAIL_LOG !== 'false') console.log('[dev mail] to ' + to + ': ' + subject + '\n' + text);
    return;
  }
  if (!transport || transportUrl !== url) {
    transport = nodemailer.createTransport(url);
    transportUrl = url;
  }
  await transport.sendMail({ from: process.env.MAIL_FROM || 'KBTU Portal <no-reply@kbtu.kz>', to, subject, text });
}
