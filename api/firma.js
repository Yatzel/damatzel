// Guarda cada firma como imagen (PNG) en la carpeta "firmas/" del repositorio.
// Se ejecuta en Vercel. El mensaje del commit lleva [vercel skip] para que no se vuelva a desplegar la web. Variables de entorno necesarias (en Vercel > Settings > Environment Variables):
//   GITHUB_TOKEN   token de GitHub con permiso "Contents: Read and write" solo para este repo
//   GITHUB_REPO    "Yatzel/damatzel"
//   GITHUB_BRANCH  "main" (opcional)
// Solo acepta peticiones con el código secreto correcto (cabecera X-Dz-Code).

const CODE_HASH = 1467924065927097;

function cyrb53(str, seed = 0) {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0, ch; i < str.length; i++) {
    ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "method" });

  const code = String(req.headers["x-dz-code"] || "").trim();
  if (cyrb53("dz12:" + code) !== CODE_HASH) return res.status(401).json({ error: "code" });

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  const { nombre, png } = body;
  const prefix = "data:image/png;base64,";
  if (typeof png !== "string" || !png.startsWith(prefix)) return res.status(400).json({ error: "png" });
  const base64 = png.slice(prefix.length);
  if (base64.length > 3000000) return res.status(413).json({ error: "too-big" });

  const slug = String(nombre || "firma").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "firma";
  const file = `firmas/${slug}-${Date.now()}.png`;

  const repo = process.env.GITHUB_REPO, token = process.env.GITHUB_TOKEN, branch = process.env.GITHUB_BRANCH || "main";
  if (!repo || !token) return res.status(500).json({ error: "config" });

  const r = await fetch(`https://api.github.com/repos/${repo}/contents/${file}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "User-Agent": "damatzel-firmas"
    },
    body: JSON.stringify({ message: `Firma: ${slug} [vercel skip] [skip ci]`, content: base64, branch })
  });
  if (!r.ok) return res.status(502).json({ error: "github", status: r.status });
  return res.status(200).json({ ok: true, file });
};
