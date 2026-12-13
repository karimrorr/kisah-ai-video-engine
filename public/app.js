const button = document.querySelector("#generate");
const promptInput = document.querySelector("#prompt");
const titleInput = document.querySelector("#title");
const message = document.querySelector("#message");
const result = document.querySelector("#result");
const download = document.querySelector("#download");

const WORKER_URL =
  "https://kisah-ai-engine.gatoyo67.workers.dev";

button.addEventListener("click", async () => {
  const prompt = promptInput.value.trim();

  if (!prompt) {
    message.textContent = "Tulis cerita terlebih dahulu.";
    return;
  }

  button.disabled = true;
  button.textContent = "Membuat adegan...";
  message.textContent = "Menyiapkan gambar...";
  result.hidden = true;
  download.hidden = true;

  try {
    const response = await fetch(WORKER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ prompt })
    });

    if (!response.ok) {
      throw new Error(await response.text());
    }

    const contentType =
      response.headers.get("content-type") || "";

    if (!contentType.startsWith("image/")) {
      throw new Error("Server tidak mengirim gambar.");
    }

    const blob = await response.blob();
    const imageURL = URL.createObjectURL(blob);

    result.src = imageURL;
    result.hidden = false;

    const filename = (
      titleInput.value.trim() || "kisah-ai"
    )
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-");

    download.href = imageURL;
    download.download = filename + ".jpg";
    download.hidden = false;

    message.textContent =
      "Berhasil! Gambar adegan pertama sudah dibuat.";

  } catch (error) {
    message.textContent = "Gagal: " + error.message;
  }

  button.disabled = false;
  button.textContent = "✦ Buat gambar adegan";
});
