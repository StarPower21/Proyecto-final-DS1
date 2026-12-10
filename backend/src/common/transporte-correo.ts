/** Transporte compartido: Gmail SMTP local o API HTTPS de Brevo en Render. */
export interface TransporteCorreo {
  sendMail(options: object): Promise<unknown>;
  close(): void;
}

type Mensaje = { from: { name: string; address: string }; to: string; subject: string; text: string };

function proveedor(): string {
  return (process.env.MAIL_PROVIDER ?? 'smtp').trim().toLowerCase();
}

export function transporteDisponible(): boolean {
  if (process.env.MAIL_ENABLED !== 'true' || !process.env.MAIL_USER?.trim()) return false;
  if (proveedor() === 'brevo') return !!process.env.BREVO_API_KEY?.trim();
  return proveedor() === 'smtp' && !!process.env.MAIL_APP_PASSWORD?.replace(/\s/g, '');
}

export function crearTransporteCorreo(): TransporteCorreo {
  if (!transporteDisponible()) throw new Error('Transporte de correo no configurado');
  const user = process.env.MAIL_USER!.trim();
  if (proveedor() === 'smtp') {
    const nodemailer = require('nodemailer') as { createTransport(config: object): TransporteCorreo };
    return nodemailer.createTransport({ host: 'smtp.gmail.com', port: 465, secure: true,
      auth: { user, pass: process.env.MAIL_APP_PASSWORD!.replace(/\s/g, '') },
      connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000 });
  }
  const key = process.env.BREVO_API_KEY!.trim();
  return {
    async sendMail(options: object): Promise<unknown> {
      const m = options as Mensaje;
      const r = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(15000),
        headers: { 'api-key': key, 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ sender: { name: m.from.name, email: user },
          to: [{ email: m.to }], subject: m.subject, textContent: m.text }),
      });
      if (!r.ok) { await r.body?.cancel(); throw new Error(`Brevo HTTP ${r.status}`); }
      return r.json();
    },
    close() {},
  };
}
