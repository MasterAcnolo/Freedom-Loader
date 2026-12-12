/**
 * Normalizes a video payload by attaching the resource type.
 *
 * @param {Object} data - Raw video metadata.
 * @returns {Object} Normalized video object.
 */
function parseVideo(data) {
  return {
    type: "video",

    id: data.id,
    title: data.title,
    fulltitle: data.fulltitle,

    webpage_url: data.webpage_url,
    thumbnail: data.thumbnail || data.thumbnails?.at(-1)?.url || null,

    duration: data.duration,

    channel: data.channel,
    channel_url: data.channel_url,

    uploader: data.uploader,
    uploader_id: data.uploader_id,
    uploader_url: data.uploader_url,

    extractor: data.extractor,
    format: data.format,
    format_id: data.format_id,
    format_note: data.format_note,
    ext: data.ext,
    protocol: data.protocol,
    resolution: data.resolution,
    width: data.width,
    height: data.height,
    fps: data.fps,
    dynamic_range: data.dynamic_range,
    vcodec: data.vcodec,
    vbr: data.vbr,
    acodec: data.acodec,
    abr: data.abr,
    tbr: data.tbr,
    asr: data.asr,
    audio_channels: data.audio_channels,
    filesize: data.filesize,
    filesize_approx: data.filesize_approx,

    is_live: data.is_live,
    upload_date: data.upload_date,

    view_count: data.view_count,
    like_count: data.like_count,
    categories: data.categories,
    tags: data.tags,

    // heatmap: data.heatmap,
  };
}

/**
 * Transforms a raw playlist payload into a normalized structure
 * containing playlist metadata and a simplified list of videos.
 *
 * @param {Object} data - Raw playlist metadata.
 * @returns {Object} Normalized playlist object.
 */
function parsePlaylist(data) {
  const entries = Array.isArray(data.entries) ? data.entries.filter(Boolean) : [];

  return {
    type: "playlist",
    title: data.title || data.id,
    channel: data.uploader,
    channel_url: data.channel_url || data.uploader_url,
    description: data.description,
    count: entries.length,
    videos: entries.map(v => ({
      id: v.id,
      title: v.title,
      url: v.webpage_url || v.url,
      duration: v.duration,
      thumbnail: v.thumbnail || v.thumbnails?.at(-1)?.url || null,
      uploader: v.uploader
    }))
  };
}

module.exports = { parseVideo, parsePlaylist };