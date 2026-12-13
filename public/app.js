const button = document.querySelector("#generate");

const promptInput = document.querySelector("#prompt");

const titleInput = document.querySelector("#title");

const message = document.querySelector("#message");

const result = document.querySelector("#result");

const download = document.querySelector("#download");

button.addEventListener("click", async () => {

  const prompt = promptInput.value.trim();

  if (!prompt) {

    message.textContent = "Tulis deskripsi adegan terlebih dahulu.";

    promptInput.focus();

    return;

  }

  button.disabled = true;

  button.textContent = "Sedang membuat gambar...";

  message.textContent = "Menghubungi layanan gambar AI...";

  download.hidden = true;

  result.hidden = true;

  let tahap = "Menghubungi Cloudflare Worker";

  try {

    const response = await fetch(

      "https://kisah-ai-engine.gatoyo67.workers.dev",

      {

        method: "POST",

        headers: {

          "Content-Type": "application/json"

        },

        body: JSON.stringify({ prompt })

      }

    );

    tahap = "Membaca respons Cloudflare";

    if (!response.ok) {

      const errorText = await response.text();

      throw new Error(

        `HTTP ${response.status}: ${errorText.slice(0, 500)}`

      );

    }

    tahap = "Memeriksa data gambar";

    const blob = await response.blob();

    if (!blob || blob.size === 0) {

      throw new Error("Data gambar kosong.");

    }

    tahap = "Menampilkan gambar";

    const objectUrl = URL.createObjectURL(blob);

    result.src = objectUrl;

    result.hidden = false;

    download.href = objectUrl;

    const safeTitle = (

      titleInput.value.trim() || "kisah-ai-adegan"

    )

      .toLowerCase()

      .replace(/[^a-z0-9-]+/g, "-")

      .replace(/^-|-$/g, "");

    download.download = `${safeTitle || "kisah-ai-adegan"}.jpg`;

    download.hidden = false;

    message.textContent =

      "Gambar berhasil dibuat. Kamu dapat mengunduh hasilnya.";

  } catch (error) {

    message.textContent =

      `GAGAL pada tahap: ${tahap}. ${error.name}: ${error.message}`;

  } finally {

    button.disabled = false;

    button.textContent = "✦ Buat gambar adegan";

  }

});
