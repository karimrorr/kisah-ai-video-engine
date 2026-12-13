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

    message.textContent =

      "Tulis deskripsi adegan terlebih dahulu.";

    promptInput.focus();

    return;

  }

  button.disabled = true;

  button.textContent = "Sedang membuat gambar...";

  message.textContent =

    "Menghubungi layanan gambar AI. Mohon tunggu...";

  download.hidden = true;

  result.hidden = true;

  let tahap = "Memulai permintaan";

  try {

    tahap = "Menghubungi Cloudflare Worker";

    const response = await fetch(WORKER_URL, {

      method: "POST",

      headers: {

        "Content-Type": "application/json"

      },

      body: JSON.stringify({

        prompt: prompt

      })

    });

    tahap = "Memeriksa respons server";

    if (!response.ok) {

      const errorText = await response.text();

      throw new Error(

        "Server mengembalikan HTTP " +

        response.status +

        ": " +

        errorText.slice(0, 400)

      );

    }

    tahap = "Menerima hasil gambar";

    const contentType =

      response.headers.get("content-type") || "";

    if (!contentType.startsWith("image/")) {

      const errorText = await response.text();

      throw new Error(

        "Server tidak mengirim gambar. Respons: " +

        errorText.slice(0, 400)

      );

    }

    const blob = await response.blob();

    if (blob.size === 0) {

      throw new Error("File gambar kosong.");

    }

    tahap = "Menampilkan gambar";

    const objectUrl = URL.createObjectURL(blob);

    result.onload = () => {

      URL.revokeObjectURL(objectUrl);

    };

    result.src = objectUrl;

    result.hidden = false;

    download.href = objectUrl;

    const safeTitle = (

      titleInput.value.trim() || "kisah-ai-adegan"

    )

      .toLowerCase()

      .replace(/[^a-z0-9-]+/g, "-")

      .replace(/^-|-$/g, "");

    download.download =

      (safeTitle || "kisah-ai-adegan") + ".jpg";

    download.hidden = false;

    message.textContent =

      "Berhasil! Gambar sudah dibuat dan siap diunduh.";

  } catch (error) {

    console.error("KISAH AI ERROR:", error);

    message.textContent =

      "GAGAL pada tahap: " +

      tahap +

      ". " +

      error.name +

      ": " +

      error.message;

  } finally {

    button.disabled = false;

    button.textContent = "✦ Buat gambar adegan";

  }

});
