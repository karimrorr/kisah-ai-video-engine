const button = document.querySelector("#generate");
const promptInput = document.querySelector("#prompt");
const titleInput = document.querySelector("#title");
const message = document.querySelector("#message");
const result = document.querySelector("#result");
const download = document.querySelector("#download");
const canvas = document.querySelector("#canvas");

button.addEventListener("click", async () => {
  const prompt = promptInput.value.trim();
  if (!prompt) {
    message.textContent = "Tulis deskripsi adegan terlebih dahulu.";
    promptInput.focus();
    return;
  }

  button.disabled = true;
  button.textContent = "Sedang membuat gambar…";
  message.textContent = "Menghubungi layanan gambar AI. Proses dapat memerlukan waktu.";
  download.hidden = true;
  result.hidden = true;

  try {
    const response = await fetch("https://kisah-ai-engine.gatoyo67.workers.dev", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt })
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || `Permintaan gagal (${response.status}).`);
    }

    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    result.src = objectUrl;
    result.hidden = false;
    download.href = objectUrl;
    const safeTitle = (titleInput.value.trim() || "kisah-ai-adegan")
      .toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");
    download.download = `${safeTitle || "kisah-ai-adegan"}.jpg`;
    download.hidden = false;
    message.textContent = "Gambar berhasil dibuat. Kamu dapat mengunduh hasilnya.";
  } catch (error) {
    message.textContent = error.message;
  } finally {
    button.disabled = false;
    button.textContent = "✦ Buat gambar adegan";
  }
});
