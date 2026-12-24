export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "no-store");
  const raw = (req.query?.url || "").toString().trim();
  if (!raw) return res.status(400).json({ error: "Missing url parameter" });

  let target;
  try {
    target = new URL(raw.startsWith("http") ? raw : "https://" + raw);
  } catch {
    return res.status(400).json({ error: "Invalid URL" });
  }
  if (!["http:", "https:"].includes(target.protocol)) {
    return res.status(400).json({ error: "Only http/https allowed" });
  }
  const host = target.hostname.toLowerCase();
  if (
    host === "localhost" ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|0\.|::1$)/.test(host)
  ) {
    return res.status(400).json({ error: "Private or local addresses are not allowed" });
  }

  const start = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(target.toString(), {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: { "User-Agent": "OutilCraft-UptimeCheck/1.0" }
    });
    clearTimeout(timer);
    const ms = Date.now() - start;
    return res.status(200).json({
      url: target.toString(),
      finalUrl: response.url,
      ok: response.ok,
      status: response.status,
      statusText: response.statusText,
      latencyMs: ms,
      contentType: response.headers.get("content-type") || "",
      server: response.headers.get("server") || "",
      checkedAt: new Date().toISOString()
    });
  } catch (err) {
    clearTimeout(timer);
    return res.status(200).json({
      url: target.toString(),
      ok: false,
      status: 0,
      statusText: err?.name === "AbortError" ? "Timeout (>8s)" : (err?.message || "Network error"),
      latencyMs: Date.now() - start,
      checkedAt: new Date().toISOString()
    });
  }
}
