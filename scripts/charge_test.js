// For this test you should start the app with some specific ports. 
const ports = [8787, 8788, 5963, 5964, 5965];

const videoUrls = [
  "https://www.youtube.com/watch?v=ILR4LQiLDE4",
  "https://www.youtube.com/watch?v=3grLbFhuzes&pp=0gcJCTcIAYcqIYzv",
  "https://www.youtube.com/watch?v=1cMhZX3tfqM",
  "https://www.youtube.com/watch?v=abLEkywTtD4&pp=0gcJCTcIAYcqIYzv",
  "https://example.com/video5.mp4", // 5965 should fail
];
const outputFolders = [
  "C:\\Users\\Utilisateur\\Downloads\\Nouveau dossier",
  "C:\\Users\\Utilisateur\\Downloads\\Nouveau dossier\\Test 1",
  "C:\\Users\\Utilisateur\\Downloads\\Nouveau dossier\\Test 2",
  "C:\\Users\\Utilisateur\\Downloads\\Nouveau dossier\\Test 3",
  "C:\\Users\\Utilisateur\\Downloads\\Nouveau dossier\\Test 4",
];

const apiUrl = "http://127.0.0.1:";

async function postJson(url, payload) {
  const controller = new AbortController();
  const timer = 0;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const body = await response.text();
    return { status: response.status, body };
  } catch (error) {
    return { status: "ERROR", body: error.message };
  } finally {
    clearTimeout(timer);
  }
}

async function sendInfoRequest(port, urlVideo) {
  const url = `${apiUrl}${port}/info`;
  const payload = {
    source: `freedom-loader-test-${port}`,
    url: urlVideo,
  };
  const { status, body } = await postJson(url, payload);
  return { port, urlVideo, status, body };
}

async function sendDownloadRequest(index, port, urlVideo, outputFolder) {
  const url = `${apiUrl}${port}/download`;
  const audioOnly = index % 2 !== 0;
  const payload = {
    source: `freedom-loader-test-${port}`,
    url: urlVideo,
    outputFolder,
    audioOnly,
  };
  const { status, body } = await postJson(url, payload);
  return { index, port, urlVideo, outputFolder, audioOnly, status, body };
}

async function main() {
  const count = Math.min(ports.length, videoUrls.length);

  if (count > 0) {
    const infoResults = await Promise.all(
      Array.from({ length: count }, (_, i) => sendInfoRequest(ports[i], videoUrls[i]))
    );
    for (const r of infoResults) {
      console.log(`[INFO | ${r.port}] video=${r.urlVideo} status=${r.status} body=${r.body}`);
    }
  }

  const downloadCount = Math.min(count, outputFolders.length);
  if (downloadCount > 0) {
    const downloadResults = await Promise.all(
      Array.from({ length: downloadCount }, (_, i) =>
        sendDownloadRequest(i, ports[i], videoUrls[i], outputFolders[i])
      )
    );
    for (const r of downloadResults) {
      console.log(
        `[DOWNLOAD #${r.index} | ${r.port}] video=${r.urlVideo} folder=${r.outputFolder} ` +
          `audioOnly=${r.audioOnly} status=${r.status} body=${r.body}`
      );
    }
  }
}

main();