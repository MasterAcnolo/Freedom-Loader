const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { pipeline } = require('node:stream/promises');

const target = process.argv[2];
if (target !== 'linux' && target !== 'win') {
  console.error('Usage: node scripts/fetch-binaries.js <linux|win>');
  process.exit(1);
}

const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'resources', 'binaries', target === 'win' ? 'win-32' : 'linux');
const tmpDir = path.join(rootDir, '.tmp-binaries');

fs.rmSync(tmpDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(tmpDir, { recursive: true });

async function download(url, dest) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to download ${url}: ${res.status} ${res.statusText}`);
  await pipeline(res.body, fs.createWriteStream(dest));
}

function findFile(dir, filename) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const found = findFile(fullPath, filename);
      if (found) return found;
    } else if (entry.name === filename) {
      return fullPath;
    }
  }
  return null;
}

async function run() {
  if (target === 'linux') {
    await download(
      'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_linux',
      path.join(outDir, 'yt-dlp')
    );

    const ffmpegArchive = path.join(tmpDir, 'ffmpeg.tar.xz');
    await download(
      'https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-linux64-gpl.tar.xz',
      ffmpegArchive
    );
    execFileSync('tar', ['-xJf', ffmpegArchive, '-C', tmpDir]);
    fs.copyFileSync(findFile(tmpDir, 'ffmpeg'), path.join(outDir, 'ffmpeg'));
    fs.copyFileSync(findFile(tmpDir, 'ffprobe'), path.join(outDir, 'ffprobe'));

    const denoArchive = path.join(tmpDir, 'deno.zip');
    await download(
      'https://github.com/denoland/deno/releases/latest/download/deno-x86_64-unknown-linux-gnu.zip',
      denoArchive
    );
    execFileSync('unzip', ['-q', '-o', denoArchive, '-d', tmpDir]);
    fs.copyFileSync(findFile(tmpDir, 'deno'), path.join(outDir, 'deno'));

    for (const bin of ['yt-dlp', 'ffmpeg', 'ffprobe', 'deno']) {
      fs.chmodSync(path.join(outDir, bin), 0o755);
    }
  } else {
    await download(
      'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe',
      path.join(outDir, 'yt-dlp.exe')
    );

    const ffmpegArchive = path.join(tmpDir, 'ffmpeg.zip');
    await download(
      'https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-win64-gpl.zip',
      ffmpegArchive
    );
    execFileSync('powershell', [
      '-NoProfile',
      '-Command',
      `Expand-Archive -Path '${ffmpegArchive}' -DestinationPath '${tmpDir}' -Force`
    ]);
    fs.copyFileSync(findFile(tmpDir, 'ffmpeg.exe'), path.join(outDir, 'ffmpeg.exe'));
    fs.copyFileSync(findFile(tmpDir, 'ffprobe.exe'), path.join(outDir, 'ffprobe.exe'));

    const denoArchive = path.join(tmpDir, 'deno.zip');
    await download(
      'https://github.com/denoland/deno/releases/latest/download/deno-x86_64-pc-windows-msvc.zip',
      denoArchive
    );
    execFileSync('powershell', [
      '-NoProfile',
      '-Command',
      `Expand-Archive -Path '${denoArchive}' -DestinationPath '${tmpDir}' -Force`
    ]);
    fs.copyFileSync(findFile(tmpDir, 'deno.exe'), path.join(outDir, 'deno.exe'));
  }

  fs.rmSync(tmpDir, { recursive: true, force: true });
  console.log(`Binaries ready in ${outDir}`);
}

run();