FROM node:22-bookworm-slim

# Install Python, ffmpeg, and latest yt-dlp
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-pip \
    ffmpeg \
    ca-certificates \
  && pip3 install --no-cache-dir --break-system-packages -U yt-dlp \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY server.js index.html about.html tiktok-downloader.html youtube-downloader.html instagram-downloader.html facebook-downloader.html x-downloader.html ./
COPY assets ./assets

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000

EXPOSE 3000

CMD ["node", "server.js"]
