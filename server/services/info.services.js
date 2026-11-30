const { execFile } = require("child_process");
const { userYtDlp, denoPath } = require("../helpers/path.helpers");
const {getUserBrowser} = require("../helpers/getBrowser.helpers");
const { logger } = require("../logger");
const {parseVideo, parsePlaylist} = require("../helpers/parseInfo.helpers");
const {isUrlPlaylist} = require("../helpers/playlist.helpers");

/**
 * Retrieves metadata for a video or playlist using yt-dlp.
 *
 * The command executes yt-dlp in JSON mode and returns the
 * parsed response object without downloading any media.
 *
 * Features:
 * - Supports videos and playlists
 * - Imports browser cookies when available
 * - Uses Deno for JavaScript extraction
 * - Applies a 30-second timeout
 * - Limits response size to 10 MB
 *
 * @param {string} url - Video or playlist URL to inspect.
 * @returns {Promise<Object>} Resolves with the metadata returned by yt-dlp.
 *
 */
function fetchInfo(url) {
  /**
   * Base yt-dlp arguments used to retrieve metadata
   * without downloading media files.
   */
  const metadataArgs = [
    "--js-runtimes",
    `deno:${denoPath}`,
    "--dump-single-json",
    "--ignore-errors",
    "--yes-playlist",
    "--cookies-from-browser",
    `${getUserBrowser()}`,
    "--extractor-args",
    "youtube:player_client=default",
    "--ignore-no-formats-error",
    "--flat-playlist"
  ];

  return new Promise((resolve, reject) => {
    execFile(
        userYtDlp,
        [...metadataArgs, url],
        {
          timeout: 30_000, // 30s, if more timeout
          maxBuffer: 100 * 1024 * 1024, // Maximum response size: 100 MB (Node.js default is much smaller)
        },
        (error, stdout, stderr) => {
          if (stderr) {
            const lower = stderr?.toLowerCase();
            if (
                lower.includes("sign in to confirm") ||
                lower.includes("failed to decrypt") ||
                lower.includes("could not copy")
            ) {
              return reject(
                  new Error(
                      `Unable to extract cookies from ${getUserBrowser()}. Please log in to this browser and try again.`
                  )
              );
            }
          }

          if (error) {
            logger.error(`YT-DLP Error: ${error.message}`);
            if (stderr) logger.debug(`stderr: ${stderr}`);
            return reject(new Error("Unable to fetch Info."));
          }

          if (!stdout) return reject(new Error("No Data Received."));

          try {
            const data = JSON.parse(stdout);
            resolve(data);
          } catch (e) {
            logger.error(`JSON Parsing Error: ${e.message}`);
            reject(new Error("JSON unreadable."));
          }
        }
    );
  });
}

/**
 * Fetches and normalizes metadata for a video or playlist.
 * Handles playlist fallback to single video when playlist extraction fails
 * or when playlist contains only one entry.
 *
 * @param {string} url - Video or playlist URL
 * @returns {Promise<Object>} Normalized metadata object
 */
async function fetchNormalizedInfo(url) {
  if (!url || typeof url !== "string") {
    throw new Error("Invalid URL");
  }

  const isPlaylistUrl = isUrlPlaylist(url);
  let data;

  try {
    data = await fetchInfo(url);
  } catch (err) {
    if (isPlaylistUrl) {
      logger.info(
          `Playlist fetch failed: ${err.message}. Retrying as single video...`
      );
      try {
        const singleVideoUrl = url.split("&list")[0].split("?list")[0];
        data = await fetchInfo(singleVideoUrl);
        logger.info("Single video fetch succeeded after playlist failure");
      } catch (retryErr) {
        logger.error(`Single video fetch also failed: ${retryErr.message}`);
        throw err;
      }
    } else {
      throw err;
    }
  }

  if (data && data._type === "playlist") {
    const entries = Array.isArray(data.entries) ? data.entries.filter(Boolean) : [];

    if (entries.length === 1) {
      const singleVideo = parseVideo(entries[0]);
      logger.info(`Playlist with 1 item converted to video: ${singleVideo.title}`);
      return singleVideo;
    }

    const firstEntry = entries[0];
    const firstEntryThumbnail = firstEntry?.thumbnail || firstEntry?.thumbnails?.at(-1)?.url;
    if (firstEntry && !firstEntryThumbnail) {
      const firstVideoUrl = getFirstEntryUrl(firstEntry, url);
      if (firstVideoUrl) {
        try {
          const firstVideo = parseVideo(await fetchInfo(firstVideoUrl));
          if (firstVideo.thumbnail) {
            entries[0] = {...firstEntry, thumbnail: firstVideo.thumbnail};
          }
        } catch (err) {
          logger.warn(`Unable to fetch first playlist video thumbnail: ${err.message}`);
        }
      }
    }

    const playlist = parsePlaylist({...data, entries});
    logger.info(`Playlist fetched: ${playlist.title} (${playlist.count} videos)`);
    return playlist;
  }

  const video = parseVideo(data);
  logger.info(`Video fetched: ${video.title}`);
  return video;
}

/**
 * Resolves the first playlist entry's URL for a metadata lookup.
 *
 * Uses the entry URL when available, or constructs a YouTube URL from its ID
 * when the playlist itself is from YouTube.
 *
 * @param {Object} entry - First playlist entry returned by yt-dlp.
 * @param {string} playlistUrl - Original playlist URL.
 * @returns {string|null} Resolved video URL, or null when it cannot be determined.
 */
function getFirstEntryUrl(entry, playlistUrl) {
  const entryUrl = entry.webpage_url || entry.url;
  if (typeof entryUrl === "string" && /^https?:\/\//i.test(entryUrl)) {
    return entryUrl;
  }

  if (!entry.id) return null;

  try {
    const playlistHost = new URL(playlistUrl).hostname.toLowerCase();
    if (playlistHost === "youtube.com" || playlistHost.endsWith(".youtube.com") || playlistHost === "youtu.be") {
      return `https://www.youtube.com/watch?v=${encodeURIComponent(entry.id)}`;
    }
  } catch (err) {
    logger.warn(`Unable to resolve first playlist video URL: ${err.message}`);
  }

  return null;
}

module.exports = {fetchInfo, fetchNormalizedInfo};
