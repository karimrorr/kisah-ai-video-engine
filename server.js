const express = require("express");
const path = require("path");
const fs = require("fs");
const os = require("os");
const { execFile } = require("child_process");
const { promisify } = require("util");

const app = express();
const PORT = process.env.PORT || 8080;
const run = promisify(execFile);

app.use(express.json({ limit: "30mb" }));

const publicPath = path.join(__dirname, "public");

app.use(express.static(publicPath));

app.get("/", (req, res) => {
  res.sendFile(path.join(publicPath, "index.html"));
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/video", async (req, res) => {
  const { images, duration = 5 } = req.body;

  if (!Array.isArray(images) || images.length < 1) {
    return res.status(400).json({
      error: "Gambar adegan belum tersedia."
    });
  }

  const folder = fs.mkdtempSync(
    path.join(os.tmpdir(), "kisah-video-")
  );

  try {
    const files = [];

    for (let i = 0; i < images.length; i++) {
      const image = images[i];

      if (
        typeof image !== "string" ||
        !image.startsWith("data:image/")
      ) {
        throw new Error("Format gambar tidak valid.");
      }

      const base64 = image.split(",")[1];

      if (!base64) {
        throw new Error("Data gambar tidak valid.");
      }

      const filename = path.join(
        folder,
        `scene-${i}.jpg`
      );

      fs.writeFileSync(
        filename,
        Buffer.from(base64, "base64")
      );

      files.push(filename);
    }

    const seconds = Math.max(
      2,
      Math.min(Number(duration) || 5, 15)
    );

    const output = path.join(folder, "movie.mp4");

    const args = [
      "-y",
      "-loop", "1",
      "-t", String(seconds),
      "-i", files[0],
      "-vf",
      "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,format=yuv420p",
      "-c:v", "libx264",
      "-pix_fmt", "yuv420p",
      "-movflags", "+faststart",
      output
    ];

    await run("ffmpeg", args);

    res.download(output, "kisah-ai-video.mp4");
  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  } finally {
    setTimeout(() => {
      fs.rmSync(folder, {
        recursive: true,
        force: true
      });
    }, 30000);
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `KISAH AI CLOUD ENGINE berjalan pada port ${PORT}`
  );
});
