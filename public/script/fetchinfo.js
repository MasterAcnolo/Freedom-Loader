/**
 * Converts a raw upload date string (format YYYYMMDD)
 * into a human-readable format (DD/MM/YYYY).
 *
 * @param {string} dateStr - The raw date string
 * @returns {string} The formatted date or "Unknown" if invalid
 */
function formatDate(dateStr) {
  if (!dateStr || dateStr.length !== 8) return "Inconnue";
  return `${dateStr.slice(6,8)}/${dateStr.slice(4,6)}/${dateStr.slice(0,4)}`;
}

/**
 * Converts a file size in bytes into megabytes (MB).
 *
 * Returns a formatted string with 2 decimals (e.g. "12.34 Mo").
 * If input is falsy, returns "Inconnue".
 */
function formatSize(bytes) {
  return bytes ? (bytes / (1024 * 1024)).toFixed(2) + " Mo" : "Unknown";
}

/**
 * Renders available yt-dlp technical metadata for a video.
 *
 * @param {Object} data - Normalized video metadata.
 * @param {boolean} enabled - Whether the advanced metadata section is enabled.
 * @returns {string} HTML for the technical metadata section, or an empty string.
 */
function renderNerdInfo(data, enabled) {
  const resolution = data.width && data.height
      ? `${data.width} × ${data.height}`
      : data.resolution;
  const fields = [
    ["Source", data.extractor],
    ["Format", data.format],
    ["Format ID", data.format_id],
    ["Container", data.ext],
    ["Resolution", resolution],
    ["Frame rate", formatNerdNumber(data.fps, " fps")],
    ["Dynamic range", data.dynamic_range],
    ["Video codec", data.vcodec],
    ["Video bitrate", formatNerdNumber(data.vbr, " kb/s")],
    ["Audio codec", data.acodec],
    ["Audio bitrate", formatNerdNumber(data.abr, " kb/s")],
    ["Total bitrate", formatNerdNumber(data.tbr, " kb/s")],
    ["Sample rate", formatNerdNumber(data.asr, " Hz")],
    ["Audio channels", data.audio_channels],
    ["File size", formatSize(data.filesize)],
    ["Estimated file size", formatSize(data.filesize_approx)],
    ["Protocol", data.protocol]
  ].filter(([, value]) => value !== undefined && value !== null && value !== "" && value !== "Unknown" && value !== "none");

  if (!fields.length) return "";

  return `
    <section class="nerd-info" ${enabled ? "" : "hidden"} aria-label="Nerd Info Display">
      <h4 class="nerd-info-title">Nerd Info Display</h4>
      <dl class="nerd-info-list">
        ${fields.map(([label, value]) => `
          <div class="nerd-info-item">
            <dt>${escapeHtml(label)}</dt>
            <dd>${escapeHtml(value)}</dd>
          </div>
        `).join("")}
      </dl>
    </section>
  `;
}

/**
 * Formats a finite numeric metadata value with its unit.
 *
 * @param {*} value - Metadata value to format.
 * @param {string} unit - Unit to append.
 * @returns {string|undefined} Formatted value, or undefined when unavailable.
 */
function formatNerdNumber(value, unit) {
  return typeof value === "number" && Number.isFinite(value)
      ? `${value}${unit}`
      : undefined;
}

/**
 * Escapes HTML special characters in a string to prevent XSS attacks.
 *
 * @param {*} value - Value to safely render in HTML.
 * @returns {string} HTML-escaped value.
 */
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  })[character]);
}

/**
 * Accepts HTTP(S) URLs for use in rendered links and images.
 *
 * @param {*} value - Candidate URL.
 * @returns {string} A normalized HTTP(S) URL, or an empty string when invalid.
 */
