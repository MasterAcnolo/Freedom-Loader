from concurrent.futures import ThreadPoolExecutor
import threading
import requests

ports = [8787, 8788, 5963, 5964, 5965]
video_url = [
    "https://www.youtube.com/watch?v=ILR4LQiLDE4",
    "https://www.youtube.com/watch?v=3grLbFhuzes&pp=0gcJCTcIAYcqIYzv",
    "https://www.youtube.com/watch?v=1cMhZX3tfqM",
    "https://www.youtube.com/watch?v=abLEkywTtD4&pp=0gcJCTcIAYcqIYzv",
    "https://example.com/video5.mp4",
]
output_folders = [
    r"C:\Users\Utilisateur\Downloads\Nouveau dossier",
    r"C:\Users\Utilisateur\Downloads\Nouveau dossier\Test 1",
    r"C:\Users\Utilisateur\Downloads\Nouveau dossier\Test 2",
    r"C:\Users\Utilisateur\Downloads\Nouveau dossier\Test 3",
    r"C:\Users\Utilisateur\Downloads\Nouveau dossier\Test 4",
]

API_URL = "http://127.0.0.1:"


def send_info_request(target: tuple[int, str], barrier: threading.Barrier) -> tuple[int, str, int | str, str]:
    port, url_video = target
    url = f"{API_URL}{port}/info"
    payload = {
        "source": f"freedom-loader-test-{port}",
        "url": url_video,
    }

    barrier.wait()
    try:
        response = requests.post(url, json=payload, timeout=5)
        return port, url_video, response.status_code, response.text
    except requests.RequestException as exc:
        return port, url_video, "ERROR", str(exc)


def send_download_request(
    index: int,
    target: tuple[int, str, str],
    barrier: threading.Barrier,
) -> tuple[int, int, str, str, bool, int | str, str]:
    port, url_video, output_folder = target
    url = f"{API_URL}{port}/download"
    audio_only = index % 2 != 0
    payload = {
        "source": f"freedom-loader-test-{port}",
        "url": url_video,
        "outputFolder": output_folder,
        "audioOnly": audio_only,
    }

    barrier.wait()
    try:
        response = requests.post(url, json=payload, timeout=5)
        return index, port, url_video, output_folder, audio_only, response.status_code, response.text
    except requests.RequestException as exc:
        return index, port, url_video, output_folder, audio_only, "ERROR", str(exc)


if video_url:
    pairs = list(zip(ports, video_url))
    info_barrier = threading.Barrier(len(pairs))

    with ThreadPoolExecutor(max_workers=len(pairs)) as executor:
        info_results = list(executor.map(lambda item: send_info_request(item, info_barrier), pairs))

    for port, url_video, status, body in info_results:
        print(f"[INFO | {port}] video={url_video} status={status} body={body}")

if video_url and output_folders:
    download_tasks = list(enumerate(zip(ports, video_url, output_folders)))
    download_barrier = threading.Barrier(len(download_tasks))

    with ThreadPoolExecutor(max_workers=len(download_tasks)) as executor:
        futures = [
            executor.submit(send_download_request, idx, item, download_barrier)
            for idx, item in download_tasks
        ]
        download_results = [future.result() for future in futures]

    for idx, port, url_video, output_folder, audio_only, status, body in download_results:
        print(
            f"[DOWNLOAD #{idx} | {port}] video={url_video} folder={output_folder} "
            f"audioOnly={audio_only} status={status} body={body}"
        )