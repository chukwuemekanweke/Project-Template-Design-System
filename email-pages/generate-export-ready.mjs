import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const exportId = "4a0c7a16-2a55-4ae9-bf6f-3c9423f02413";
const downloadUrl = `https://portal.example.test/exports/${exportId}`;

const darkCss = `.em-dark .em-bg{background:#0F0F11!important}.em-dark .em-card{background:#18181B!important;border-color:#2A2A2F!important}.em-dark .em-h,.em-dark .em-v{color:#F4F4F5!important}.em-dark .em-p{color:#B4B4BC!important}.em-dark .em-k,.em-dark .em-foot{color:#9A9AA3!important}.em-dark .em-link{color:#93C5FD!important}.em-dark .em-soft{background:#1C1C20!important;border-color:#2A2A2F!important}.em-dark .em-rowb{border-color:#2A2A2F!important}.em-dark .em-pill-green{background:#15301F!important;color:#4ADE80!important}.em-dark .em-strip{background:#18181B!important;border-color:#2A2A2F!important}.em-dark .em-strip b{color:#F4F4F5!important}.em-dark .em-strip span{color:#9A9AA3!important}`;
const mobileCss = `.em-m .em-outer{padding:24px 12px!important}.em-m .em-card{padding:28px 20px!important}.em-m .em-h{font-size:22px!important;line-height:30px!important}.em-m .em-detail-label{display:block!important;width:100%!important;padding-bottom:3px!important}.em-m .em-detail-value{display:block!important;width:100%!important;text-align:left!important;padding-top:0!important}`;
const sharedCss = `${darkCss}${mobileCss}.em{min-height:0!important}.em-file{overflow-wrap:anywhere;word-break:break-word}`;

const samples = {
  desktopLight: {
    locale: "en",
    firstName: "Ada",
    label: "Administrative Audit Logs",
    fileName: "administrative-audit-20261228T154500Z.csv",
    format: "CSV",
    recordCount: "12,480",
    generatedAt: "28 Dec 2026, 3:45 PM",
    expiresAt: "4 Jan 2027, 3:45 PM",
  },
  desktopDark: {
    locale: "fr",
    firstName: "Ada",
    label: "Journaux d’audit administratif",
    fileName:
      "journaux-audit-administratif-decembre-2026-20261228T154500Z.csv",
    format: "CSV",
    recordCount: "12 480",
    generatedAt: "28 déc. 2026, 15:45",
    expiresAt: "4 janv. 2027, 15:45",
  },
  mobileLight: {
    locale: "en",
    firstName: "Ada",
    label: "Invoice",
    fileName: "invoice-20261228T154500Z.pdf",
    format: "PDF",
    recordCount: "1",
    generatedAt: "28 Dec 2026, 3:45 PM",
    expiresAt: "4 Jan 2027, 3:45 PM",
  },
  mobileDark: {
    locale: "fr",
    firstName: "",
    label: "Reçu",
    fileName: "recu-abonnement-20261228T154500Z.pdf",
    format: "PDF",
    recordCount: "1",
    generatedAt: "28 déc. 2026, 15:45",
    expiresAt: "4 janv. 2027, 15:45",
  },
};

function strings(sample) {
  if (sample.locale === "fr") {
    return {
      subject: "Votre export est prêt",
      preheader: `${sample.label} peut être téléchargé.`,
      badge: "Export prêt",
      heading: "Votre export est prêt",
      greeting: sample.firstName ? `Bonjour ${sample.firstName},` : "Bonjour,",
      intro: `votre export ${sample.label} a été généré et peut être téléchargé.`,
      labels: {
        fileName: "Fichier",
        format: "Format",
        recordCount: "Enregistrements",
        generatedAt: "Généré",
        expiresAt: "Disponible jusqu’au",
      },
      cta: "Télécharger l’export",
      signIn:
        "Pour votre sécurité, vous devrez vous connecter avant le téléchargement.",
      expiry: "Le fichier ne sera plus disponible après la date d’expiration.",
      support:
        "Si vous n’avez pas demandé cet export, contactez l’assistance.",
      footer: "Cet e-mail concerne un export demandé pour votre compte Template.",
      questions: "Une question ? Contactez",
      privacy: "Confidentialité",
    };
  }
  return {
    subject: "Your export is ready",
    preheader: `${sample.label} is ready to download.`,
    badge: "Export ready",
    heading: "Your export is ready",
    greeting: sample.firstName ? `Hi ${sample.firstName},` : "Hi,",
    intro: `your requested ${sample.label} export has been generated and is ready to download.`,
    labels: {
      fileName: "File",
      format: "Format",
      recordCount: "Records",
      generatedAt: "Generated",
      expiresAt: "Available until",
    },
    cta: "Download export",
    signIn: "For your security, you will need to sign in before downloading.",
    expiry: "This file will no longer be available after the expiration date.",
    support: "If you did not request this export, please contact support.",
    footer: "You’re receiving this email about an export requested for your Template account.",
    questions: "Questions? Contact",
    privacy: "Privacy",
  };
}

