import { callLink, contactMessage, replyLink, whatsappLink, type ContactAnswers } from './contact'
import { siteUrl } from './env'

// Los correos no admiten Tailwind ni variables: estos son los mismos tonos de globals.css, escritos a mano.
const C = {
  ground: '#0a0a0a', surface: '#141414', line: '#393d3b', control: '#6b716d',
  ink: '#ffffff', muted: '#b4b9b6', accent: '#21a8f1', action: '#0a6ca1',
}
const FONT = "font-family:Ubuntu,'Segoe UI',Helvetica,Arial,sans-serif;"

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
/** Todo lo que escribe un visitante pasa por aquí antes de entrar en el HTML. */
const safe = (value: string) => value.replace(/[&<>"']/g, (char) => ENTITIES[char])

const buttonCell = (href: string, label: string, main = false) =>
  `<a href="${safe(href)}" style="${FONT}display:inline-block;margin:0 8px 10px 0;padding:14px 24px;border-radius:999px;border:1px solid ${main ? C.action : C.control};background-color:${main ? C.action : C.surface};color:${C.ink};font-size:16px;line-height:20px;font-weight:500;text-decoration:none;">${label}</a>`

const row = (label: string, value: string) =>
  `<tr>
<td valign="top" width="92" style="${FONT}padding:16px 12px 16px 0;border-top:1px solid ${C.line};color:${C.muted};font-size:15px;line-height:24px;">${label}</td>
<td valign="top" style="${FONT}padding:16px 0;border-top:1px solid ${C.line};color:${C.ink};font-size:17px;line-height:24px;word-break:break-word;">${value}</td>
</tr>`

const link = (href: string, label: string) =>
  `<a href="${safe(href)}" style="color:${C.ink};text-decoration:underline;text-decoration-color:${C.accent};">${safe(label)}</a>`

/** Aviso de un mensaje nuevo, con el aspecto del sitio. Tablas y estilos en línea: es lo que entienden los correos. */
export function contactEmail(answers: ContactAnswers, siteName: string): { html: string; text: string } {
  const { reason, topics, name, mail, phone, message } = answers
  const panel = new URL('/admin/mensajes', siteUrl()).href
  const chips = topics.map((topic) =>
    `<span style="display:inline-block;margin:0 6px 6px 0;padding:4px 13px;border:1px solid ${C.control};border-radius:999px;font-size:15px;line-height:20px;">${safe(topic)}</span>`).join('')

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>Mensaje nuevo</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Ubuntu:wght@400;500;700&display=swap');
:root{color-scheme:dark;}
@media (max-width:520px){.pad{padding-left:22px!important;padding-right:22px!important;}.title{font-size:34px!important;line-height:35px!important;}}
</style>
</head>
<body bgcolor="${C.ground}" style="margin:0;padding:0;background-color:${C.ground};">
<div style="display:none;max-height:0;overflow:hidden;color:${C.ground};">${safe(message.slice(0, 120) || `${reason}: ${topics.join(', ')}`)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.ground}" style="background-color:${C.ground};">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:620px;">
<tr><td class="pad" style="padding:36px 40px 0;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td width="22" height="26" bgcolor="${C.accent}" style="width:22px;height:26px;background-color:${C.accent};border-radius:0 13px 13px 0;font-size:0;line-height:0;">&nbsp;</td>
<td style="${FONT}padding-left:12px;color:${C.ink};font-size:20px;line-height:26px;font-weight:700;letter-spacing:-.02em;">${safe(siteName)}</td>
</tr></table>
</td></tr>
<tr><td class="pad" style="${FONT}padding:44px 40px 0;color:${C.muted};font-size:16px;line-height:24px;">
<span style="display:inline-block;width:10px;height:10px;margin-right:9px;border-radius:5px;background-color:${C.accent};"></span>Mensaje nuevo desde tu sitio
</td></tr>
<tr><td class="pad title" style="${FONT}padding:12px 40px 0;color:${C.ink};font-size:46px;line-height:46px;font-weight:700;letter-spacing:-.04em;text-transform:uppercase;word-break:break-word;">${safe(name)} te escribió</td></tr>
${message ? `<tr><td class="pad" style="padding:30px 40px 0;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td bgcolor="${C.surface}" style="${FONT}padding:22px 24px;background-color:${C.surface};border:1px solid ${C.line};border-radius:20px;color:${C.ink};font-size:18px;line-height:28px;word-break:break-word;">${safe(message).replace(/\r?\n/g, '<br>')}</td>
</tr></table>
</td></tr>
` : ''}<tr><td class="pad" style="padding:32px 40px 0;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-bottom:1px solid ${C.line};">
${row('Motivo', safe(reason))}
${chips ? row('Detalles', chips) : ''}
${row('Correo', link(`mailto:${mail}`, mail))}
${phone ? row('Teléfono', link(callLink(phone), phone)) : ''}
</table>
</td></tr>
<tr><td class="pad" style="padding:32px 40px 0;">
${buttonCell(replyLink(mail, reason), 'Responder', true)}${phone ? buttonCell(whatsappLink(phone), 'WhatsApp') + buttonCell(callLink(phone), 'Llamar') : ''}${buttonCell(panel, 'Ver en el panel')}
</td></tr>
<tr><td class="pad" style="${FONT}padding:34px 40px 44px;color:${C.muted};font-size:14px;line-height:22px;">Si respondes a este correo, le llega directamente a ${safe(name)}.</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`

  return { html, text: `${contactMessage(answers)}\n\nVer en el panel: ${panel}` }
}
