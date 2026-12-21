/* tautanku · renderer profil publik (dipakai halaman profil & pratinjau dashboard) */
import { esc, safeUrl, clickKey, REPORT_REASONS } from './core.js';

const P = {
  arrow: '<path d="M7 17 17 7M8 7h9v9"/>',
  link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
  play: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor" stroke="none"/>',
  chat: '<path d="M4 20l1.3-3.9A8 8 0 1 1 8 18.8z"/>',
  bag: '<path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  pin: '<path d="M12 21s7-6.3 7-12a7 7 0 0 0-14 0c0 5.7 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5 12 13l8.5-6.5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  share: '<path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>',
  tt: '<path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.8 5.8 0 1 0 4.9 5.7V9.2a7.4 7.4 0 0 0 4.3 1.4V7.5a4.3 4.3 0 0 1-3.2-1.7z" fill="currentColor" stroke="none"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
  cam: '<path d="M3 8a2 2 0 0 1 2-2h2l1.5-2h7L17 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.5"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  leaf: '<path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15M5 19l7-7"/>',
  store: '<path d="M4 9 5.5 4h13L20 9M4 9v10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9M4 9h16M9 20v-6h6v6"/>',
  rocket: '<path d="M12 15l-3-3c1.5-5 5-8 10-9-1 5-4 8.5-9 10zM9 12l-4 1 2-4h4M12 15l-1 4 4-2v-4"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  in: '<path d="M6.9 8.8H3.6V20h3.3zM5.3 3.5a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8zM20.4 13.5c0-3-1.6-4.9-4.2-4.9a3.6 3.6 0 0 0-3.2 1.8V8.8H9.8V20h3.3v-5.6c0-1.5.6-2.6 2-2.6s1.9 1.1 1.9 2.6V20h3.4z" fill="currentColor" stroke="none"/>'
};
export const AVATAR_ICONS = ['pin', 'play', 'mic', 'cam', 'code', 'music', 'store', 'leaf', 'rocket', 'star', 'heart', 'globe'];
export function icon(n, sz) { return '<svg viewBox="0 0 24 24"' + (sz ? ` width="${sz}" height="${sz}"` : '') + ' fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[n] || P.link) + '</svg>'; }

const imgUrl = u => /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(String(u || '')) ? u : safeUrl(u);
export function avatarHTML(av, title) {
  av = av || {}; const bg = /^#[0-9a-f]{6}$/i.test(av.bg) ? av.bg : '#1B2440', fg = /^#[0-9a-f]{6}$/i.test(av.fg) ? av.fg : '#FF8A2B';
  const u = imgUrl(av.url);
  if (av.type === 'url' && u) return `<span class="ava" style="background:${bg}"><img src="${esc(u)}" alt="" referrerpolicy="no-referrer"></span>`;
  if (av.type === 'icon') return `<span class="ava" style="background:${bg};color:${fg}">${icon(av.icon || 'pin')}</span>`;
  const txt = String(av.text || title || '?').slice(0, 2);
  return `<span class="ava" style="background:${bg};color:${fg}"><span class="ini">${esc(txt)}</span></span>`;
}

function autoIcon(u) {
  u = u.toLowerCase();
  if (/youtu/.test(u)) return 'play'; if (/wa\.me|whatsapp/.test(u)) return 'chat'; if (/instagram/.test(u)) return 'ig'; if (/tiktok/.test(u)) return 'tt';
  if (/shopee|tokopedia|lazada|blibli|tiktokshop|bukalapak/.test(u)) return 'bag'; if (/maps|goo\.gl\/maps/.test(u)) return 'pin';
  if (/\.pdf|docs\.google|drive\.google|notion/.test(u)) return 'doc'; if (/calendar|event|lu\.ma/.test(u)) return 'cal'; if (/^mailto:/.test(u)) return 'mail';
  return 'link';
}
function shopName(u) { const m = u.toLowerCase().match(/shopee|tokopedia|lazada|blibli|tiktok|bukalapak|amazon/); return m ? m[0][0].toUpperCase() + m[0].slice(1) : ''; }

const SOC = {
  instagram: ['Instagram', 'ig', v => /^https?:/i.test(v) ? v : 'https://instagram.com/' + v.replace(/^@/, '')],
  tiktok: ['TikTok', 'tt', v => /^https?:/i.test(v) ? v : 'https://www.tiktok.com/@' + v.replace(/^@/, '')],
  youtube: ['YouTube', 'play', v => /^https?:/i.test(v) ? v : 'https://youtube.com/@' + v.replace(/^@/, '')],
  linkedin: ['LinkedIn', 'in', v => /^https?:/i.test(v) ? v : 'https://www.linkedin.com/in/' + v.replace(/^@/, '').replace(/^in\//, '')],
  whatsapp: ['WhatsApp', 'chat', v => /^https?:/i.test(v) ? v : 'https://wa.me/' + v.replace(/\D/g, '').replace(/^0/, '62')],
  email: ['Email', 'mail', v => 'mailto:' + v.replace(/^mailto:/, '')],
  website: ['Website', 'globe', v => v]
};

function pad(n) { return String(n).padStart(2, '0'); }
function slug(t) { return String(t || 'acara').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'acara'; }
function calDates(e) {
  const d = e.date.replace(/-/g, '');
  if (!e.time) { const n = new Date(e.date + 'T00:00:00'); n.setDate(n.getDate() + 1); return d + '/' + n.getFullYear() + pad(n.getMonth() + 1) + pad(n.getDate()); }
  const st = e.time.replace(':', '') + '00'; let en = (e.end || '').replace(':', '');
  if (!en) { const [hh, mm] = e.time.split(':').map(Number); en = pad(Math.min(hh + 2, 23)) + pad(mm); }
  return d + 'T' + st + '/' + d + 'T' + en + '00';
}
function icsUrl(e) {
  const dt = calDates(e).split('/'), allDay = !e.time;
  const fmt = v => allDay ? ';VALUE=DATE:' + v : ';TZID=Asia/Jakarta:' + v;
  const escI = t => String(t || '').replace(/[\\,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//tautanku//ID', 'BEGIN:VEVENT', 'UID:' + slug(e.title) + '-' + e.date + '@tautanku.my.id', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', 'DTSTART' + fmt(dt[0]), 'DTEND' + fmt(dt[1]), 'SUMMARY:' + escI(e.title), e.place ? 'LOCATION:' + escI(e.place) : '', 'DESCRIPTION:' + escI((e.note || '') + (e.url ? ' ' + e.url : '')), 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n');
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
}
function hexOn(hex) { // warna teks yang terbaca di atas aksen
  const h = (hex || '').replace('#', ''); if (h.length !== 6) return '#1A1206';
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? '#1A1206' : '#FFFFFF';
}

export function applyTheme(p, override) {
  const h = document.documentElement; let th = override || p.theme || 'auto';
  if (th === 'auto') th = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  h.setAttribute('data-theme', th);
  const st = p.style || {};
  h.setAttribute('data-font', ['grotesk', 'serif', 'mono', 'rounded'].includes(st.font) ? st.font : 'grotesk');
  const bgi = st.bg === 'image' && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(st.bgImage || '') ? st.bgImage : '';
  h.setAttribute('data-bg', bgi ? 'image' : ['grain', 'plain', 'dots', 'grid', 'glow'].includes(st.bg) ? st.bg : 'grain');
  if (bgi) { h.style.setProperty('--bgimg', `url("${bgi}")`); h.style.setProperty('--bgdim', String(Math.min(.85, Math.max(0, (+st.bgDim >= 0 ? +st.bgDim : 35) / 100)))); h.style.setProperty('--bgblur', st.bgBlur ? '14px' : '0px'); }
  else { h.style.removeProperty('--bgimg'); }
  h.setAttribute('data-layout', ['bento', 'simple', 'rows', 'industrial', 'glass'].includes(st.layout) ? st.layout : 'bento');
  h.setAttribute('data-radius', ['round', 'soft', 'sharp'].includes(st.radius) ? st.radius : 'round');
  const acc = /^#[0-9a-f]{6}$/i.test(p.accent) ? p.accent : '#FF8A2B';
  h.style.setProperty('--acc', acc); h.style.setProperty('--on-acc', hexOn(acc));
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = th === 'dark' ? '#0E1018' : '#F3EFE6';
  return th;
}

export function renderProfile(p, opt) {
  opt = opt || {};
  const url = (opt.siteUrl || location.origin) + '/' + p.username;
  const links = (p.links || []).filter(x => !x.hidden && x.label && safeUrl(x.url));
  const by = g => links.filter(x => (x.group || 'utama') === g);
  let h = '', d = 0;
  const delay = () => ` style="animation-delay:${(d++) * 45}ms"`;
  const ev = x => ` data-tk="${esc(clickKey(x.label))}"`;

  // tile profil
  const soc = Object.keys(SOC).map(k => { const v = String((p.socials || {})[k] || '').trim(); if (!v) return ''; const u = safeUrl(SOC[k][2](v)) || (k === 'email' ? 'mailto:' + v : ''); return u ? `<a href="${esc(u)}" target="_blank" rel="noopener me" aria-label="${SOC[k][0]}" data-tk="k_soc_${k}">${icon(SOC[k][1])}</a>` : ''; }).join('');
  const title = esc(p.title || p.username).replace(/\.(\S)/, '<span class="d">.</span>$1');
  h += `<header class="t me"${delay()}><span class="glow"></span>${p.sticker ? `<span class="stk">${esc(p.sticker)}</span>` : ''}
    <div class="row">${avatarHTML(p.avatar, p.title || p.username)}<div><h1>${title}</h1><div class="hdl">${p.terminal !== false ? '<b>$</b> ls ~/' + esc(p.username) + '<span class="cur"></span>' : '@' + esc(p.username)}</div></div></div>
    ${p.bio ? `<p class="bio">${esc(p.bio)}</p>` : ''}${soc ? `<nav class="soc" aria-label="Media sosial">${soc}</nav>` : ''}</header>`;

  // CTA
  const cu = safeUrl(p.cta && p.cta.url);
  if (cu && p.cta.label) h += `<a class="t cta" href="${esc(cu)}" target="_blank" rel="noopener"${ev({ label: 'cta' })}${delay()}><span class="big">${esc(p.cta.label)}</span><span class="arr">${icon('arrow', 22)}</span></a>`;
  // QR (desktop)
  h += `<div class="t qr"${delay()}><span class="box" data-qr="${esc(url)}"></span><div><div class="tt">Buka di HP</div><div class="nn">Pindai untuk membuka ${esc(url.replace(/^https?:\/\//, ''))} di ponsel.</div></div></div>`;
  // marquee
  if (p.marquee) { const words = String(p.marquee).split(',').map(s => s.trim()).filter(Boolean), one = words.map(w => `<span>${esc(w)}</span><i>✦</i>`).join(''), len = words.join('').length + words.length * 4, reps = Math.max(2, Math.ceil(120 / Math.max(len, 1))); const block = Array(reps).fill(one).join(''); h += `<div class="mq" aria-hidden="true"><div style="--mqd:${Math.round(Math.max(36, len * reps * 0.42))}s">${block}${block}</div></div>`; }

  const head = h; h = '';
  const shopTab = !!p.shopTab && by('rekomendasi').length > 0;
  // tautan utama
  const colors = ['', 'c1', '', 'c2', '', 'c3'];
  const main = by('utama');
  if (main.length) {
    main.forEach((x, i) => {
      const u = safeUrl(x.url), sz = ({ l: ' l', w: ' w', t: ' tl', f: ' f' })[x.size] || '';
      const col = x.highlight ? ' hl' : x.color ? ' ' + ({ sky: 'c1', peach: 'c2', lime: 'c3', acc: 'ca', navy: 'cn', plain: '' }[x.color] ?? '') : ' ' + colors[i % colors.length];
      const bd = x.badge ? `<span class="bd">${esc(x.badge)}</span>` : '';
      h += `<a class="t lk${sz}${col}${bd ? ' has-bd' : ''}" href="${esc(u)}" target="_blank" rel="noopener"${ev(x)}${delay()}>${bd}<span class="ic">${icon(x.icon || autoIcon(u))}</span><span class="go">${icon('arrow')}</span><span class="tt">${esc(x.label)}</span>${x.note ? `<span class="nn">${esc(x.note)}</span>` : ''}</a>`;
    });
  }
  // agenda / event
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const evs = (p.events || []).filter(e => !e.hidden && e.title && /^\d{4}-\d{2}-\d{2}$/.test(e.date || ''))
    .map(e => Object.assign({}, e, { _d: new Date(e.date + 'T00:00:00') })).sort((a, b) => a._d - b._d);
  const up = evs.filter(e => e._d >= today), past = evs.filter(e => e._d < today).slice(-2).reverse();
  if (up.length || past.length) {
    h += `</div><div class="sec"><b>//</b><h2>Agenda</h2></div><div class="bento evs">`;
    up.concat(past).forEach(e => {
      const done = e._d < today, M = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      const ru = safeUrl(e.url), mu = safeUrl(e.map);
      const meta = [e.time ? esc(e.time) + (e.end ? '–' + esc(e.end) : '') + ' WIB' : '', e.place ? esc(e.place) : ''].filter(Boolean).join(' · ');
      const gcal = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(e.title) + '&dates=' + calDates(e) + '&ctz=Asia/Jakarta' + (e.place ? '&location=' + encodeURIComponent(e.place) : '') + '&details=' + encodeURIComponent((e.note || '') + (ru ? '\n' + ru : ''));
      h += `<article class="t ev${done ? ' done' : ''}"${delay()}><div class="dt"><b>${e._d.getDate()}</b><span>${M[e._d.getMonth()]} ${e._d.getFullYear()}</span></div><div class="eb">${done ? '<span class="bd">SELESAI</span>' : (e.badge ? `<span class="bd">${esc(e.badge)}</span>` : '')}<div class="tt">${esc(e.title)}</div>${meta ? `<div class="nn">${meta}</div>` : ''}${e.note ? `<div class="nn">${esc(e.note)}</div>` : ''}
        ${done ? '' : `<div class="eact">${ru ? `<a class="eb1" href="${esc(ru)}" target="_blank" rel="noopener"${ev({ label: 'event-' + e.title })}>${esc(e.cta || 'Daftar')} ${icon('arrow', 14)}</a>` : ''}${mu ? `<a href="${esc(mu)}" target="_blank" rel="noopener">${icon('pin', 14)} Lokasi</a>` : ''}<a href="${esc(gcal)}" target="_blank" rel="noopener">${icon('cal', 14)} Google Calendar</a><a href="${icsUrl(e)}" download="${esc(slug(e.title))}.ics">${icon('cal', 14)} Kalender HP</a></div>`}</div></article>`;
    });
  }
  // twibbon
  const tws = (opt.twibbons || []).filter(t => !t.hidden);
  if (tws.length) {
    h += `</div><div class="sec"><b>//</b><h2>Twibbon</h2></div><div class="bento shop">`;
    tws.forEach(t => {
      h += `<a class="t prod tw" href="${esc((opt.siteUrl || '') + '/twibbon/?id=' + encodeURIComponent(t.id))}" data-tk="${esc(clickKey('twibbon ' + (t.title || t.id)))}"${delay()}><span class="img chk"><img src="${esc(t.frame)}" alt="" loading="lazy"></span><span class="body"><span class="tt">${esc(t.title || 'Twibbon')}</span><span class="shop">Pasang fotomu<span>${t.uses || 0}× dipakai</span></span></span></a>`;
    });
  }
  // rekomendasi / etalase
  const rec = by('rekomendasi');
  let shopH = '';
  if (rec.length) {
    const cats = [...new Set(rec.map(x => String(x.cat || '').trim()).filter(Boolean))];
    if (!shopTab) shopH += `</div><div class="sec"><b>//</b><h2>${esc(p.shopLabel || 'Rekomendasi')}</h2></div>`;
    else shopH += `</div>`;
    if (p.disclosure) shopH += `<p class="disc">${icon('info')}<span>${esc(p.disclosure)}</span></p>`;
    if (cats.length || rec.length >= 6) shopH += `<div class="sbar">${rec.length >= 6 ? `<input class="sq" type="search" placeholder="Cari produk…" aria-label="Cari produk" data-shopq>` : ''}${cats.length ? `<div class="cats" role="tablist"><button type="button" class="on" data-cat="">Semua <i>${rec.length}</i></button>${cats.map(c => `<button type="button" data-cat="${esc(c)}">${esc(c)} <i>${rec.filter(x => String(x.cat || '').trim() === c).length}</i></button>`).join('')}</div>` : ''}</div>`;
    shopH += `<div class="bento shop">`;
    rec.forEach(x => {
      const u = safeUrl(x.url), img = imgUrl(x.image), shop = x.shop || shopName(u);
      const price = String(x.price || '').trim(), was = String(x.was || '').trim();
      shopH += `<a class="t prod" href="${esc(u)}" target="_blank" rel="sponsored noopener" data-pcat="${esc(String(x.cat || '').trim())}" data-pq="${esc((x.label + ' ' + (x.note || '') + ' ' + (x.cat || '')).toLowerCase())}"${ev(x)}${delay()}><span class="img">${x.badge ? `<span class="bd">${esc(x.badge)}</span>` : ''}${img ? `<img src="${esc(img)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : icon(x.icon || 'bag')}</span><span class="body"><span class="tt">${esc(x.label)}</span>${x.note ? `<span class="nn">${esc(x.note)}</span>` : ''}${price ? `<span class="pr">${esc(price)}${was ? ` <s>${esc(was)}</s>` : ''}</span>` : ''}<span class="shop">${esc(x.cta || 'Lihat produk')}<span>${esc(shop)}</span></span></span></a>`;
    });
    shopH += `<p class="nores" hidden>Tidak ada produk yang cocok.</p>`;
  }
  if (!shopTab) h += shopH;
  // info
  const info = by('info');
  if (info.length) {
    h += `</div><div class="sec"><b>//</b><h2>Info & pengumuman</h2></div><div class="bento info">`;
    info.forEach(x => {
      const u = safeUrl(x.url), bd = x.badge ? `<span class="bd">${esc(x.badge)}</span>` : '';
      h += `<a class="t lk w${bd ? ' has-bd' : ''}" href="${esc(u)}" target="_blank" rel="noopener"${ev(x)}${delay()}>${bd}<span class="ic">${icon(x.icon || autoIcon(u))}</span><span class="go">${icon('arrow')}</span><span class="tt">${esc(x.label)}</span>${x.note ? `<span class="nn">${esc(x.note)}</span>` : ''}</a>`;
    });
  }
  if (!links.length && !cu && !evs.length && !tws.length) h += `<div class="t w" style="min-height:0;align-items:center;justify-content:center;color:var(--mut)">${opt.preview ? 'Tambahkan tautan pertama Anda di panel kiri.' : 'Belum ada tautan.'}</div>`;

  return `<div class="page"><div class="bar"><a class="brand" href="${esc(opt.siteUrl || '/')}"><span class="sq">t</span><span>tautanku<i>.</i></span></a><div class="act"><button class="ib" data-act="theme" aria-label="Ganti tema">${icon('moon')}</button><button class="ib" data-act="share" aria-label="Bagikan">${icon('share')}</button></div></div>
  <main>${shopTab ? `<div class="bento top">${head}</div>${(() => { const sf = p.firstTab === 'shop', tL = `<button type="button" role="tab" class="${sf ? '' : 'on'}" data-pane="links">${icon('link', 16)} ${esc(p.linksLabel || 'Tautan')}</button>`, tS = `<button type="button" role="tab" class="${sf ? 'on' : ''}" data-pane="shop">${icon('bag', 16)} ${esc(p.shopLabel || 'Etalase')} <i>${by('rekomendasi').length}</i></button>`, pL = `<div class="pane" data-pn="links"${sf ? ' hidden' : ''}><div class="bento top">${h}</div></div>`, pS = `<div class="pane" data-pn="shop"${sf ? '' : ' hidden'}><div class="bento top">${shopH}</div></div>`; return `<nav class="ptabs" role="tablist">${sf ? tS + tL : tL + tS}</nav>${pL}${pS}`; })()}` : `<div class="bento top">${head}${h}</div>`}</main>
  <footer class="foot">${p.disabled ? '<p style="color:#d33;margin-bottom:8px">Halaman ini sedang ditangguhkan dan tidak tampil untuk publik.</p>' : ''}<div>Dibuat dengan</div><a href="${esc(opt.siteUrl || '/')}"><b>$</b> tautanku<span style="color:var(--dim)"> · bikin punyamu gratis</span></a>${opt.preview ? '' : '<div><button class="rep" data-act="report">⚑ Laporkan halaman ini</button></div>'}</footer></div>`;
}

export function wire(root, p, opt) {
  opt = opt || {};
  root.querySelectorAll('[data-act=theme]').forEach(b => b.onclick = () => {
    const cur = document.documentElement.getAttribute('data-theme'); const n = cur === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('tk_view_theme', n); } catch (e) {}
    applyTheme(p, n);
  });
  root.querySelectorAll('[data-act=share]').forEach(b => b.onclick = () => {
    const u = (opt.siteUrl || location.origin) + '/' + p.username;
    if (navigator.share) navigator.share({ title: p.title || p.username, url: u }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(u).then(() => opt.toast && opt.toast('Tautan disalin'));
  });
  // tab Tautan / Etalase
  const tabs = root.querySelectorAll('.ptabs [data-pane]');
  const showPane = (n, push) => { tabs.forEach(b => { const on = b.dataset.pane === n; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }); root.querySelectorAll('[data-pn]').forEach(x => x.hidden = x.dataset.pn !== n); if (push && !opt.preview) try { history.replaceState(null, '', n === (p.firstTab === 'shop' ? 'links' : 'shop') ? (n === 'shop' ? '#etalase' : '#tautan') : location.pathname + location.search); } catch (e) {} };
  tabs.forEach(b => b.onclick = () => showPane(b.dataset.pane, true));
  if (tabs.length && /^#(etalase|shop|produk)$/i.test(location.hash)) showPane('shop');
  else if (tabs.length && /^#(tautan|links)$/i.test(location.hash)) showPane('links');
  // filter kategori & cari produk
  root.querySelectorAll('.sbar').forEach(bar => {
    const grid = bar.nextElementSibling; if (!grid) return; let cat = '', q = '';
    const apply = () => { let n = 0; grid.querySelectorAll('.prod').forEach(a => { const ok = (!cat || a.dataset.pcat === cat) && (!q || a.dataset.pq.includes(q)); a.style.display = ok ? '' : 'none'; if (ok) n++; }); const nr = grid.querySelector('.nores'); if (nr) nr.hidden = n > 0; };
    bar.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { cat = b.dataset.cat; bar.querySelectorAll('[data-cat]').forEach(x => x.classList.toggle('on', x === b)); apply(); });
    const inp = bar.querySelector('[data-shopq]'); if (inp) inp.oninput = () => { q = inp.value.trim().toLowerCase(); apply(); };
  });
  root.querySelectorAll('[data-act=report]').forEach(b => b.onclick = () => openReport({ type: 'profile', target: p.username, tk: opt.tk, toast: opt.toast }));
  // statistik klik
  if (opt.tk && !opt.preview) root.addEventListener('click', e => { const a = e.target.closest('a[data-tk]'); if (a) opt.tk.trackClick(p.username, p.uid, a.dataset.tk); });
  // QR asli (dimuat malas)
  const box = root.querySelector('[data-qr]');
  if (box && matchMedia('(min-width:1000px)').matches) {
    const draw = () => { try { const q = window.qrcode(0, 'M'); q.addData(box.dataset.qr); q.make(); box.innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); } catch (e) { box.closest('.qr').style.display = 'none'; } };
    if (window.qrcode) draw(); else { const s = document.createElement('script'); s.src = '/assets/qrcode.js'; s.onload = draw; s.onerror = () => box.closest('.qr').style.display = 'none'; document.head.appendChild(s); }
  }
}

export function openReport(o) {
  const old = document.getElementById('tkRep'); if (old) old.remove();
  const last = +(localStorage.getItem('tk_rep_' + o.target) || 0);
  const m = document.createElement('div'); m.id = 'tkRep'; m.className = 'rep-m';
  m.innerHTML = `<form class="rep-c" role="dialog" aria-labelledby="repT"><h3 id="repT">Laporkan ${o.type === 'twibbon' ? 'twibbon' : 'halaman'} ini</h3>
    <p>Laporan dikirim ke admin tautanku dan tidak terlihat oleh pemilik halaman.</p>
    <label>Alasan<select name="r" required>${REPORT_REASONS.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label>
    <label>Keterangan (opsional)<textarea name="n" maxlength="500" rows="3" placeholder="Jelaskan singkat apa yang bermasalah"></textarea></label>
    <label>Kontak kamu (opsional)<input name="c" maxlength="120" placeholder="Email/WA jika admin perlu menghubungi"></label>
    <div class="rep-a"><button type="button" class="rep-x">Batal</button><button type="submit" class="rep-s">Kirim laporan</button></div><div class="rep-msg" role="alert"></div></form>`;
  document.body.appendChild(m);
  const f = m.querySelector('form'), close = () => m.remove();
  m.addEventListener('click', e => { if (e.target === m) close(); }); m.querySelector('.rep-x').onclick = close;
  document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); } });
  f.onsubmit = async e => {
    e.preventDefault(); const msg = f.querySelector('.rep-msg');
    if (Date.now() - last < 10 * 60 * 1000) { msg.textContent = 'Kamu baru saja melaporkan ini. Coba lagi beberapa menit lagi.'; return; }
    const btn = f.querySelector('.rep-s'); btn.disabled = true; btn.textContent = 'Mengirim…';
    try { await o.tk.report({ type: o.type, target: String(o.target).slice(0, 60), reason: f.r.value, note: f.n.value.trim().slice(0, 500), contact: f.c.value.trim().slice(0, 120) }); localStorage.setItem('tk_rep_' + o.target, Date.now()); close(); o.toast && o.toast('Terima kasih, laporan sudah dikirim ke admin.'); }
    catch (x) { msg.textContent = 'Gagal mengirim laporan. Coba lagi.'; btn.disabled = false; btn.textContent = 'Kirim laporan'; }
  };
  setTimeout(() => f.r.focus(), 30);
}