function detailRow(label, value, last = false, file = false) {
  const border = last ? "" : "border-bottom:1px solid #E4E7EC;";
  return `<tr><td class="em-k em-rowb em-detail-label" style="${border}padding:10px 12px 10px 0;font:400 14px/20px 'Outfit','Helvetica Neue',Helvetica,Arial,sans-serif;color:#5D6B82;vertical-align:top;white-space:nowrap">${label}</td><td class="em-v em-rowb em-detail-value${file ? " em-file" : ""}" align="right" style="${border}padding:10px 0 10px 12px;font:500 14px/20px 'Outfit','Helvetica Neue',Helvetica,Arial,sans-serif;color:#0F172A;vertical-align:top;max-width:360px">${value}</td></tr>`;
}

function message(sample) {
  const copy = strings(sample);
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="em-bg" bgcolor="#F5F7FB" style="background:#F5F7FB"><tr><td align="center" class="em-outer" style="padding:40px 16px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px"><tr><td style="padding:0 4px 20px"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="36" height="36" align="center" bgcolor="#2563EB" style="background:#2563EB;border-radius:10px;font:700 18px/36px 'Outfit','Helvetica Neue',Helvetica,Arial,sans-serif;color:#FFFFFF">T</td><td class="em-h" style="padding-left:10px;font:700 18px/24px 'Outfit','Helvetica Neue',Helvetica,Arial,sans-serif;color:#0F172A">Template</td></tr></table></td></tr><tr><td class="em-card" bgcolor="#FFFFFF" style="background:#FFFFFF;border:1px solid #E4E7EC;border-radius:16px;padding:40px"><div class="em-pre" style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:#F5F7FB;opacity:0">${copy.preheader}</div><table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px"><tr><td class="em-pill-green" style="background:#ECFDF3;border-radius:999px;padding:5px 12px;font:600 12px/16px 'Outfit','Helvetica Neue',Helvetica,Arial,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#067647">${copy.badge}</td></tr></table><h1 class="em-h" style="margin:0 0 16px;font:600 24px/32px 'Outfit','Helvetica Neue',Helvetica,Arial,sans-serif;color:#0F172A">${copy.heading}</h1><p class="em-p" style="margin:0 0 16px;font:400 15px/24px 'Outfit','Helvetica Neue',Helvetica,Arial,sans-serif;color:#475467">${copy.greeting} ${copy.intro}</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="em-soft" style="table-layout:fixed;margin:20px 0;background:#F8FAFC;border:1px solid #E4E7EC;border-radius:12px"><tr><td style="padding:6px 20px 14px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${detailRow(copy.labels.fileName, sample.fileName, false, true)}${detailRow(copy.labels.format, sample.format)}${detailRow(copy.labels.recordCount, sample.recordCount)}${detailRow(copy.labels.generatedAt, sample.generatedAt)}${detailRow(copy.labels.expiresAt, sample.expiresAt, true)}</table></td></tr></table><table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 16px"><tr><td align="center" bgcolor="#2563EB" style="background:#2563EB;border-radius:10px"><a href="${downloadUrl}" style="display:inline-block;padding:13px 26px;font:600 15px/20px 'Outfit','Helvetica Neue',Helvetica,Arial,sans-serif;color:#FFFFFF;text-decoration:none;border-radius:10px">${copy.cta}</a></td></tr></table><p class="em-p" style="margin:0 0 12px;font:400 14px/22px 'Outfit','Helvetica Neue',Helvetica,Arial,sans-serif;color:#475467">${copy.signIn} ${copy.expiry}</p><p class="em-p" style="margin:0;font:400 14px/22px 'Outfit','Helvetica Neue',Helvetica,Arial,sans-serif;color:#475467">${copy.support}</p></td></tr><tr><td class="em-foot" align="center" style="padding:28px 16px 0;font:400 12px/19px 'Outfit','Helvetica Neue',Helvetica,Arial,sans-serif;color:#5D6B82">${copy.footer}<br>${copy.questions} <a class="em-link" href="mailto:support@example.com" style="color:#1D4ED8;text-decoration:underline">support@example.com</a>.<br><a class="em-link" href="https://www.example.test/privacy" style="color:#1D4ED8;text-decoration:underline">${copy.privacy}</a><br><br>© 2026 Example Organization · 10 Sample Street, Example City</td></tr></table></td></tr></table>`;
}

function fixedDocument(sample, { dark, mobile }) {
  const copy = strings(sample);
  const classes = ["em", mobile ? "em-m" : "", dark ? "em-dark" : ""]
    .filter(Boolean)
    .join(" ");
  const width = mobile ? 375 : 720;
  return `<!doctype html><html lang="${sample.locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ExportReady email · ${mobile ? "Mobile" : "Desktop"} · ${dark ? "dark" : "light"}</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap"><style>body{margin:0}${sharedCss}</style></head><body><div style="margin:0 auto;width:fit-content"><div class="${classes}" style="width:${width}px;min-height:100vh;background:#F5F7FB"><div class="em-strip" style="background:#FFFFFF;border-bottom:1px solid #E4E7EC;padding:14px 20px;font:400 13px/20px 'Outfit',Helvetica,Arial,sans-serif"><b style="display:block;color:#0F172A;font-size:15px;font-weight:600">${copy.subject}</b><span style="color:#5D6B82">Template &lt;no-reply@example.com&gt; · ${copy.preheader}</span></div>${message(sample)}</div></div></body></html>`;
}

