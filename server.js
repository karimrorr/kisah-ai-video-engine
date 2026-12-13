import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const PORT = process.env.PORT || 3000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, app: "KISAH AI CLOUD ENGINE", version: "0.1.0" });
});

app.post("/api/image", async (req, res) => {
  const prompt = String(req.body?.prompt || "").trim();
  if (!prompt) return res.status(400).json({ error: "Prompt adegan belum diisi." });
  if (prompt.length > 1200) return res.status(400).json({ error: "Prompt terlalu panjang (maksimal 1.200 karakter)." });

  const apiKey = process.env.POLLINATIONS_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "API gambar belum dikonfigurasi. Tambahkan POLLINATIONS_API_KEY di Environment Variables Render."
    });
  }

  const model = process.env.POLLINATIONS_IMAGE_MODEL || "black-forest-labs/flux.1-schnell";
  const url = `https://gen.pollinations.ai/image/${encodeURIComponent(prompt)}?model=${encodeURIComponent(model)}`;

  try {
    const upstream = await fetch(url, {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(120000)
    });

    if (!upstream.ok) {
      const detail = await upstream.text().catch(() => "");
      return res.status(upstream.status).json({
        error: `Pollinations mengembalikan status ${upstream.status}. Periksa API key, saldo/kuota, dan izin model.`,
        detail: detail.slice(0, 500)
      });
    }

    const contentType = upstream.headers.get("content-type") || "image/jpeg";
    if (!contentType.startsWith("image/")) {
      return res.status(502).json({ error: "Respons API bukan file gambar." });
    }

    const image = Buffer.from(await upstream.arrayBuffer());
    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "no-store");
    res.send(image);
  } catch (error) {
    res.status(502).json({
      error: "Tidak dapat menghubungi layanan gambar. Coba lagi beberapa saat.",
      detail: error.name === "TimeoutError" ? "Permintaan melewati batas waktu." : "Koneksi upstream gagal."
    });
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`KISAH AI CLOUD ENGINE berjalan pada port ${PORT}`);
});
