// SHIFT Manager — document HTML templates.
// Extracted from manager_v2.html (2026-07-02) so template edits cannot
// break the app shell. Loaded by manager_v2.html BEFORE the main script;
// depends on globals defined there (esc, fmtPrice, ...) at call time only.

// ── SHARED BRAND ASSETS ────────────────────────────────────────────────────
// Embedded as data URIs so generated documents show the logo correctly
// everywhere they live: blob-URL live previews, print/PDF windows,
// downloaded files and emailed copies — no dependency on shiftevnts.com
// being reachable (or the file sitting next to SHIFT-ICON.svg) at view time.
const SHIFT_ICON_URI = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1125.13 1080.02"><path d="M1125.06,2.46s0,0,0,0V0H0v1080.02h21.25v-.07l412.21-1.16,529.12-4.5s0,0,0,0h.2s0-.02,0-.02c.07,0,.13,0,.2-.02,98.2-16.88,162.16-83.8,162.15-182.96l-.08-888.84ZM1106.43,467.27c0,.09,0,.18-.01.28-6.53,60.8-18.72,115.27-47.07,167.18-.07.12-.14.24-.23.35-104.18,135.23-271.11,166.73-392.6,311.63-.05.06-.11.12-.16.18-70.12,68.87-154.75,99.55-252.51,111.89H21.25V21.25h1084.28l.9,446.02ZM654.19,1002.6c62.16-54.15,121.78-113.4,192.06-156.77,49.21-30.36,101.05-56.35,149-88.77,45.1-30.49,79.67-69.67,102.28-119.51,1.12-2.47,4.81-1.56,4.69,1.14-4.46,96.29-78.96,167.65-167.61,205.29-73.2,31.08-139.9,67.36-206.04,116.1-24.46,18.03-46.81,33.9-71.64,46.55-2.59,1.32-4.93-2.13-2.74-4.04ZM703.1,1019.86c50.72-38.27,110.57-73.54,173.77-103l135.15-63c43.5-20.28,67.62-60.4,86.43-103.92,1.07-2.47,4.75-1.67,4.71,1.03-1.19,84.71-60.09,147.07-139.35,176.68l-258.36,96.49c-2.65.99-4.61-2.56-2.35-4.26ZM971.95,1018.72l-193.99,26.51c-2.94.4-3.94-3.79-1.13-4.76l200.89-68.97c58.21-19.98,100.35-57.14,125.43-114.04,1.09-2.48,4.81-1.58,4.7,1.12-3.27,77.75-54.42,149-135.9,160.14Z"/></svg>');
const SHIFT_BRAND_FONT_CSS = "@font-face{font-family:'SHIFTBrand';src:url(data:font/woff2;base64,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) format('woff2');font-display:swap}";