function liveDocument() {
  const sample = samples.desktopLight;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><title>Your export is ready</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap"><style>:root{color-scheme:light dark;supported-color-schemes:light dark}@media(prefers-color-scheme:dark){${darkCss.replaceAll(".em-dark ", "")}}[data-ogsc] .em-bg{background:#0F0F11!important}[data-ogsc] .em-card{background:#18181B!important;border-color:#2A2A2F!important}[data-ogsc] .em-h,[data-ogsc] .em-v{color:#F4F4F5!important}[data-ogsc] .em-p{color:#B4B4BC!important}[data-ogsc] .em-k,[data-ogsc] .em-foot{color:#9A9AA3!important}[data-ogsc] .em-soft{background:#1C1C20!important;border-color:#2A2A2F!important}[data-ogsc] .em-rowb{border-color:#2A2A2F!important}@media only screen and (max-width:480px){${mobileCss.replaceAll(".em-m ", "")}}.em-file{overflow-wrap:anywhere;word-break:break-word}</style></head><body style="margin:0;padding:0;background:#F5F7FB">${message(sample)}</body></html>`;
}

const variants = [
  ["ExportReady", samples.desktopLight, { dark: false, mobile: false }],
  ["ExportReadyDark", samples.desktopDark, { dark: true, mobile: false }],
  ["ExportReadyMobile", samples.mobileLight, { dark: false, mobile: true }],
  ["ExportReadyMobileDark", samples.mobileDark, { dark: true, mobile: true }],
];

async function write(relativePath, content) {
  await writeFile(path.join(root, relativePath), content, "utf8");
}

for (const [name, sample, options] of variants) {
  const html = fixedDocument(sample, options);
  await write(`6-emails/Email${name}.html`, html);
  await write(`email-pages/screens/${name}.html`, html);
  await write(`project-template-design-html/screens/Email${name}.html`, html);
}
await write("email-pages/live/ExportReady.html", liveDocument());

const tableMarkerStart = "<!-- export-ready:start -->";
const tableMarkerEnd = "<!-- export-ready:end -->";
const tableRow = `${tableMarkerStart}<tr><td><b>ExportReady</b><div class="sub">Your requested export is ready to download</div></td><td><span class="tag">Existing</span></td><td><code>ExportReady (21)</code></td><td><a href="live/ExportReady.html">open</a></td><td><a href="screens/ExportReady.html">open</a></td><td><a href="screens/ExportReadyDark.html">open</a></td><td><a href="screens/ExportReadyMobile.html">open</a></td><td><a href="screens/ExportReadyMobileDark.html">open</a></td></tr>${tableMarkerEnd}`;
const indexPath = path.join(root, "email-pages/index.html");
let index = await readFile(indexPath, "utf8");
index = index.replace("22 emails with sample data", "23 emails with sample data");
index = index.includes(tableMarkerStart)
  ? index.replace(
      new RegExp(`${tableMarkerStart}[\\s\\S]*?${tableMarkerEnd}`),
      tableRow,
    )
  : index.replace("</tbody>", `${tableRow}</tbody>`);
await writeFile(indexPath, index, "utf8");

const galleryMarkerStart = "<!-- export-ready-gallery:start -->";
const galleryMarkerEnd = "<!-- export-ready-gallery:end -->";
const gallery = `${galleryMarkerStart}${variants
  .map(([name, sample, options]) => {
    const width = options.mobile ? 375 : 720;
    return `<section class="xs-sec" id="email-export-ready-${name.toLowerCase()}"><div class="xs-head"><b>ExportReady email (existing backend notification)</b> · ${options.mobile ? "Mobile" : "Desktop"} · ${options.dark ? "dark" : "light"} · <a href="screens/Email${name}.html">open alone</a></div><div class="xs-frame" style="width:${width}px">${fixedDocument(sample, options).match(/<body>([\s\S]*)<\/body>/)?.[1] ?? ""}</div></section>`;
  })
  .join("")}${galleryMarkerEnd}`;
const galleryPath = path.join(root, "project-template-design-html/emails.html");
let galleryIndex = await readFile(galleryPath, "utf8");
galleryIndex = galleryIndex.includes(galleryMarkerStart)
  ? galleryIndex.replace(
      new RegExp(`${galleryMarkerStart}[\\s\\S]*?${galleryMarkerEnd}`),
      gallery,
    )
  : galleryIndex.replace("</main></body></html>", `${gallery}</main></body></html>`);
await writeFile(galleryPath, galleryIndex, "utf8");

console.log("Generated ExportReady live, fixed variants, synchronized copies, and indexes.");
