// Builds the Wrapped 2026 email: email.html for Braze (Liquid link + first name) and email-preview.html (demo link, sample name).
import { writeFileSync } from 'node:fs';
const IMG = 'https://mv-wrapped-live-cfde-jdtcvngavq-as.a.run.app/static';
const C = { bg: '#FFFFFF', card: '#F7F2EA', text: '#191522', soft: '#4A4553', coral: '#FF634E', ink: '#191522', butter: '#C2412F', lilac: '#7A4FD6', line: '#ECE6DC', fine: '#8A8492' };
const SANS = "'DM Sans',Helvetica,Arial,sans-serif", SERIF = "'DM Serif Display',Georgia,'Times New Roman',serif";
const chars = [['the-mind-architect', 'The Mind Architect'], ['the-mystic', 'The Mystic'], ['the-quiet-builder', 'The Quiet Builder'], ['the-heart-opener', 'The Heart Opener'], ['the-vital-one', 'The Vital One'], ['the-voice', 'The Voice']];
function build({ link, hi, hiPlain }) {
  const btn = (label) => `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="left"><tr><td bgcolor="${C.coral}" style="border-radius:999px;mso-padding-alt:18px 36px;">
<a href="${link}" target="_blank" style="display:inline-block;padding:18px 36px;font-family:${SANS};font-size:17px;font-weight:500;line-height:1;color:${C.ink};text-decoration:none;border-radius:999px;">${label}</a></td></tr></table>`;
  const p = (t, extra = '') => `<p style="margin:0 0 18px;font-family:${SANS};font-size:17px;line-height:1.55;color:${C.soft};${extra}">${t}</p>`;
  const cell = ([f, n]) => `<td width="33%" align="center" valign="top" style="padding:8px 6px 14px;"><a href="${link}" target="_blank" style="text-decoration:none;"><img src="${IMG}/email/${f}.png" width="160" height="160" alt="${n}" style="display:block;width:100%;max-width:160px;height:auto;border:0;border-radius:24px;"></a>
<div style="font-family:${SANS};font-size:13px;line-height:1.3;color:${C.soft};padding-top:8px;">${n}</div></td>`;
  return `<!doctype html><html lang="en" xmlns="http://www.w3.org/1999/xhtml"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"><title>Your 2026, Wrapped</title>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500&family=DM+Serif+Display:ital@0;1&display=swap" rel="stylesheet">
<style>body{margin:0;padding:0;background:${C.bg};}a{color:${C.butter};}@media (max-width:620px){.wrap{width:100%!important}.px{padding-left:24px!important;padding-right:24px!important}.h1{font-size:40px!important}}</style></head>
<body style="margin:0;padding:0;background:${C.bg};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.bg};">We counted every day. Your 2026 Wrapped is ready.&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.bg}" style="background:${C.bg};"><tr><td align="center" style="padding:24px 0 40px;">
<table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;">

<tr><td class="px" style="padding:12px 40px 24px;"><img src="${IMG}/email/wordmark-black.png" width="150" alt="Mindvalley" style="display:block;width:150px;height:auto;border:0;"></td></tr>

<tr><td style="padding:0 20px;"><a href="${link}" target="_blank"><img src="${IMG}/inapp/announcement-card-1800x1350.png" width="560" alt="Your 2026, Wrapped. See your year with Mindvalley." style="display:block;width:100%;max-width:560px;height:auto;border:0;border-radius:28px;"></a></td></tr>

<tr><td class="px" style="padding:40px 40px 8px;">
<p style="margin:0 0 14px;font-family:${SANS};font-size:14px;font-weight:500;letter-spacing:.08em;color:${C.lilac};">MINDVALLEY WRAPPED 2026</p>
<h1 class="h1" style="margin:0 0 22px;font-family:${SANS};font-size:46px;font-weight:400;line-height:1.05;letter-spacing:-1.5px;color:${C.text};">${hi}, your year is <em style="font-family:${SERIF};font-style:italic;font-weight:400;letter-spacing:0;">ready.</em></h1>
${p('2026 tried to keep you busy. Work. Family. A thousand notifications.')}
${p(`And you still made time for <em style="font-family:${SERIF};font-style:italic;color:${C.text};font-size:19px;">you.</em> We counted all of it.`, 'margin-bottom:28px;')}
${btn('See my Wrapped &rarr;')}
</td></tr>

<tr><td class="px" style="padding:44px 40px 0;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.card}" style="background:${C.card};border-radius:28px;"><tr><td style="padding:30px 30px 14px;">
<p style="margin:0 0 16px;font-family:${SANS};font-size:22px;line-height:1.2;color:${C.text};">What's inside</p>
${[['&#10022;', 'How many days you showed up <span style="color:' + C.soft + '">(guess first, most people get it wrong)</span>'], ['&#10022;', 'The teacher you kept coming back to'], ['&#10022;', 'The old beliefs your year proved wrong'], ['&#10022;', 'How many of the 10 Laws you lived'], ['&#10022;', 'Your 2026 word']].map(([i, t]) => `<p style="margin:0 0 14px;font-family:${SANS};font-size:16px;line-height:1.45;color:${C.text};"><span style="color:${C.coral};padding-right:10px;">${i}</span>${t}</p>`).join('')}
</td></tr></table></td></tr>

<tr><td class="px" align="center" style="padding:48px 40px 6px;">
<p style="margin:0 0 6px;font-family:${SANS};font-size:14px;font-weight:500;letter-spacing:.08em;color:${C.lilac};">AND THE BIG ONE</p>
<p style="margin:0 0 22px;font-family:${SANS};font-size:34px;line-height:1.1;letter-spacing:-1px;color:${C.text};">Which one <em style="font-family:${SERIF};font-style:italic;">are you?</em></p>
</td></tr>
<tr><td style="padding:0 28px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${chars.slice(0, 3).map(cell).join('')}</tr><tr>${chars.slice(3).map(cell).join('')}</tr></table></td></tr>
<tr><td class="px" align="center" style="padding:10px 40px 0;">
${p('Six archetypes. Only one is you, and your year already decided which.', 'text-align:center;margin-bottom:26px;')}
<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td bgcolor="${C.coral}" style="border-radius:999px;mso-padding-alt:18px 36px;"><a href="${link}" target="_blank" style="display:inline-block;padding:18px 36px;font-family:${SANS};font-size:17px;font-weight:500;line-height:1;color:${C.ink};text-decoration:none;border-radius:999px;">Find out who I became &rarr;</a></td></tr></table>
<p style="margin:16px 0 0;font-family:${SANS};font-size:14px;color:${C.soft};text-align:center;">About 60 seconds. Turn your sound on.</p>
</td></tr>

<tr><td class="px" style="padding:48px 40px 0;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${C.line};"><tr><td style="padding-top:36px;">
<p style="margin:0 0 12px;font-family:${SANS};font-size:22px;line-height:1.2;color:${C.text};">Then share it</p>
${p(`Your card is made for Instagram Stories. Post it, tag <b style="color:${C.butter};font-weight:500;">@mindvalley</b>, and see which archetype your friends get.`)}
${p(`With love,<br><span style="color:${C.text};">Mindvalley</span>`, 'margin:26px 0 22px;')}
<p style="margin:0;font-family:${SANS};font-size:14px;line-height:1.55;color:${C.fine};">P.S. Your link is personal: only you can open your Wrapped. It's open until 31 January.</p>
</td></tr></table></td></tr>

</table></td></tr></table></body></html>`;
}
const out = new URL('../public/static/email/', import.meta.url).pathname;
writeFileSync(out + 'email.html', build({ link: '{{content_blocks.${wrapped_2026_link}}}', hi: "{{${first_name} | default: 'Hey'}}" }));
writeFileSync(out + 'email-preview.html', build({ link: 'https://mv-wrapped-live-cfde-jdtcvngavq-as.a.run.app/demo?as=priya', hi: 'Priya' }));
console.log('built email.html + email-preview.html');
