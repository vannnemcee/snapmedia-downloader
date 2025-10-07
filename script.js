
    async function download() {
      const url = document.getElementById('tiktokUrl').value.trim();
      const resultBox = document.getElementById('result');
      if(!url) {
        alert("Masukkan link TikTok dulu!");
        return;
      }
      resultBox.innerHTML = "⏳ Sedang memproses...";

      try {
        // Gunakan API Tikwm (lebih stabil, support link pendek)
        const apiUrl = `https://www.tikwm.com/api/?url=${encodeURIComponent(url)}`;
        const res = await fetch(apiUrl);
        const data = await res.json();

        if(data && data.data && data.data.play) {
          const videoUrl = data.data.play;
          resultBox.innerHTML = `
            ✅ Berhasil!<br>
            <video src="${videoUrl}" controls width="300"></video><br>
            <a class="download" href="${videoUrl}" target="_blank" download="tiktok.mp4">Download Video</a>
          `;
        } else {
          resultBox.innerHTML = "⚠️ Gagal mendapatkan link video.";
        }
      } catch(err) {
        console.error(err);
        resultBox.innerHTML = "❌ Terjadi error saat memproses.";
      }
    }
