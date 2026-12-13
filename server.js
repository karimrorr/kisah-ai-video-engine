const express = require("express");
const path = require("path");
const fs = require("fs");
const os = require("os");
const { execFile } = require("child_process");
const { promisify } = require("util");

const app = express();
const PORT = process.env.PORT || 8080;
const run = promisify(execFile);

app.use(express.json({ limit: "100mb" }));

const publicPath = path.join(__dirname, "public");
app.use(express.static(publicPath));

app.get("/", (req, res) => {
  res.sendFile(path.join(publicPath, "index.html"));
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/video", async (req, res) => {
  const { images, duration = 5, camera = "zoom" } = req.body;

  if (!Array.isArray(images) || images.length < 1 || images.length > 4) {
    return res.status(400).json({
      error: "Masukkan 1 sampai 4 gambar adegan."
    });
  }

  const folder = fs.mkdtempSync(
    path.join(os.tmpdir(), "kisah-video-")
  );

  try {
    const files = [];

    for (let i = 0; i < images.length; i++) {
      if (
        typeof images[i] !== "string" ||
        !images[i].startsWith("data:image/")
      ) {
        throw new Error("Format gambar tidak valid.");
      }

      const base64 = images[i].split(",")[1];

      if (!base64) {
        throw new Error("Data gambar tidak valid.");
      }

      const filename = path.join(folder, `scene-${i}.jpg`);

      fs.writeFileSync(
        filename,
        Buffer.from(base64, "base64")
      );

      files.push(filename);
    }

    const totalDuration = Math.max(
      2,
      Math.min(Number(duration) || 5, 15)
    );

    const sceneDuration = totalDuration / files.length;
    const output = path.join(folder, "movie.mp4");

    const args = ["-y"];
    const filters = [];

    for (const file of files) {
      args.push("-loop", "1", "-t", String(sceneDuration), "-i", file);
    }

    files.forEach((_, i) => {
      let movement;

      if (camera === "zoom-out") {
        movement = "1.15-0.15*on/frames";
      } else if (camera === "pan-left") {
        movement = "1.12";
      } else if (camera === "pan-right") {
        movement = "1.12";
      } else {
        movement = "1+0.15*on/frames";
      }

      let position = "iw/2-(iw/zoom/2)";

      if (camera === "pan-left") {
        position = "iw/2-(iw/zoom/2)+0.12*iw*on/frames";
      } else if (camera === "pan-right") {
        position = "iw/2-(iw/zoom/2)-0.12*iw*on/frames";
      }

      filters.push(
        `[${i}:v]scale=1600:900,` +
        `zoompan=z='${movement}':` +
        `x='${position}':` +
        `y='ih/2-(ih/zoom/2)':` +
        `d=${Math.round(sceneDuration * 25)}:` +
        `s=1280x720:fps=25,` +
        `setsar=1,format=yuv420p[v${i}]`
      );
    });

    const inputs = files.map((_, i) => `[v${i}]`).join("");

    filters.push(
      `${inputs}concat=n=${files.length}:v=1:a=0[outv]`
    );

    args.push(
      "-filter_complex", filters.join(";"),
      "-map", "[outv]",
      "-c:v", "libx264",
      "-pix_fmt", "yuv420p",
      "-movflags", "+faststart",
      "-an",
      output
    );

    await run("ffmpeg", args, { maxBuffer: 10 * 1024 * 1024 });

    if (!fs.existsSync(output) || fs.statSync(output).size === 0) {
      throw new Error("File video tidak berhasil dibuat.");
    }

    res.download(output, "kisah-ai-video.mp4", (error) => {
      fs.rmSync(folder, { recursive: true, force: true });

      if (error) {
        console.error("Kesalahan pengiriman video:", error);
      }
    });

  } catch (error) {
    fs.rmSync(folder, { recursive: true, force: true });
    console.error("Kesalahan ekspor video:", error);

    if (!res.headersSent) {
      res.status(500).json({
        error: error.message || "Gagal membuat video MP4."
      });
    }
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`KISAH AI CLOUD ENGINE berjalan pada port ${PORT}`);
});
