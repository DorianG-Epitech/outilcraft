function extractVideoId(input) {
  try {
    const u = new URL(input.trim());
    if (u.hostname.includes("youtu.be")) return u.pathname.slice(1).split("/")[0];
    if (u.searchParams.get("v")) return u.searchParams.get("v");
    const m = u.pathname.match(/\/(shorts|embed|live)\/([a-zA-Z0-9_-]{11})/);
    if (m) return m[2];
  } catch {}
  const m = input.match(/([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : null;
}

function decodeXmlEntities(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate");
  const raw = (req.query?.url || "").toString().trim();
  const videoId = extractVideoId(raw);
  if (!videoId) return res.status(400).json({ error: "URL YouTube invalide" });

  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
  let meta = { title: "", author: "", thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` };
  try {
    const oe = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`);
    if (oe.ok) {
      const d = await oe.json();
      meta = { title: d.title || "", author: d.author_name || "", thumbnail: d.thumbnail_url || meta.thumbnail };
    }
  } catch {}

  let transcript = "";
  let captionSource = "none";
  try {
    const pageRes = await fetch(watchUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Accept-Language": "fr,en;q=0.9"
      }
    });
    if (pageRes.ok) {
      const html = await pageRes.text();
      const m = html.match(/"captionTracks":(\[.*?\])/);
      if (m) {
        const tracks = JSON.parse(m[1]);
        const picked = tracks.find(t => t.languageCode === "fr") || tracks.find(t => t.languageCode === "en") || tracks[0];
        if (picked?.baseUrl) {
          const capRes = await fetch(picked.baseUrl);
          if (capRes.ok) {
            const xml = await capRes.text();
            const segs = [...xml.matchAll(/<text start="([^"]+)"[^>]*>([\s\S]*?)<\/text>/g)];
            transcript = segs.map(s => {
              const sec = Math.floor(parseFloat(s[1]));
              const mm = String(Math.floor(sec / 60)).padStart(2, "0");
              const ss = String(sec % 60).padStart(2, "0");
              return `[${mm}:${ss}] ${decodeXmlEntities(s[2].replace(/\n/g, " "))}`;
            }).join("\n");
            captionSource = picked.languageCode || "auto";
          }
        }
      }
    }
  } catch {}

  return res.status(200).json({ videoId, watchUrl, ...meta, captionSource, transcript });
}
