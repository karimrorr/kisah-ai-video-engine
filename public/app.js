alert("KISAH AI JAVASCRIPT AKTIF");
const button = document.querySelector("#generate");
console.log("KISAH AI APP BERJALAN");
const autoButton = document.querySelector("#autoScenes");
console.log("TOMBOL 4 ADEGAN:", autoButton);
const promptInput = document.querySelector("#prompt");
const titleInput = document.querySelector("#title");
const message = document.querySelector("#message");
const result = document.querySelector("#result");
const download = document.querySelector("#download");
const scenesContainer = document.querySelector("#scenes");

const WORKER_URL = "https://kisah-ai-engine.gatoyo67.workers.dev";

function createFilename(text) {
  return (text || "kisah-ai")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function generateImage(prompt) {
  const response = await fetch(WORKER_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt })
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  const contentType = response.headers.get("content-type") || "";

  if (!contentType.startsWith("image/")) {
    throw new Error("Server tidak mengirim gambar.");
  }

  const blob = await response.blob();

  if (!blob.size) {
    throw new Error("Gambar kosong.");
  }

  return URL.createObjectURL(blob);
}

// GENERATE SATU GAMBAR
button.addEventListener("click", async () => {
  const prompt = promptInput.value.trim();

  if (!prompt) {
    message.textContent = "Tulis deskripsi terlebih dahulu.";
    return;
  }

  button.disabled = true;
  message.textContent = "Sedang membuat gambar...";
  download.hidden = true;
  result.hidden = true;

  try {
    const imageURL = await generateImage(prompt);

    result.src = imageURL;
    result.hidden = false;
    download.href = imageURL;
    download.download = createFilename(titleInput.value) + ".jpg";
    download.hidden = false;

    message.textContent = "Gambar berhasil dibuat!";
  } catch (error) {
    message.textContent = "Gagal: " + error.message;
  } finally {
    button.disabled = false;
  }
});

// GENERATE EMPAT ADEGAN
autoButton.addEventListener("click", async () => {
  const story = promptInput.value.trim();

  if (!story) {
    message.textContent = "Tuliskan cerita terlebih dahulu.";
    return;
  }

  autoButton.disabled = true;
  button.disabled = true;
  scenesContainer.replaceChildren();

  const scenePrompts = [
    "Scene 1 of 4. Establish the main characters and location. " + story,
    "Scene 2 of 4. Show the beginning of the main adventure. " + story,
    "Scene 3 of 4. Show the most exciting event. " + story,
    "Scene 4 of 4. Show the final beautiful and satisfying ending. " + story
  ];

  try {
    for (let i = 0; i < 4; i++) {
      message.textContent =
        "Sedang membuat adegan " + (i + 1) + " dari 4. Mohon tunggu...";

      const imageURL = await generateImage(scenePrompts[i]);

      if (!imageURL) {
        throw new Error("Gambar adegan " + (i + 1) + " kosong.");
      }

      const card = document.createElement("div");
      card.style.marginTop = "24px";

      const heading = document.createElement("h3");
      heading.textContent = "Adegan " + (i + 1);

      const image = document.createElement("img");
      image.src = imageURL;
      image.alt = "Gambar adegan " + (i + 1);
      image.style.width = "100%";
      image.style.borderRadius = "12px";
      image.style.display = "block";

      const link = document.createElement("a");
      link.href = imageURL;
      link.download =
        createFilename(titleInput.value) + "-adegan-" + (i + 1) + ".jpg";
      link.textContent = "Unduh adegan " + (i + 1);
      link.style.display = "block";
      link.style.color = "#55d6be";
      link.style.marginTop = "10px";

      card.append(heading, image, link);
      scenesContainer.appendChild(card);
    }

    message.textContent =
      "Berhasil! Keempat gambar adegan sudah dibuat.";

  } catch (error) {
    message.textContent =
      "Gagal membuat adegan: " + error.message;

  } finally {
    autoButton.disabled = false;
    button.disabled = false;
  }
});

// CINEMATIC CAMERA MOTION
const cameraButton = document.querySelector("#playCamera");
const cameraEffect = document.querySelector("#cameraEffect");
const cameraDuration = document.querySelector("#cameraDuration");

