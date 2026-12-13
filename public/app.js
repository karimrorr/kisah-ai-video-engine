<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>KISAH AI CLOUD ENGINE</title>
  <style>
    body {
      margin: 0;
      padding: 25px;
      background: #101827;
      color: white;
      font-family: Arial, sans-serif;
    }
    .container {
      max-width: 700px;
      margin: auto;
    }
    h1 { color: #55d6be; }
    input, textarea {
      width: 100%;
      padding: 12px;
      margin: 8px 0;
      box-sizing: border-box;
      border: 0;
      border-radius: 10px;
      font-size: 16px;
    }
    textarea { height: 130px; }
    button {
      padding: 13px 20px;
      margin-top: 12px;
      background: #55d6be;
      border: 0;
      border-radius: 8px;
      font-weight: bold;
    }
    #message { margin-top: 18px; }
    #result {
      max-width: 100%;
      margin-top: 20px;
      border-radius: 12px;
    }
    #download {
      display: block;
      margin-top: 15px;
      color: #55d6be;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>KISAH AI CLOUD ENGINE</h1>
    <p>Buat gambar adegan cerita dengan AI.</p>

    <input
      id="title"
      type="text"
      placeholder="Judul gambar"
    >

    <textarea
      id="prompt"
      placeholder="Tuliskan cerita atau adegan yang ingin dibuat..."
    ></textarea>

    <button id="generate">✦ Buat gambar adegan</button>

    <div id="message">Siap membuat gambar AI.</div>

    <img id="result" hidden alt="Hasil gambar AI">

    <a id="download" hidden download="kisah-ai.jpg">
      Unduh gambar
    </a>
  </div>

  <script src="/app.js"></script>
</body>
</html>