function safeHttpUrl(value) {
  if (typeof value !== "string") return "";

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

/**
 * Updates an image frame when its lazy-loaded image finishes or fails.
 *
 * @param {HTMLElement|null} frame - Container for the image and its placeholders.
 */
function bindImageLoading(frame) {
  const image = frame?.querySelector("img");
  if (!image) return;

  const showLoaded = () => {
    frame.classList.remove("is-loading");
    frame.classList.add("is-loaded");
  };
  const showError = () => {
    frame.classList.remove("is-loading");
    frame.classList.add("image-error");
    image.remove();
    const placeholder = frame.querySelector(".image-placeholder");
    if (placeholder) placeholder.hidden = false;
  };

  image.addEventListener("load", showLoaded, {once: true});
  image.addEventListener("error", showError, {once: true});

  if (image.complete) {
    if (image.naturalWidth > 0) showLoaded();
    else showError();
  }
}

/**
 * Formats a duration in seconds as minutes and seconds, or hours when needed.
 *
 * @param {number} duration - Duration in seconds.
 * @returns {string} Formatted duration, or "--:--" when unavailable.
 */
function formatDuration(duration) {
  if (typeof duration !== "number" || !Number.isFinite(duration)) return "--:--";

  const totalSeconds = Math.floor(duration);
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const hours = Math.floor(totalSeconds / 3600);

  return hours > 0
      ? `${hours}:${minutes.toString().padStart(2, "0")}:${seconds}`
      : `${minutes}:${seconds}`;
}

/**
 * Calculates and formats the total duration of a playlist.
 *
 * @param {Array<Object>} videos - Playlist videos with duration values in seconds.
 * @returns {string} Formatted total, or "Unavailable" if any duration is missing.
 */
function formatTotalDuration(videos) {
  if (!videos.length || videos.some(video => typeof video.duration !== "number" || !Number.isFinite(video.duration))) {
    return "Unavailable";
  }

  const totalSeconds = Math.floor(videos.reduce((total, video) => total + video.duration, 0));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${seconds}s`;
  return `${seconds}s`;
}

/**
 * Fetches video or playlist metadata through the Electron IPC bridge.
 *
 * @param {string} url - Video or playlist URL
 * @returns {Promise<Object>} Parsed metadata or error object
 */
async function fetchVideoInfo(url) {
  try {
    return await window.infoAPI.fetchInfo(url);
  } catch{
    // return {error: e?.message || " to fetch info"};
    return {error: "Unable to fetch info"};
  }
}

/**
 * Initializes the video info system UI.
 *
 * - Listens to URL input changes
 * - Automatically fetches video/playlist metadata if enabled
 * - Renders either playlist UI or single video UI
 * - Handles loading states and caching (lastFetchedUrl)
 *
 * Also manages dynamic playlist title injection into the form.
 */
async function init() {

  // Main input listener: triggers auto-fetch when URL changes
  document.addEventListener("DOMContentLoaded", () => {
    const urlInput = document.getElementById("UrlInput");
    const infoDiv = document.getElementById("videoInfo");
    const loaderBox = document.getElementById("loaderBox");
    const form = document.getElementById("downloadForm");
    const nerdInfoToggle = document.getElementById("nerdInfoDisplay");

    nerdInfoToggle?.addEventListener("change", () => {
      const nerdInfo = infoDiv.querySelector(".nerd-info");
      if (nerdInfo) nerdInfo.hidden = !nerdInfoToggle.checked;
    });

    // Input caché pour stocker le titre de la playlist
    let playlistTitleInput = document.getElementById("playlistTitle");
    if (!playlistTitleInput) {
      playlistTitleInput = document.createElement("input");
      playlistTitleInput.type = "hidden";
      playlistTitleInput.name = "playlistTitle";
      playlistTitleInput.id = "playlistTitle";
      form.appendChild(playlistTitleInput);
    }

    let lastFetchedUrl = "";

    urlInput.addEventListener("input", async () => {

      const configFeatures = await window.featureAPI.getFeatures();
      if (!configFeatures.autoCheckInfo) return;

      const url = urlInput.value.trim();

      // IF field empty -> total reset
      if (!url || url.length < 2) {
        infoDiv.innerHTML = "";
        infoDiv.classList.remove("visible", "playlist-mode");
        playlistTitleInput.value = "";
        lastFetchedUrl = "";
        return;
      }

      if (url === lastFetchedUrl) return;
      lastFetchedUrl = url;

      loaderBox.style.display = "flex";
      const data = await fetchVideoInfo(url);
      loaderBox.style.display = "none";


      if (data.error) {
        infoDiv.innerHTML = `
          <div class="video-info-error">
            <strong>${escapeHtml(data.error)}</strong>
          </div>
        `;
        infoDiv.classList.add("visible");
        infoDiv.classList.remove("playlist-mode");
        playlistTitleInput.value = "";
        loaderBox.style.display = "none";
        return;
      }

      // ---------- PLAYLIST ----------
      if (data.type === "playlist") {
        const videos = Array.isArray(data.videos) ? data.videos : [];
        const firstVideo = videos[0];
        const coverUrl = safeHttpUrl(firstVideo?.thumbnail);
        const title = escapeHtml(data.title || "Untitled playlist");
        const channel = escapeHtml(data.channel);
        const description = escapeHtml(data.description);
        const count = Number.isFinite(data.count) ? data.count : videos.length;
        const totalDuration = formatTotalDuration(videos);
        const playlistUrl = safeHttpUrl(url);
        const channelUrl = safeHttpUrl(data.channel_url);
        const titleContent = playlistUrl
            ? `<a class="playlist-title-link" href="${escapeHtml(playlistUrl)}" target="_blank" rel="noopener noreferrer" title="${title}">${title}</a>`
            : title;
        const channelContent = channelUrl
            ? `<a class="playlist-channel-link" href="${escapeHtml(channelUrl)}" target="_blank" rel="noopener noreferrer">${channel}</a>`
            : channel;

        playlistTitleInput.value = data.title || "";
        infoDiv.classList.add("playlist-mode");
        infoDiv.innerHTML = `
          <section class="playlist-cover-panel" aria-label="Playlist information">
            <div class="playlist-cover-frame ${coverUrl ? "image-frame is-loading" : ""}">
              ${coverUrl
            ? `<span class="image-skeleton" aria-hidden="true"></span>
                  <img class="playlist-cover" loading="lazy" decoding="async" src="${escapeHtml(coverUrl)}" alt="Cover for ${title}">
                  <div class="image-placeholder" role="img" aria-label="Playlist cover unavailable" hidden>Image unavailable</div>`
                : `<div class="playlist-cover-placeholder" role="img" aria-label="No playlist cover available">No cover available</div>`}
              <span class="playlist-cover-badge">Playlist</span>
            </div>
            <div class="playlist-info">
              <h3 class="playlist-title">${titleContent}</h3>
              <div class="playlist-meta">
                <div class="playlist-detail">
                  <span class="playlist-detail-label">Videos</span>
                  <span class="playlist-detail-value">${count}</span>
                </div>
                <div class="playlist-detail">
                  <span class="playlist-detail-label">Total duration</span>
                  <span class="playlist-detail-value">${totalDuration}</span>
                </div>
                ${channel ? `<div class="playlist-detail">
                  <span class="playlist-detail-label">Channel</span>
                  <span class="playlist-detail-value">${channelContent}</span>
                </div>` : ""}
              </div>
            </div>
          </section>
          <section class="playlist-list-panel" aria-label="Playlist videos">
            <div class="playlist-list-heading">
              <span>Title</span>
              <span>Duration</span>
            </div>
            <div id="playlistVideos">
              ${videos.length ? videos.map(video => {
                const videoTitle = escapeHtml(video.title || "Untitled video");
                const rawUrl = video.id
                    ? `https://www.youtube.com/watch?v=${encodeURIComponent(video.id)}`
                    : video.url;
                const safeUrl = escapeHtml(safeHttpUrl(rawUrl));
                const titleContent = safeUrl
                    ? `<a class="playlist-video-title" href="${safeUrl}" target="_blank" rel="noopener noreferrer" title="${videoTitle}">${videoTitle}</a>`
                    : `<span class="playlist-video-title">${videoTitle}</span>`;

                return `
                  <div class="playlist-video-row">
                    ${titleContent}
                    <span class="playlist-video-duration">${formatDuration(video.duration)}</span>
                    ${safeUrl ? `<button class="copy-btn playlist-copy-btn" data-url="${safeUrl}" type="button" title="Copy URL" aria-label="Copy URL for ${videoTitle}">
                      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="8" y="8" width="12" height="12" rx="2" stroke="currentColor" stroke-width="2"/>
                        <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" stroke="currentColor" stroke-width="2"/>
                      </svg>
                    </button>` : ""}
                  </div>
                `;
              }).join("") : '<p class="playlist-empty">No videos found in this playlist.</p>'}
            </div>
          </section>
        `;

        bindImageLoading(infoDiv.querySelector(".playlist-cover-frame"));

        const listDiv = document.getElementById("playlistVideos");

        // Copy Button
        listDiv.addEventListener("click", event => {
          const btn = event.target.closest(".copy-btn");
          if (btn) {
            if (btn.disabled) return;

            btn.disabled = true;
            navigator.clipboard.writeText(btn.dataset.url)
                .then(() => {
                  const original = btn.innerHTML;

                  btn.style.opacity = 0;
                  btn.style.transform = "scale(0.7)";

                  setTimeout(() => {
                    btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M5 13l4 4L19 7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>`;
                    btn.style.opacity = 1;
                    btn.style.transform = "scale(1)";

                    setTimeout(() => {
                      btn.style.opacity = 0;
                      btn.style.transform = "scale(0.7)";

                      setTimeout(() => {
                        btn.innerHTML = original;
                        btn.style.opacity = 1;
                        btn.style.transform = "scale(1)";
                        btn.disabled = false;
                      }, 300);

                    }, 1000);

                  }, 300);
                })
                .catch(() => {
                  const original = btn.innerHTML;
                  btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
                </svg>`;
                  setTimeout(() => {
                    btn.innerHTML = original;
                    btn.disabled = false;
                  }, 1500);
                });
          }
        });

        infoDiv.classList.add("visible");
        return;
      }

      infoDiv.classList.remove("playlist-mode");
      playlistTitleInput.value = "";

      // ---------- SINGLE VIDEO  ----------
      const durationStr = data.duration
          ? `${Math.floor(data.duration / 60)}m ${(data.duration % 60).toString().padStart(2, "0")}s`
          : "Unknown";

      const sizeStr = formatSize(data.filesize_approx);
      const readableDate = formatDate(data.upload_date);
      const isPlaylist = url.includes("list=");
      const thumbnailUrl = safeHttpUrl(data.thumbnail);
      const videoUrl = safeHttpUrl(isPlaylist ? url : data.webpage_url);
      const channelUrl = safeHttpUrl(data.channel_url);
      const videoTitle = escapeHtml(data.title || "Untitled video");
      const extractor = escapeHtml(data.extractor || "video");
      const uploader = escapeHtml(data.uploader || "Unknown");
      const nerdInfoHtml = renderNerdInfo(data, configFeatures.nerdInfoDisplay);
      const titleContent = videoUrl
          ? `<a class="custom-link" id="title" href="${escapeHtml(videoUrl)}" target="_blank" rel="noopener noreferrer">${videoTitle}</a>`
          : `<span class="custom-link" id="title">${videoTitle}</span>`;
      const uploaderContent = channelUrl
          ? `<a class="custom-link" href="${escapeHtml(channelUrl)}" target="_blank" rel="noopener noreferrer"><strong>${uploader}</strong></a>`
          : `<strong>${uploader}</strong>`;
      const thumbnailContent = thumbnailUrl
          ? `<span class="image-skeleton" aria-hidden="true"></span>
            <img loading="lazy" decoding="async" src="${escapeHtml(thumbnailUrl)}" alt="Thumbnail of ${videoTitle} from ${extractor}">
            <div class="image-placeholder" role="img" aria-label="Video thumbnail unavailable" hidden>Image unavailable</div>`
          : "";

      infoDiv.innerHTML = `
          <div class="thumb-wrapper ${isPlaylist ? "is-playlist" : ""} ${thumbnailUrl ? "image-frame is-loading" : ""}">
            ${thumbnailContent}
          </div>
          <div class="title-uploader">
          
            ${titleContent}
            <p style="display: flex; gap: 5px; margin: 0"> by ${uploaderContent} </p>
            
            <div class="details">
              <p><strong>Duration :</strong> ${escapeHtml(durationStr)}</p>
              <p><strong>Upload Date :</strong> ${escapeHtml(readableDate)}</p>
              <p><strong>Estimed Size :</strong> ${escapeHtml(sizeStr)}</p>
            </div>
            
          </div>
          ${nerdInfoHtml}
      `;

      bindImageLoading(infoDiv.querySelector(".thumb-wrapper.image-frame"));
      infoDiv.classList.add("visible");
    });

  });

}

init();