const cameraStyle = document.createElement("style");

cameraStyle.textContent = `
@keyframes cameraZoomIn {
  from { transform: scale(1); }
  to { transform: scale(1.25); }
}
@keyframes cameraZoomOut {
  from { transform: scale(1.25); }
  to { transform: scale(1); }
}
@keyframes cameraPanLeft {
  from { transform: translateX(5%) scale(1.15); }
  to { transform: translateX(-5%) scale(1.15); }
}
@keyframes cameraPanRight {
  from { transform: translateX(-5%) scale(1.15); }
  to { transform: translateX(5%) scale(1.15); }
}
@keyframes cameraDolly {
  from { transform: scale(1) translateY(0); }
  to { transform: scale(1.2) translateY(-2%); }
}
`;

document.head.appendChild(cameraStyle);

if (cameraButton) {
  cameraButton.addEventListener("click", () => {
    const effect = cameraEffect.value;
    const duration = Number(cameraDuration.value);

    const animations = {
      zoomIn: "cameraZoomIn",
      zoomOut: "cameraZoomOut",
      panLeft: "cameraPanLeft",
      panRight: "cameraPanRight",
      dolly: "cameraDolly"
    };

    const images = document.querySelectorAll("#scenes img, #result:not([hidden])");

    if (!images.length) {
      message.textContent = "Buat gambar adegan terlebih dahulu.";
      return;
    }

    images.forEach((image) => {
      image.style.animation = "none";
      image.style.transform = "none";
      void image.offsetWidth;
      image.style.animation = animations[effect] + " " + duration + "s ease-in-out infinite alternate";
    });

    message.textContent = "Cinematic camera motion aktif!";
  });
}

// EXPORT VIDEO MP4
const exportButton = document.querySelector("#exportVideo");
const videoDuration = document.querySelector("#videoDuration");
const videoMessage = document.querySelector("#videoMessage");
const videoPreview = document.querySelector("#videoPreview");
const videoDownload = document.querySelector("#videoDownload");
if (exportButton) {
  exportButton.addEventListener("click", async () => {
    const images = Array.from(document.querySelectorAll("#scenes img"));

    if (images.length === 0) {
      videoMessage.textContent = "Buat 4 adegan terlebih dahulu.";
      return;
    }

    exportButton.disabled = true;
    videoMessage.textContent = "Sedang membuat video MP4...";

    try {
      const imageData = await Promise.all(
        images.map(async (img) => {
          const response = await fetch(img.src);
          const blob = await response.blob();

          return await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
        })
      );


      const cameraMap = {
        zoomIn: "zoom",
        zoomOut: "zoom-out",
        panLeft: "pan-left",
        panRight: "pan-right",
        dolly: "zoom"
      };

      const response = await fetch("/api/video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          images: imageData,
          duration: Number(videoDuration.value),
          camera: cameraMap[cameraEffect.value] || "zoom"
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Gagal membuat video.");
      }

      const videoBlob = await response.blob();

      if (videoBlob.size === 0) {
        throw new Error("File video kosong.");
      }

      const videoURL = URL.createObjectURL(videoBlob);

videoPreview.src = videoURL;
videoPreview.style.display = "block";

videoDownload.href = videoURL;
videoDownload.download = "kisah-ai-video.mp4";
videoDownload.style.display = "inline-block";
videoDownload.textContent = "⬇ Unduh Video MP4";

      videoDownload.onclick = async (event) => {
  event.preventDefault();

  try {
    const response = await fetch(videoURL);
    const blob = await response.blob();

    const file = new File(
      [blob],
      "kisah-ai-video.mp4",
      { type: "video/mp4" }
    );

    if (navigator.share && navigator.canShare({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: "Video KISAH AI"
      });
    } else {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "kisah-ai-video.mp4";
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
  } catch (error) {
    videoMessage.textContent =
      "Unduh dibatalkan atau gagal: " + error.message;
  }
};
      videoMessage.textContent =
        "Video MP4 berhasil dibuat!";

    } catch (error) {
      videoMessage.textContent = "Gagal: " + error.message;
    } finally {
      exportButton.disabled = false;
    }
  });
}