// ── SHARED DOCUMENT LAYOUT ───────────────────────────────────
// One look for proposal, invoice and contract. dark: background. full: photos and gradients.
const docCSS = (dark, full) => `${SHIFT_BRAND_FONT_CSS}
@page{size:letter;margin:14mm 14mm 12mm${dark ? ';background:#0e0e10' : ''}}
@page cover{margin:0}
*{box-sizing:border-box;margin:0;padding:0}
:root{--ink:#111;--body:#444;--soft:#d9d9d9;--line:#bbb}
html{print-color-adjust:exact;-webkit-print-color-adjust:exact}
body{background:#e9e9e9;color:var(--ink);font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:13px;line-height:1.45}
nav{position:sticky;top:0;z-index:5;display:flex;justify-content:space-between;align-items:center;gap:16px;padding:12px 24px;background:#fff;border-bottom:1px solid var(--soft)}
nav a,nav button{font:600 12px/1 inherit;font-family:inherit;color:var(--ink);background:none;border:0;text-decoration:none;cursor:pointer}
nav>div{display:flex;gap:20px;align-items:center}nav button{background:#111;color:#fff;padding:10px 16px}
nav button:hover{background:#333}a:focus-visible,button:focus-visible{outline:2px solid #c8a84b;outline-offset:2px}
.logo{display:flex;align-items:center;gap:10px}.logo img{height:24px;filter:brightness(0)}.logo span{font-family:'SHIFTBrand',sans-serif;font-size:16px;letter-spacing:.4em}
.doc{width:min(880px,100%);margin:24px auto;background:#fff;box-shadow:0 2px 24px rgba(0,0,0,.12)}
.cover{position:relative;color:#fff;background:#111;min-height:min(1120px,calc(100svh - 96px));display:flex;flex-direction:column;justify-content:space-between;padding:56px;overflow:hidden}
.cover>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.cover::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.6) 0,rgba(0,0,0,.12) 26%,rgba(0,0,0,.25) 45%,rgba(0,0,0,.88) 80%,rgba(0,0,0,.94) 100%)}
.cover>div{position:relative;z-index:1}.cover .logo img{height:32px;filter:brightness(0) invert(1)}.cover .logo span{font-size:18px}
.kind{font-size:15px;font-weight:500;margin-bottom:8px}.cover h1{font-size:clamp(32px,6vw,48px);line-height:1.05;letter-spacing:-.025em;max-width:17ch;text-wrap:balance;overflow-wrap:anywhere}
.when{font-size:18px;margin-top:14px}.sub{font-size:14px;margin-top:10px;max-width:56ch;color:#ddd}
.meta{display:flex;flex-wrap:wrap;gap:16px 40px;border-top:1px solid rgba(255,255,255,.55);margin-top:28px;padding-top:14px}.meta b{display:block;font-size:14px}.meta span{font-size:11px;color:#ddd}
.pg,.ev{padding:40px 56px}.ev{border-top:1px solid var(--soft)}
h2{font-size:26px;line-height:1.15;letter-spacing:-.02em}
.lead{color:var(--body);max-width:72ch;margin-top:8px;white-space:pre-line}
table{width:100%;border-collapse:collapse;margin-top:4px}
th,td{border:1px solid var(--line);padding:5px 10px;text-align:left;vertical-align:middle}
th{background:#f1f1f1;font-size:10.5px;font-weight:700}
.note{display:block;color:var(--body);font-size:11.5px}
.amt{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
.sum{margin-top:18px}.sum td{padding:9px 10px}.sum tfoot td{border-top:2px solid #111;font-size:19px;font-weight:700}
.eq .qty{width:58px;text-align:center;font-variant-numeric:tabular-nums}.eq .pic{width:52px;padding:2px 4px;border-right:0;text-align:center}.eq .pic+*{border-left:0}.eq .un,.eq .im{width:104px;text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}.eq .adj td{color:var(--body)}
.eq .pic img{display:block;width:42px;height:27px;object-fit:contain;margin:auto;mix-blend-mode:multiply}
.eq tbody tr{height:32px}
h3{display:flex;justify-content:space-between;gap:16px;font-size:13px;font-weight:700;margin-top:18px}h3 span+span{font-variant-numeric:tabular-nums}
.evh{display:grid;grid-template-columns:200px 1fr;gap:20px}.evh.nophoto{grid-template-columns:auto 1fr;gap:16px}
.ph{position:relative;min-height:190px}.ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.num{position:absolute;left:0;bottom:0;background:#000;color:#fff;font-size:22px;font-weight:700;line-height:1;padding:10px 13px}
.nophoto .ph{min-height:0}.nophoto .num{position:static;display:block}
.venue{color:var(--body);margin-top:6px}.venue b{color:var(--ink)}
.cells{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;border:1.5px solid #111;margin-top:12px}.cells>div{padding:8px 12px}.cells>div+div{border-left:1px solid var(--line)}
.k{display:block;font-size:10.5px;color:#666}
.pay{display:grid;grid-template-columns:1fr 1fr;border:1.5px solid #111;margin-top:18px}.pay>div{padding:12px 16px}.pay>div+div{border-left:1px solid var(--line)}.pay b{font-size:17px}
.notes{background:#f3f3f3;padding:12px 16px;margin-top:14px;white-space:pre-line;overflow-wrap:anywhere}
.gal{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-top:20px}.gal img{width:100%;aspect-ratio:4/3;object-fit:cover}
.go{display:flex;flex-wrap:wrap;gap:12px;margin:18px 0 8px}.go a{padding:13px 22px;border:1.5px solid #111;color:#111;text-decoration:none;font-weight:700}.go a:first-child{background:#111;color:#fff}.go a:hover{background:#333;color:#fff}
.sign{margin-top:20px;color:var(--body)}.sign b{color:var(--ink)}
#expired-overlay{display:none;position:fixed;inset:0;z-index:99;background:#fff;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:14px;padding:40px}#expired-overlay a{color:#fff;background:#111;padding:13px 22px;text-decoration:none;font-weight:700;margin-top:12px}
${dark ? `:root{--ink:#f2f2f4;--body:#a3a3ae;--soft:#232328;--line:#2e2e35;--page:#0e0e10}
html{color-scheme:dark}body{background:#050506}
nav{background:#0a0a0b}nav button{background:#f2f2f4;color:#0a0a0b}nav button:hover{background:#c8a84b}.logo img{filter:brightness(0) invert(1)}
.doc{background:#0e0e10;box-shadow:0 0 0 1px #1c1c20}
th{background:#19191d;color:#c9c9d1}.k{color:#9a9aa6}
.sum tfoot td{border-top-color:#c8a84b}.num{background:#c8a84b;color:#0a0a0b}
.cells,.pay{border-color:#4a4a54}.notes{background:#17171b}
.eq .pic img{background:#fff;mix-blend-mode:normal;border-radius:3px;padding:1px}
.go a{border-color:#f2f2f4;color:#f2f2f4}.go a:first-child{background:#f2f2f4;color:#0a0a0b}.go a:hover{background:#c8a84b;border-color:#c8a84b;color:#0a0a0b}
#expired-overlay{background:#0a0a0b}#expired-overlay a{background:#f2f2f4;color:#0a0a0b}` : ''}
${full ? `/* Full version: edge to edge photos, gradients, the cover photo behind the page. */
.full body{background:${dark ? '#0a0a0c' : '#f4f2ee'}}
.bg{position:fixed;inset:0;z-index:-1;overflow:hidden}.bg img{width:100%;height:100%;object-fit:cover;filter:blur(28px) saturate(1.2);transform:scale(1.1);opacity:${dark ? '.38' : '.2'}}
.bg::after{content:"";position:absolute;inset:0;background:${dark ? 'linear-gradient(160deg,rgba(10,10,12,.55),rgba(10,10,12,.88) 55%,rgba(40,30,8,.72))' : 'linear-gradient(160deg,rgba(255,255,255,.6),rgba(250,248,244,.9) 60%,rgba(236,222,184,.7))'}}
.doc{width:100%;margin:0;background:none;box-shadow:none}
.cover{min-height:calc(100svh - 58px);padding:56px max(24px,calc(50% - 520px))}.cover h1{font-size:clamp(38px,8vw,92px);line-height:1}
.cover::after{background:linear-gradient(180deg,rgba(0,0,0,.55) 0,rgba(0,0,0,.08) 30%,rgba(0,0,0,.3) 52%,rgba(0,0,0,.86) 88%,${dark ? '#0a0a0c' : 'rgba(0,0,0,.94)'} 100%)}
.pg{padding:72px max(24px,calc(50% - 520px))}.ev:not(.end){padding:0 0 64px;border:0}.ev:not(.end)>*{padding-inline:max(24px,calc(50% - 520px))}
h2{font-size:clamp(28px,4vw,44px)}h3{font-size:15px;margin-top:26px}
.evh,.evh.nophoto{display:flex;align-items:flex-end;position:relative;min-height:420px;padding-block:72px 28px;overflow:hidden;color:#f2f2f4;--ink:#f2f2f4;--body:#d3d3da;--line:rgba(255,255,255,.3)}
.evh>div:last-child{position:relative;z-index:1;width:100%}.ph{position:absolute;inset:0;min-height:0}.ph::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.25) 0,rgba(0,0,0,.3) 35%,rgba(0,0,0,.8) 100%)}.num{display:none}
.evh h2::before{content:attr(data-n);color:#e0bf5f;margin-right:.45em}
.cells{border-color:rgba(255,255,255,.55);background:rgba(0,0,0,.4);max-width:620px}.cells .k{color:#d3d3da}
table,.pay{background:${dark ? 'rgba(14,14,17,.74)' : 'rgba(255,255,255,.86)'}}th{background:${dark ? 'linear-gradient(90deg,#2a2412,#19191d)' : 'linear-gradient(90deg,#efe4c4,#f4f2ee)'}}
.sum tfoot td{background:${dark ? 'linear-gradient(90deg,rgba(200,168,75,.22),rgba(200,168,75,.05))' : 'linear-gradient(90deg,rgba(200,168,75,.35),rgba(200,168,75,.1))'};font-size:23px}
.notes{background:${dark ? 'rgba(28,28,33,.8)' : 'rgba(255,255,255,.7)'}}` : ''}
/* Invoice and contract: short cover, no cover page */
.sm .cover{min-height:0;gap:36px;padding:40px 56px 32px}.sm .cover h1{font-size:clamp(28px,5vw,40px);max-width:24ch}
.sm .plain{background:none;color:var(--ink);border-bottom:1px solid var(--soft)}.sm .plain::after{content:none}.sm .plain .meta{border-color:var(--line)}.sm .plain .meta span{color:var(--body)}.sm .plain .logo img{filter:brightness(0)${dark ? ' invert(1)' : ''}}
.sm .pay address{font-style:normal;color:var(--body);line-height:1.6}.sm .pay address b{color:var(--ink);font-size:14px}
.sm .sum .n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}.sm .sum tfoot tr:not(:last-child) td{border-top:1px solid var(--line);font-size:13px;font-weight:400;background:none}
.sm .pg h2{font-size:22px}.sm .pg h2:not(:first-child){margin-top:32px}
.clause{margin-top:22px;break-inside:avoid}.clause h3{margin:0}.clause .lead{max-width:none;margin-top:6px}
.sigs{display:grid;grid-template-columns:1fr 1fr;gap:32px;margin-top:20px}.sigs i{display:block;height:56px;border-bottom:1px solid var(--ink);margin-bottom:8px}.sigs span{color:var(--body)}.sigs .dt{display:block;margin-top:18px;border-bottom:1px solid var(--line);padding-bottom:4px}
${full ? `.sm .cover:not(.plain){min-height:clamp(320px,48svh,480px);padding:40px max(24px,calc(50% - 520px)) 28px}.sm .cover h1{font-size:clamp(32px,5.5vw,60px)}.sm .pg{padding:48px max(24px,calc(50% - 520px))}` : ''}
@media(max-width:640px){.doc{margin:0}.cover,.pg,.ev{padding:28px 20px}.evh{grid-template-columns:1fr}.ph{min-height:210px}nav{padding:10px 16px}nav .portal{display:none}.cells>div{padding:8px}.eq .un,.eq .im{width:auto}.eq td,.eq th{padding:5px 6px}.eq .qty{width:40px}.sm .cover,.sm .cover:not(.plain){padding:24px 20px}.sm .pg{padding:28px 20px}.sm .pay{grid-template-columns:1fr}.sm .pay>div+div{border-left:0;border-top:1px solid var(--line)}.sm .sum td,.sm .sum th{padding:7px 5px;font-size:11.5px}.sm .sum tfoot tr:last-child td{font-size:14px}${full ? '.pg{padding:44px 20px}.cover{padding:32px 20px}.ev:not(.end)>*{padding-inline:20px}.evh,.evh.nophoto{min-height:320px}' : ''}}
@media print{
body{background:${dark ? '#0e0e10' : '#fff'}!important;font-size:10.5px}.bg,nav,.go,.go+p,#expired-overlay{display:none!important}
.doc{width:auto;margin:0;box-shadow:none}
.cover{page:cover;break-after:page;width:215.9mm;height:279mm;min-height:0;padding:16mm 15mm}.cover h1{font-size:46px}
.pg,.ev{padding:0}.ev{border:0;margin-top:26px}.pg+.pg{margin-top:26px}
.blk,.evh,.pay,.notes,.gal img,tr,.end{break-inside:avoid}.evh,h2,h3,.lead{break-after:avoid}.ev.small{break-inside:avoid}
.evh{grid-template-columns:52mm 1fr}.evh.nophoto{grid-template-columns:auto 1fr}.ph{min-height:44mm}h2{font-size:21px}h3{font-size:11px;margin-top:11px}
th{font-size:8.5px}td,th{padding:3px 8px}.note{font-size:9.5px}.sum td{padding:6px 8px}.sum tfoot td{font-size:15px}
.eq tbody tr{height:0}.eq .pic{width:42px;padding:1px 3px}.eq .pic img{width:34px;height:21px}
.k{font-size:8.5px}
${full ? `.cover h1{font-size:60px}.cover{min-height:0;padding:16mm 15mm}.pg,.ev:not(.end){padding:0}.ev:not(.end)>*{padding-inline:0}
.evh,.evh.nophoto{display:flex;min-height:62mm;padding:10mm 7mm 6mm!important}h2{font-size:26px}h3{font-size:11.5px;margin-top:11px}.sum tfoot td{font-size:16px}` : ''}
.sm .cover,.sm .cover:not(.plain){page:auto;break-after:auto;width:auto;height:auto;min-height:${full ? '66mm' : '0'};padding:${full ? '8mm 9mm' : '0 0 5mm'};gap:8mm}.sm .cover h1{font-size:${full ? '30px' : '26px'}}.sm .pg{padding:0;margin-top:7mm}.sm .pg h2{font-size:15px}.sm .pg h2:not(:first-child){margin-top:6mm}.sm .pay>div{padding:8px 12px}.clause{margin-top:4mm}.sigs{break-inside:avoid}.sigs i{height:13mm}
}
`;
const docMoney = v => (v < 0 ? '−$' : '$') + fmtPrice(Math.abs(v));
const docDay = (iso, es, o) => iso ? new Date(iso + 'T12:00:00').toLocaleDateString(es ? 'es-MX' : 'en-US', o || { day:'numeric', month:'long', year:'numeric' }) : '';
const docNav = es => `<nav><a href="https://shiftevnts.com/SHIFT_proposals_hub.html" class="logo"><img src="${SHIFT_ICON_URI}" alt=""/><span>SHIFT</span></a>
<div><a class="portal" href="https://shiftevnts.com/SHIFT_proposals_hub.html">${es ? 'Portal del cliente' : 'Client portal'}</a><button type="button" onclick="window.print()">${es ? 'Descargar PDF' : 'Download PDF'}</button></div></nav>`;
// Page for an invoice or a contract: short cover, then the body.
function docSmall(d, o) {
  const es = d.lang === 'es', dark = d.bg !== 'light', full = d.ver !== 'simple';
  return `<!DOCTYPE html>
<html lang="${es ? 'es' : 'en'}" class="${dark ? 'dark' : 'light'}${full ? ' full' : ''}">
<head>
<meta charset="UTF-8"><meta name="robots" content="noindex,nofollow"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>SHIFT ${o.kind} ${esc(o.num)} — ${esc(d.client)}</title>
<link rel="icon" type="image/svg+xml" href="${SHIFT_ICON_URI}">
<style>
${docCSS(dark, full)}
</style>
</head>
<body>
${full ? `<div class="bg"><img src="${esc(o.img)}" alt="" onerror="this.remove()"/></div>` : ''}
${docNav(es)}
<main class="doc sm">
<header class="cover${full ? '' : ' plain'}">${full ? `<img src="${esc(o.img)}" alt="" onerror="this.remove()"/>` : ''}
  <div class="logo"><img src="${SHIFT_ICON_URI}" alt=""/><span>SHIFT</span></div>
  <div><p class="kind">${o.kind}</p><h1>${esc(o.title)}</h1>
    <div class="meta">${o.meta.filter(m => m[1]).map(m => `<div><span>${m[0]}</span><b>${m[1]}</b></div>`).join('')}</div></div>
</header>
<section class="pg">${o.body}</section>
</main>
</body></html>`;
}
const docParties = (d, es, me, them) => `<div class="pay" style="margin-top:0"><div><span class="k">${me}</span><address><b>Shift Events LLC</b><br>17350 State Hwy 249, Ste 220 #24547<br>Houston, Texas 77064<br>+1 (346) 332-7077</address></div>
  <div><span class="k">${them}</span><address><b>${esc(d.client)}</b>${[d.company, d.addr, d.city, d.country, d.email].filter(Boolean).map(x => '<br>' + esc(x)).join('')}</address></div></div>`;

const docIncluded = i => pcIsPm([i.desc]) && !i.amount; // production management without a charge
// ── INVOICE HTML TEMPLATE ────────────────────────────────────
function generateInvoiceHTML(d) {
  const es = d.lang === 'es', t = (a, b) => es ? a : b, cur = d.currency === 'MXN' ? 'MXN' : 'USD', items = (d.items || []).filter(i => i.desc || i.amount);
  const line = (n, v) => `<tr><td colspan="3">${n}</td><td class="n">${v}</td></tr>`;
  return docSmall(d, { kind: t('Factura','Invoice'), num: d.invoiceNum, title: d.invoiceNum || t('Factura','Invoice'), img: docAmb(items.map(i => i.desc).join(' ') + ' ' + (d.notes||'')),
    meta: [[t('Cliente','Client'), esc(d.client)], [t('Fecha de emisión','Invoice date'), docDay(d.date, es)], [t('Vence','Due'), docDay(d.dueDate, es)], [t('Total a pagar','Total due'), `${docMoney(d.total)} ${cur}`]],
    body: `${docParties(d, es, t('De','From'), t('Facturar a','Bill to'))}
  <table class="sum"><thead><tr><th>${t('Descripción','Description')}</th><th class="n">${t('Cant.','Qty')}</th><th class="n">${t('P. unitario','Unit price')}</th><th class="n">${t('Importe','Amount')} (${cur})</th></tr></thead>
  <tbody>${items.map(i => `<tr><td>${esc(i.desc)}</td><td class="n">${i.qty}</td><td class="n">${docIncluded(i) ? '' : docMoney(i.unitPrice)}</td><td class="n">${docIncluded(i) ? t('Incluida','Included') : docMoney(i.amount)}</td></tr>`).join('')}</tbody>
  <tfoot>${d.taxPct > 0 ? line('Subtotal', docMoney(d.subtotal)) + line(`${t('IVA', cur === 'MXN' ? 'VAT' : 'Tax')} ${d.taxPct}%`, docMoney(d.taxAmt)) : ''}${line(t('Total a pagar','Total due'), `${docMoney(d.total)} ${cur}`)}</tfoot></table>
  ${d.payment ? `<div class="notes"><span class="k">${t('Información de pago','Payment information')}</span>${esc(d.payment)}</div>` : ''}
  ${d.notes ? `<div class="notes"><span class="k">${t('Notas','Notes')}</span>${esc(d.notes).replace(/\n/g, '<br>')}</div>` : ''}
  <p class="sign"><b>SHIFT Events</b><br>Edwin · Produccion@5hift.com.mx · +1 (346) 332-7077</p>` });
}

// ── CONTRACT HTML TEMPLATE ───────────────────────────────────
function generateContractHTML(d) {
  const es = d.lang === 'es', t = (a, b) => es ? a : b, cur = d.currency === 'MXN' ? 'MXN' : 'USD';
  const isTax = i => PC_TAX.test((i.desc||'').trim()), taxes = d.items.filter(isTax);
  const clause = (n, x) => x ? `<div class="clause"><h3>${n}</h3><p class="lead">${esc(x).replace(/\n/g, '<br>')}</p></div>` : '';
  const pay = (n, pct, amt, due) => `<div><span class="k">${n} ${pct}%</span><b>${docMoney(amt)} ${cur}</b>${due ? `<span class="note">${t('Vence','Due')} ${docDay(due, es)}</span>` : ''}</div>`;
  const sig = (role, name) => `<div><i></i><b>${role}</b><br><span>${name}</span><span class="dt">${t('Fecha','Date')}</span></div>`;
  return docSmall(d, { kind: t('Contrato de servicios','Service agreement'), num: d.contractNum, title: d.eventName || t('Contrato de servicios','Service agreement'), img: docAmb(d.eventName),
    meta: [[t('Contrato','Contract'), esc(d.contractNum)], [t('Fecha','Date'), docDay(d.date, es)], [t('Fecha del evento','Event date'), docDay(d.eventDate, es)], [t('Sede','Venue'), esc(d.venue)], ['Total', `${docMoney(d.total)} ${cur}`]],
    body: `${docParties(d, es, t('Proveedor de servicios','Service provider'), t('Cliente','Client'))}
  <h2>${t('Alcance de servicios','Scope of work')}</h2>
  <table class="sum"><thead><tr><th>${t('Servicio','Service')}</th><th class="n">${t('Importe','Amount')} (${cur})</th></tr></thead>
  <tbody>${d.items.filter(i => !isTax(i)).map(i => `<tr><td>${esc(i.desc)}</td><td class="n">${docIncluded(i) ? t('Incluida','Included') : docMoney(i.amount)}</td></tr>`).join('')}</tbody>
  <tfoot>${taxes.length ? [['Subtotal', d.total - taxes.reduce((s, i) => s + i.amount, 0)], ...taxes.map(i => [esc(i.desc), i.amount])].map(([n, v]) => `<tr><td>${n}</td><td class="n">${docMoney(v)}</td></tr>`).join('') : ''}<tr><td>${t('Total del contrato','Contract total')}</td><td class="n">${docMoney(d.total)} ${cur}</td></tr></tfoot></table>
  <h2>${t('Calendario de pagos','Payment schedule')}</h2>
  <div class="pay">${pay(t('Anticipo','Deposit'), d.depositPct, d.depositAmt, d.depositDue)}${pay(t('Saldo','Balance'), 100 - d.depositPct, d.balanceAmt, d.balanceDue)}</div>
  ${d.paymentInst ? `<div class="notes">${esc(d.paymentInst)}</div>` : ''}
  <h2>${t('Términos','Terms')}</h2>
  ${clause(t('Política de cancelación','Cancellation policy'), d.cancelPolicy)}${clause(t('Limitación de responsabilidad','Limitation of liability'), d.liability)}${clause(t('Términos adicionales','Additional terms'), d.additionalTerms)}
  <div class="clause"><h2>${t('Firmas','Signatures')}</h2><p class="lead">${t('Las partes que firman aceptan los términos y condiciones de este contrato.','By signing below, both parties agree to the terms and conditions of this agreement.')}</p>
  <div class="sigs">${sig(t('Cliente','Client'), esc(d.client))}${sig('Shift Events LLC', t('Edwin · Representante autorizado','Edwin · Authorized representative'))}</div></div>` });
}

// ── PROPOSAL HTML TEMPLATE ───────────────────────────────────
// Quote request layout. d.bg: dark (default) or light. d.ver: full (default,
// full width photos and gradients) or simple (one sheet). Photo cover, summary with
// prices, then one block per event with quantity, small photo and item.
// d.prices: package (price per service) or unit (price per line too).
// Screen and PDF share the layout. Only https links or embedded images allowed.
const docImgOk = u => /^https?:\/\/\S+$/i.test(u||'') || /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u||'');
// "12 × BEAM" → quantity and name. Lines without a quantity stay whole.
const docLine = s => { const m = /^\s*(\d[\d.,]*)\s*[x×]\s*(.+)$/i.exec(s||''); return m ? { q: m[1], n: m[2].trim() } : { q: '', n: String(s||'').trim() }; };
// Ambience photo for the full version when the event has no photo of its own.
const DOC_AMB = [[/ceremon/i,'1519741497674-611481863552'],[/c[oó]c?ktail|c[oó]ctel/i,'1511795409834-ef04bbd61622'],[/recep|corpor|cena|dinner|gala/i,'1519167758481-83f550bb49b3'],[/./,'1514525253161-7a46d19cd819']];
const docAmb = n => `https://images.unsplash.com/photo-${(/sangeet|party|fiesta/i.test(n||'') ? DOC_AMB[3] : DOC_AMB.find(a => a[0].test(n||'')) || DOC_AMB[3])[1]}?w=1600&q=75&fit=crop`;
function docItemRows(elements, imgs, units, descs) {
  const free = (imgs||[]).filter(x => docImgOk(x.u));
  const rows = (elements||[]).map((e, k) => ({ ...docLine(e), d: String((descs && descs[k]) || '').replace(/^~.*/s, ''), p: units && units[k] != null ? units[k] : null })).filter(l => l.n).map(l => {
    const i = free.findIndex(x => (x.n||'').trim().toLowerCase() === l.n.toLowerCase());
    return { ...l, u: i < 0 ? '' : free.splice(i, 1)[0].u };
  });
  // A photo without a matching line gets its own row, so none is lost.
  return [...rows, ...free.map(x => ({ q: '', n: x.n||'', u: x.u }))];
}
function generateProposalHTML(d) {
  const es = d.lang === 'es', t = (s, e) => es ? s : e;
  const dark = d.bg !== 'light', full = d.ver !== 'simple';
  const evts = d.events || [], cur = d.currency || 'USD';
  const money = docMoney, byUnit = d.prices === 'unit';
  const sum = l => l.reduce((s, x) => s + (parseFloat(x.price)||0), 0);
  const total = sum(d.services) + sum(evts), deposit = total * d.depositPct / 100;
  const loc = es ? 'es-MX' : 'en-US';
  const day = (iso, o) => iso ? new Date(iso + 'T12:00:00').toLocaleDateString(loc, o || { weekday:'long', day:'numeric', month:'long', year:'numeric' }) : '';
  const short = iso => day(iso, { day:'numeric', month:'short', year:'numeric' });
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const cover = [d.heroImg, ...evts.map(e => e.img)].find(docImgOk) || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1920&q=85&fit=crop';
  const dates = [...new Set(evts.map(e => e.date).filter(Boolean))].sort();
  const when = dates.length ? (dates.length > 1 ? t(`${short(dates[0])} al ${short(dates[dates.length-1])}`, `${short(dates[0])} to ${short(dates[dates.length-1])}`) : cap(day(dates[0]))) : '';
  const venues = [...new Set(evts.map(e => e.venue).filter(Boolean))];
  const who = esc(d.client) + (d.company ? ' · ' + esc(d.company) : '');

  const gal = (d.gallery || []).map(g => typeof g === 'string' ? { url: g, pos: 'gallery' } : g).filter(g => docImgOk(g.url));
  const band = pos => { const l = gal.filter(g => (g.pos || 'gallery') === pos); return l.length ? `<div class="gal">${l.map(g => `<img src="${esc(g.url)}" alt="" onerror="this.remove()"/>`).join('')}</div>` : ''; };

  const sumRow = (n, sub, p) => `<tr><td><b>${n}</b>${sub ? `<span class="note">${sub}</span>` : ''}</td><td class="amt">${money(p)}</td></tr>`;
  // With setup, crew or transport the client sees two tables: total by event, then the same money by concept.
  const asRow = s => [s.name, '', s.price], inEv = k => sum(evts.flatMap(e => e.items || []).filter(it => pcKind(it) === k)), crew = inEv('crew'), mov = inEv('mov');
  const byConcept = evts.length && (crew || mov || d.services.some(s => pcIsSet(asRow(s))));
  const row = s => sumRow(esc(pcIsSet(asRow(s)) ? s.name.replace(/\s+[\d.]+%\s*$/, '') : s.name), esc(s.desc||''), s.price);
  const evRows = evts.map((e, i) => sumRow(`${i+1}. ${esc(e.name)}`, [esc(e.venue||''), short(e.date)].filter(Boolean).join(' · '), e.price)).join('');
  const table = (h, body, foot) => `<table class="sum"><thead><tr><th>${h}</th><th class="amt">${t('Importe','Amount')} (${cur})</th></tr></thead><tbody>${body}</tbody>${foot}</table>`;
  const foot = `<tfoot><tr><td>${byConcept ? t('Total','Grand Total') + ` (${cur})` : 'Total'}</td><td class="amt">${money(total)}${byConcept ? '' : ' ' + cur}</td></tr></tfoot>`;
  const strong = (n, v) => `<tr class="subt"><td><b>${n}</b></td><td class="amt"><b>${money(v)}</b></td></tr>`;
  const concepts = () => {
    const is = f => d.services.filter(s => f(asRow(s))), tax = is(r => PC_TAX.test(r[0].trim())), off = is(r => pcNum(r[2]) < 0), set = is(pcIsSet), pm = is(pcIsPm);
    const rest = d.services.filter(s => ![...tax, ...off, ...set, ...pm].includes(s));
    return [sumRow(t('Renta de equipo','Equipment Rental'), '', sum(evts) - crew - mov), ...off.map(row), ...set.map(row),
      crew ? sumRow(t('Personal técnico','Technical Crew'), '', crew) : '', mov ? sumRow(t('Transporte y logística','Transportation & Logistics'), '', mov) : '',
      ...pm.map(s => s.price ? row(s) : `<tr><td><b>${esc(s.name)}</b>${s.desc ? `<span class="note">${esc(s.desc)}</span>` : ''}</td><td class="amt">${t('Incluida','Included')}</td></tr>`),
      ...rest.map(row), strong('Subtotal', total - sum(tax)), ...tax.map(row)].join('');
  };
  const summary = byConcept
    ? table(t('Total por evento','Total by event'), evRows + strong(t('Suma de los eventos','Sum of the events'), sum(evts)), '') + table(t('Resumen por concepto','Summary by item'), concepts(), foot)
    : table(t('Concepto','Item'), evRows + d.services.map(row).join(''), foot);

  // Unit mode shows price and amount per line. The adjustment row keeps the sum equal to the service price.
  const block = (name, price, rows) => {
    const h = name ? `<h3><span>${esc(name)}</span>${price ? `<span>${money(price)}</span>` : ''}</h3>` : '';
    if (!rows.length) return h ? `<div class="blk">${h}</div>` : '';
    const unit = byUnit && rows.some(r => r.p != null), amt = r => r.p == null ? 0 : pcCent((r.q ? pcNum(r.q) : 1) * r.p), diff = unit ? pcCent(price - rows.reduce((n, r) => n + amt(r), 0)) : 0;
    return `<div class="blk">${h}
    <table class="eq"><thead><tr><th class="qty">${t('Cant.','Qty')}</th><th class="pic"></th><th>${t('Concepto','Item')}</th>${unit ? `<th class="un">${t('P. unitario','Unit price')}</th><th class="im">${t('Importe','Amount')}</th>` : ''}</tr></thead><tbody>
    ${rows.map(r => `<tr><td class="qty">${esc(r.q) || '—'}</td><td class="pic">${r.u ? `<img src="${esc(r.u)}" alt=""/>` : ''}</td><td>${r.d ? `<b>${esc(r.n)}</b><span class="note">${esc(r.d)}</span>` : esc(r.n)}</td>${unit ? r.p == null ? `<td class="un"></td><td class="im">${t('Incluido','Included')}</td>` : `<td class="un">${money(r.p)}</td><td class="im">${money(amt(r))}</td>` : ''}</tr>`).join('')}
    ${diff ? `<tr class="adj"><td class="qty"></td><td class="pic"></td><td>${diff < 0 ? t('Descuento de paquete','Package discount') : t('Ajuste de paquete','Package adjustment')}</td><td class="un"></td><td class="im">${money(diff)}</td></tr>` : ''}
    </tbody></table></div>`;
  };
  const event = (e, i) => {
    const src = docImgOk(e.img) ? e.img : full ? docAmb(e.name) : '', photo = !!src, cells = [[t('Fecha','Date'), short(e.date)], [t('Inicio','Start'), esc(e.startTime||'')], [t('Importe','Amount'), `${money(e.price)} ${cur}`]].filter(c => c[1]);
    return `<section class="ev"><div class="evh${photo ? '' : ' nophoto'}">
      <div class="ph">${photo ? `<img src="${esc(src)}" alt="" onerror="this.remove()"/>` : ''}<span class="num">${i+1}</span></div>
      <div><h2 data-n="${i+1}">${esc(e.name)}</h2>${e.venue ? `<p class="venue"><b>${t('Sede','Venue')}:</b> ${esc(e.venue)}</p>` : ''}
      <div class="cells">${cells.map(c => `<div><span class="k">${c[0]}</span><b>${c[1]}</b></div>`).join('')}</div></div></div>
      ${e.items && e.items.length ? e.items.map(it => block(it.name, it.price, docItemRows(it.elements, it.imgs, it.units, it.descs))).join('') : block('', 0, docItemRows(e.equipment, []))}
    </section>`;
  };

  return `<!DOCTYPE html>
<html lang="${d.lang}" class="${dark ? 'dark' : 'light'}${full ? ' full' : ''}">
<head>
<meta charset="UTF-8"><meta name="robots" content="noindex,nofollow"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>SHIFT ${t('Propuesta','Proposal')} × ${esc(d.company||d.client)} — ${esc(d.title)}</title>
<link rel="icon" type="image/svg+xml" href="${SHIFT_ICON_URI}">
<style>
${docCSS(dark, full)}
</style>
</head>
<body>
<div id="expired-overlay"><h2>${t('Esta propuesta ya venció.','This proposal has expired.')}</h2><p>${t('Escríbenos para recibir una propuesta actualizada.','Contact us for an updated proposal.')}</p><a href="mailto:Produccion@5hift.com.mx">${t('Contactar a SHIFT','Contact SHIFT')}</a></div>
${full ? `<div class="bg"><img src="${esc(cover)}" alt="" onerror="this.remove()"/></div>` : ''}
${docNav(es)}
<main class="doc">
<header class="cover"><img src="${esc(cover)}" alt="" onerror="this.remove()"/>
  <div class="logo"><img src="${SHIFT_ICON_URI}" alt=""/><span>SHIFT</span></div>
  <div><p class="kind">${t('Propuesta','Proposal')}${d.v > 1 ? ` · ${t('Versión','Version')} ${d.v}` : ''}</p><h1>${esc(d.title)}</h1>${when ? `<p class="when">${when}</p>` : ''}${d.subtitle ? `<p class="sub">${esc(d.subtitle)}</p>` : ''}
    <div class="meta"><div><span>${t('Cliente','Client')}</span><b>${who}</b></div>${d.city ? `<div><span>${t('Ciudad','City')}</span><b>${esc(d.city)}</b></div>` : ''}${venues.length > 0 ? `<div><span>${t('Sede','Venue')}</span><b>${venues.length > 1 ? venues.length + ' ' + t('sedes','venues') : esc(venues[0])}</b></div>` : ''}<div><span>Total</span><b>${money(total)} ${cur}</b></div>${d.proposalDate ? `<div><span>${t('Fecha','Date')}</span><b>${short(d.proposalDate)}</b></div>` : ''}<div><span>${t('Vigencia','Valid until')}</span><b>${short(d.expiryDate || addDaysISO(30))}</b></div></div></div>
</header>
<section class="pg"><h2>${t('Resumen','Summary')}</h2>${d.intro ? `<p class="lead">${esc(d.intro)}</p>` : ''}${band('intro')}
  ${summary}${band('pricing')}
  <div class="pay"><div><span class="k">${t('Anticipo','Deposit')} ${d.depositPct}%</span><b>${money(deposit)} ${cur}</b></div><div><span class="k">${t('Saldo','Balance')} ${100 - d.depositPct}%</span><b>${money(total - deposit)} ${cur}</b></div></div>
  ${d.notes ? `<div class="notes"><span class="k">${t('Notas','Notes')}</span>${esc(d.notes)}</div>` : ''}${band('terms')}
</section>
${evts.map(event).join('')}
${gal.some(g => (g.pos || 'gallery') === 'gallery') ? `<section class="pg"><h2>${t('Referencias visuales','Visual references')}</h2>${band('gallery')}</section>` : ''}
<section class="pg ev end"><h2>${t('Siguiente paso','Next step')}</h2>
  <div class="go"><a href="mailto:Produccion@5hift.com.mx?subject=${encodeURIComponent('APPROVED: ' + (d.company||d.client) + ' — ' + d.title)}&body=${encodeURIComponent(t('Aprobamos la propuesta. Siguiente paso por favor.','We approve this proposal. Please send the next steps.'))}">${t('Aprobar propuesta','Approve proposal')}</a>
  <a href="https://wa.me/13463327077?text=${encodeURIComponent(t('Hola SHIFT, tengo preguntas sobre la propuesta: ','Hi SHIFT, I have questions about the proposal: ') + d.title)}" target="_blank" rel="noopener">${t('Preguntas por WhatsApp','Questions on WhatsApp')}</a>
  ${d.formsUrl ? `<a href="${esc(d.formsUrl)}" target="_blank" rel="noopener">${t('Llenar formulario','Fill out the form')}</a>` : ''}</div>
  <p class="lead">${t('Al aprobar, te enviamos el contrato y la factura del anticipo el mismo día. Tu fecha queda bloqueada al recibir el depósito.','Once you approve, we send the contract and deposit invoice the same day. Your date is locked in when the deposit lands.')}</p>
  <p class="sign"><b>SHIFT Events</b><br>Edwin · Produccion@5hift.com.mx · +1 (346) 332-7077</p>
</section>
</main>
<script>if(new Date()>new Date('${esc(d.expiryDate||addDaysISO(30))}T23:59:59'))document.getElementById('expired-overlay').style.display='flex';<\/script>
</body></html>`;
}

// ── EVENT SHEET / BEO TEMPLATE ───────────────────────────────
// One or many events → a presentation-style sheet: cover block per event,
// schedule, venue, POC, services, staff & shifts, links, notes.
// Screen = dark brand; print = clean light reference, one event per page.
// crew=true strips every price — the version you hand PMs, stagehands and
// techs. Elements are organized into departments like a rental pull sheet.
function generateEventSheetHTML(events, crew) {

  // Classify a line into a department (big-company pull-sheet style)
  const DEPTS = [
    { id: 'Audio / DJ',        re: /audio|sound|speaker|\bpa\b|\bdj\b|mic|console|subwoofer|monitor|cdj|djm|playback|line array|serato/i },
    { id: 'Lighting',          re: /light|beam|wash|laser|uplight|dmx|haze|spark|robe|claypaky|\bpar\b|follow spot/i },
    { id: 'Video / LED',       re: /video|\bled\b|pixel|projector|screen|\btv\b|visual|wall/i },
    { id: 'Staging / Rigging', re: /stage|truss|rig|pipe|drape|riser|totem/i },
    { id: 'Power',             re: /power|generator|distro|distribution|\b30a\b|\b220v\b/i },
    { id: 'Crew / Personnel',  re: /personnel|crew|technician|engineer|operator|labor|stagehand|escort/i },
  ];
  const deptFor = t => (DEPTS.find(d => d.re.test(t)) || { id: 'Production / Other' }).id;
  const one = events.length === 1;
  const client = events[0]?.client || '';
  const docTitle = one
    ? `SHIFT Event Sheet — ${events[0].title}`
    : `SHIFT Event Pack — ${client || 'Events'} — ${events.length} Events`;
  const fmtCur = (v,c) => '$' + fmtPrice(v) + (c && c !== 'USD' ? ' ' + c : '');
  const DOW = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  const evSection = ev => {
    const dt = ev.date ? new Date(ev.date + 'T12:00:00') : null;
    const dateLong = dt ? `${DOW[dt.getDay()]}, ${MONTHS[dt.getMonth()]} ${dt.getDate()}, ${dt.getFullYear()}` : '—';
    const dayNum = dt ? dt.getDate() : '—';
    const monShort = dt ? MONTHS[dt.getMonth()].slice(0,3).toUpperCase() : '';
    const svcs = ev.services || [];
    const byCur = {};
    svcs.forEach(s => { const c = s.currency||'USD'; byCur[c] = (byCur[c]||0) + (s.price||0); });
    const totalStr = Object.entries(byCur).filter(([,v])=>v>0).map(([c,v])=>fmtCur(v,c)).join(' + ');
    // Money table: only priced lines (PM view; hidden entirely on crew sheets)
    const priced = svcs.filter(s => (s.price||0) > 0);
    const svcRows = priced.map(s => `<tr><td>${esc(s.name)}</td><td class="num">${fmtCur(s.price,s.currency)}</td></tr>`).join('');
    // Department pull list: every element, one row each, grouped by dept
    const deptMap = {};
    const pushRow = (dept, txt) => { (deptMap[dept] = deptMap[dept] || []).push(txt); };
    svcs.forEach(s => {
      const n = (s.name||'').trim();
      if (!n) return;
      const detail = n.startsWith('· ');
      const body = detail ? n.slice(2) : n;
      const gm = body.match(/^([^:]{2,40}):\s*(.+)$/);
      if (detail && gm) {
        const dept = deptFor(gm[1]) !== 'Production / Other' ? deptFor(gm[1]) : deptFor(gm[2]);
        gm[2].split(/,\s(?![^()]*\))/).forEach(el => pushRow(dept, el.trim()));
      } else if (detail) {
        pushRow(deptFor(body), body);
      } else if (!(s.price||0)) {
        pushRow(deptFor(body), body);
      }
    });
    const deptOrder = ['Audio / DJ','Lighting','Video / LED','Staging / Rigging','Power','Crew / Personnel','Production / Other'];
    const deptHTML = deptOrder.filter(d => deptMap[d] && deptMap[d].length).map(d => `
    <div class="es-dept">
      <div class="es-dept-hd">${d}</div>
      ${deptMap[d].map(el => `<div class="es-pull"><span class="chk">☐</span><span>${esc(el)}</span></div>`).join('')}
    </div>`).join('');
    const staff = ev.staff || [];
    const staffRows = staff.map(s => `<tr><td>${esc(s.name)}</td><td>${esc(s.role||'—')}</td><td>${esc(s.phone||'—')}</td><td class="num">${s.callTime||'—'}</td><td class="num">${s.outTime||'—'}</td></tr>`).join('');
    const links = ev.links || [];
    const linkRows = links.map(l => `<div class="es-link"><span class="es-link-lbl">${esc(l.label)}</span><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.url)}</a></div>`).join('');
    const mapsUrl = ev.venue ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(ev.venue) : '';
    return `
<section class="ev-page">
  <header class="es-cover">
    <div class="es-date-block"><div class="es-day">${dayNum}</div><div class="es-mon">${monShort}</div></div>
    <div class="es-cover-main">
      <div class="es-eyebrow">${esc(ev.client || '')}${ev.type ? ' · ' + esc(ev.type.toUpperCase()) : ''}</div>
      <h1 class="es-title">${esc(ev.title)}</h1>
      <div class="es-cover-meta">
        <span>${dateLong}</span>
        ${ev.startTime ? `<span>⏱ ${ev.startTime}${ev.endTime ? ' – ' + ev.endTime : ''}</span>` : ''}
      </div>
    </div>
  </header>
  <div class="es-grid">
    <div class="es-cell"><div class="es-lbl">Venue</div><div class="es-val">${ev.venue ? `${esc(ev.venue)}${mapsUrl ? `<br><a class="es-maps" href="${mapsUrl}" target="_blank" rel="noopener">Open in Google Maps ↗</a>` : ''}` : '—'}</div></div>
    <div class="es-cell"><div class="es-lbl">Schedule</div><div class="es-val">${ev.startTime ? `Start <b>${ev.startTime}</b>` : 'Start —'}<br>${ev.endTime ? `End <b>${ev.endTime}</b>` : 'End —'}</div></div>
    <div class="es-cell"><div class="es-lbl">POC — On-site Contact</div><div class="es-val">${ev.pocName ? `<b>${esc(ev.pocName)}</b>${ev.pocPhone ? '<br>' + esc(ev.pocPhone) : ''}` : '—'}</div></div>
  </div>
  ${priced.length ? `
  <div class="es-sec es-money">
    <div class="es-sec-lbl">Services &amp; Investment</div>
    <table class="es-table"><thead><tr><th>Service</th><th class="num">Amount</th></tr></thead>
    <tbody>${svcRows}</tbody>
    ${totalStr ? `<tfoot><tr><td>Total</td><td class="num">${totalStr}</td></tr></tfoot>` : ''}</table>
  </div>` : ''}
  ${deptHTML ? `
  <div class="es-sec">
    <div class="es-sec-lbl">Pull Sheet — by Department</div>
    <div class="es-depts">${deptHTML}</div>
  </div>` : ''}
  ${staff.length ? `
  <div class="es-sec">
    <div class="es-sec-lbl">Staff &amp; Shifts</div>
    <table class="es-table"><thead><tr><th>Name</th><th>Role</th><th>Contact</th><th class="num">Call</th><th class="num">Out</th></tr></thead>
    <tbody>${staffRows}</tbody></table>
  </div>` : ''}
  ${links.length ? `
  <div class="es-sec">
    <div class="es-sec-lbl">Documents &amp; Links (BEO, run of show…)</div>
    ${linkRows}
  </div>` : ''}
  ${ev.notes ? `
  <div class="es-sec">
    <div class="es-sec-lbl">Notes &amp; Logistics</div>
    <div class="es-notes">${esc(ev.notes)}</div>
  </div>` : ''}
</section>`;
  };

  return `<!DOCTYPE html>
<html lang="en"${crew ? ' class="no-prices"' : ''}><head>
<meta charset="UTF-8"><meta name="robots" content="noindex,nofollow"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${esc(docTitle)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
<style>
:root{--bg:#0a0a0b;--panel:#111114;--line:#1e1e22;--line-soft:#161619;--white:#f2f2f4;--mute:#8a8a96;--dim:#545460;--gold:#c8a84b}
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--bg);color:var(--white);font-family:'Inter',system-ui,sans-serif;line-height:1.6;-webkit-font-smoothing:antialiased}
.doc-hd{max-width:900px;margin:0 auto;padding:34px 32px 0;display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap}
.doc-hd .brand{display:flex;align-items:center;gap:11px}
.doc-hd img{height:22px;filter:brightness(0)invert(1)}
.doc-hd .brand span{font-family:'Sora',sans-serif;font-weight:800;font-size:17px;letter-spacing:.45em}
.doc-hd small{font-size:10px;font-weight:600;letter-spacing:.22em;text-transform:uppercase;color:var(--dim)}
.ev-page{max-width:900px;margin:0 auto;padding:38px 32px 52px;border-bottom:1px solid var(--line)}
.ev-page:last-of-type{border-bottom:none}
.es-cover{display:flex;gap:26px;align-items:center;border-bottom:1px solid var(--line);padding-bottom:26px;margin-bottom:26px}
.es-date-block{flex:none;width:92px;text-align:center;border:1px solid var(--line);padding:14px 8px;background:var(--panel)}
.es-day{font-family:'Sora',sans-serif;font-weight:800;font-size:38px;line-height:1}
.es-mon{font-size:11px;font-weight:600;letter-spacing:.3em;color:var(--gold);margin-top:5px}
.es-eyebrow{font-size:10.5px;font-weight:600;letter-spacing:.24em;text-transform:uppercase;color:var(--gold);margin-bottom:8px}
.es-title{font-family:'Sora',sans-serif;font-weight:800;font-size:clamp(22px,4vw,34px);letter-spacing:-.02em;line-height:1.08}
.es-cover-meta{display:flex;gap:20px;flex-wrap:wrap;margin-top:10px;font-size:13px;color:var(--mute)}
.es-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:1px;background:var(--line);border:1px solid var(--line);margin-bottom:26px}
.es-cell{background:var(--panel);padding:16px 18px}
.es-lbl{font-size:9.5px;font-weight:700;letter-spacing:.22em;text-transform:uppercase;color:var(--dim);margin-bottom:8px}
.es-val{font-size:13.5px;color:var(--mute);line-height:1.7}
.es-val b{color:var(--white);font-weight:600}
.es-maps{color:var(--gold);text-decoration:none;font-size:12px}
.es-sec{margin-bottom:26px}
.es-sec-lbl{font-size:9.5px;font-weight:700;letter-spacing:.22em;text-transform:uppercase;color:var(--dim);margin-bottom:12px;border-bottom:1px solid var(--line-soft);padding-bottom:8px}
.es-table{width:100%;border-collapse:collapse;font-size:13px}
.es-table th{text-align:left;font-size:9.5px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--dim);padding:8px 10px 8px 0;border-bottom:1px solid var(--line)}
.es-table td{padding:9px 10px 9px 0;border-bottom:1px solid var(--line-soft);color:var(--mute)}
.es-table td:first-child{color:var(--white)}
.es-table .num{text-align:right}
.es-table .chk{width:26px;color:var(--dim);font-size:14px}
.es-depts{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:22px}
.es-dept{break-inside:avoid}
.es-dept-hd{font-size:10px;font-weight:800;letter-spacing:.26em;text-transform:uppercase;color:var(--gold);border-bottom:1px solid var(--line);padding-bottom:7px;margin-bottom:6px}
.es-pull{display:flex;gap:10px;align-items:baseline;font-size:12.5px;color:var(--mute);padding:5px 0;border-bottom:1px solid var(--line-soft)}
.es-pull .chk{color:var(--dim);font-size:13px}
html.no-prices .es-money{display:none!important}
.es-table tfoot td{border-top:1px solid var(--white);border-bottom:none;font-weight:700;color:var(--white);font-family:'Sora',sans-serif}
.es-link{display:flex;gap:14px;align-items:baseline;padding:7px 0;border-bottom:1px solid var(--line-soft);font-size:12.5px;flex-wrap:wrap}
.es-link-lbl{flex:0 0 160px;color:var(--white);font-weight:600}
.es-link a{color:var(--mute);text-decoration:none;word-break:break-all}
.es-link a:hover{color:var(--gold)}
.es-notes{font-size:13px;color:var(--mute);line-height:1.75;white-space:pre-wrap}
.doc-ft{max-width:900px;margin:0 auto;padding:26px 32px 44px;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:var(--dim)}
.print-btn{position:fixed;top:18px;right:18px;background:var(--white);color:#111;border:none;font-family:'Inter',sans-serif;font-size:10.5px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;padding:11px 18px;cursor:pointer}
@media print{
  .print-btn{display:none!important}
  :root{--bg:#fff;--panel:#f7f7f7;--line:#ddd;--line-soft:#eee;--white:#111;--mute:#444;--dim:#777;--gold:#8a6d1d}
  body{background:#fff;color:#111}
  .doc-hd img{filter:brightness(0)}
  .ev-page{page-break-after:always;border-bottom:none;padding-top:28px}
  .ev-page:last-of-type{page-break-after:auto}
  .es-table tfoot td{border-top-color:#111}
  .es-cell{border:1px solid #e5e5e5}
  a{color:#444!important}
}
</style></head>
<body>
<div class="doc-hd">
  <div class="brand"><img src="${SHIFT_ICON_URI}" alt=""/><span>SHIFT</span></div>
  <small>${one ? 'Event Sheet' : 'Event Pack · ' + events.length + ' events'}${client ? ' · ' + esc(client) : ''}</small>
</div>
<button class="print-btn" onclick="document.documentElement.classList.remove('no-prices');window.print()">↓ PDF</button>
<button class="print-btn" style="right:110px;background:transparent;color:var(--gold,#c8a84b);border:1px solid var(--gold,#c8a84b)" title="No prices — for PMs, stagehands and techs" onclick="document.documentElement.classList.add('no-prices');window.print()">👷 Crew PDF</button>
${events.map(evSection).join('')}
<div class="doc-ft"><span>SHIFT · Event Production</span><span>Produccion@5hift.com.mx · Houston, TX</span></div>
</body></html>`;
}
