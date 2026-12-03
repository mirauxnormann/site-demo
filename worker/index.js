// Worker du site Les Toits de l'Île : sert les pages du site et envoie les demandes de devis par email.
import { EmailMessage } from 'cloudflare:email';

const FROM = 'devis@lestoitsdelile.re';
const TO = 'lestoitsdelile@gmail.com';

const clean = (v, max) => String(v ?? '').replace(/\r/g, '').trim().slice(0, max);
const oneLine = (v, max) => clean(v, max).replace(/\n/g, ' ');
const b64 = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

async function sendQuote(request, env) {
  let d;
  try { d = await request.json(); } catch { return json({ success: false }, 400); }
  if (d.botcheck) return json({ success: true }); // robot : on fait semblant
  const nom = oneLine(d.nom, 100);
  const tel = oneLine(d.tel, 40);
  if (!nom || !tel) return json({ success: false, message: 'Nom et téléphone obligatoires' }, 400);
  const email = oneLine(d.email, 120);
  const validEmail = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email);

  const text = [
    'Nouvelle demande de devis depuis le site lestoitsdelile.re',
    '',
    `Nom : ${nom}`,
    `Téléphone : ${tel}`,
    `Email : ${email || 'non renseigné'}`,
    `Type de travaux : ${oneLine(d.service, 100) || 'non précisé'}`,
    '',
    'Message :',
    clean(d.message, 5000) || '(aucun)'
  ].join('\n');

  const headers = [
    `From: "Site Les Toits de l'Ile" <${FROM}>`,
    `To: ${TO}`,
    `Subject: =?UTF-8?B?${b64(`Nouvelle demande de devis — ${nom}`)}?=`,
    `Message-ID: <${crypto.randomUUID()}@lestoitsdelile.re>`,
    `Date: ${new Date().toUTCString()}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64'
  ];
  if (validEmail) headers.push(`Reply-To: ${email}`);
  const raw = headers.join('\r\n') + '\r\n\r\n' + b64(text).replace(/.{76}/g, '$&\r\n');

  try {
    await env.DEVIS.send(new EmailMessage(FROM, TO, raw));
    return json({ success: true });
  } catch (err) {
    console.error('Envoi email devis :', err);
    return json({ success: false }, 500);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Une seule adresse pour Google : www.lestoitsdelile.re → lestoitsdelile.re
    if (url.hostname === 'www.lestoitsdelile.re') {
      url.hostname = 'lestoitsdelile.re';
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname === '/api/devis') {
      if (request.method !== 'POST') return json({ success: false }, 405);
      return sendQuote(request, env);
    }
    return env.ASSETS.fetch(request);
  }
};
