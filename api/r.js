export default function handler(req, res) {
  const d = (req.query?.d || "").toString().trim();
  if (!d) return res.status(400).send("Missing link payload");
  try {
    const b64 = d.replace(/-/g, "+").replace(/_/g, "/");
    const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
    const decoded = Buffer.from(padded, "base64").toString("utf8");
    const target = new URL(decoded);
    if (!["http:", "https:"].includes(target.protocol)) {
      return res.status(400).send("Only http/https URLs are supported");
    }
    res.setHeader("Cache-Control", "public, max-age=3600");
    return res.redirect(302, target.toString());
  } catch {
    return res.status(400).send("Invalid short link");
  }
}
