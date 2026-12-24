// OutilCraft shared utilities (zero external dependencies)
window.OUTILCRAFT_CONFIG = {
  // Replace with Dorian's AdSense Publisher ID once approved (e.g. "ca-pub-XXXXXXXXXXXX")
  adsenseClient: "",
  // Replace with Dorian's Lemon Squeezy / Stripe checkout URL once configured
  proCheckoutUrl: "",
  // Optional free privacy-friendly analytics (e.g. Vercel Web Analytics / Plausible)
  version: "1.0.0"
};

export function initLayout(activePath = "/") {
  const navItems = [
    { href: "/", label: "Accueil" },
    { href: "/outils", label: "Outils" },
    { href: "/factures", label: "Factures" },
    { href: "/simulateur-fiscal", label: "Impôts FR/PT" },
    { href: "/chinois-flashcards", label: "Chinois" },
    { href: "/pdf-anki", label: "PDF→Anki" },
    { href: "/uptime", label: "Uptime" },
    { href: "/readme-generator", label: "README" },
    { href: "/lettre-motivation", label: "Lettre" },
    { href: "/resume-youtube", label: "YouTube" },
    { href: "/shortener", label: "Liens" },
    { href: "/mentions-legales", label: "Légal" },
    { href: "/convertisseur-images", label: "Images" },
    { href: "/extensions", label: "Extensions" }
  ];

  const header = document.getElementById("site-header");
  if (header) {
    header.className = "site-header";
    header.innerHTML = `
      <div class="container header-inner">
        <a href="/" class="brand"><span class="brand-dot">O</span> OutilCraft</a>
        <nav class="nav-links" aria-label="Navigation principale">
          ${navItems.map(i => `<a href="${i.href}" class="${activePath === i.href ? "active" : ""}">${i.label}</a>`).join("")}
        </nav>
      </div>`;
  }

  const footer = document.getElementById("site-footer");
  if (footer) {
    footer.className = "site-footer";
    footer.innerHTML = `
      <div class="container" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;">
        <div><strong>OutilCraft</strong> — Outils web gratuits, rapides et 100 % navigateur. Aucune donnée personnelle revendue.</div>
        <div><a href="/mentions-legales">Mentions légales & RGPD</a> · <a href="/extensions">Extensions Chrome, WP & GitHub</a></div>
      </div>`;
  }
}

export function toast(msg) {
  let el = document.getElementById("oc-toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "oc-toast";
    el.className = "toast";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(window.__ocToastT);
  window.__ocToastT = setTimeout(() => el.classList.remove("show"), 2200);
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast("Copié dans le presse-papiers !");
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    toast("Copié !");
  }
}

export function downloadBlob(filename, content, mime = "text/plain;charset=utf-8") {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Pure-JS uncompressed ZIP writer (Store method 0, CRC32) for batch image & Anki downloads
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

export function createZipBlob(files) {
  // files: [{ name: string, data: Uint8Array }]
  const enc = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const f of files) {
    const nameBytes = enc.encode(f.name);
    const data = f.data instanceof Uint8Array ? f.data : enc.encode(String(f.data));
    const crc = crc32(data);

    const lh = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(lh.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    lh.set(nameBytes, 30);
    localParts.push(lh, data);

    const ch = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    ch.set(nameBytes, 46);
    centralParts.push(ch);

    offset += lh.length + data.length;
  }

  let cdSize = 0;
  for (const p of centralParts) cdSize += p.length;
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...localParts, ...centralParts, eocd], { type: "application/zip" });
}

export function handleProClick(featureName) {
  if (window.OUTILCRAFT_CONFIG.proCheckoutUrl) {
    window.open(window.OUTILCRAFT_CONFIG.proCheckoutUrl, "_blank", "noopener");
  } else {
    toast(`Option Pro (${featureName}) : paiement Stripe/Lemon Squeezy bientôt activé.`);
  }
}
