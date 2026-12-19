import os
from pathlib import Path
import subprocess
import sys
import threading
import time
import urllib.request
import webbrowser

BASE_DIR = Path(__file__).resolve().parent


def log(section: str, message: str, status: str = "INFO") -> None:
    print(f"[{status}] {section:<14}: {message}")


def free_port(port: int) -> None:
    if sys.platform != "win32":
        return
    try:
        output = subprocess.check_output(f'netstat -aon | findstr ":{port} "', shell=True).decode()
        for line in output.strip().splitlines():
            parts = line.strip().split()
            if len(parts) >= 5 and f":{port}" in parts[1]:
                pid = parts[-1]
                if pid and pid != "0" and int(pid) != os.getpid():
                    subprocess.run(
                        f"taskkill /F /PID {pid}",
                        shell=True,
                        stdout=subprocess.DEVNULL,
                        stderr=subprocess.DEVNULL,
                    )
                    time.sleep(0.4)
    except Exception:
        pass


def start_backend():
    free_port(8000)
    log("BACKEND", "Starting FastAPI kernel on http://127.0.0.1:8000...")
    cmd = [sys.executable, "-m", "uvicorn", "backend.app.main:app", "--host", "127.0.0.1", "--port", "8000"]
    return subprocess.Popen(cmd, cwd=str(BASE_DIR))


def start_frontend():
    free_port(3000)
    log("FRONTEND", "Starting Next.js client on http://localhost:3000...")
    npm_cmd = "npm.cmd" if sys.platform == "win32" else "npm"
    return subprocess.Popen([npm_cmd, "run", "dev"], cwd=str(BASE_DIR / "frontend"))


def main():
    print("EPOCH: Explore Python, Optimize Code, Harness AI")
    backend_proc = start_backend()
    time.sleep(1.5)
    frontend_proc = start_frontend()

    def open_browser():
        time.sleep(3)
        for _ in range(25):
            try:
                urllib.request.urlopen("http://localhost:3000", timeout=1)
                log("SYSTEM", "Epoch ready at http://localhost:3000", "OK")
                webbrowser.open("http://localhost:3000")
                break
            except Exception:
                time.sleep(1)

    threading.Thread(target=open_browser, daemon=True).start()

    try:
        backend_proc.wait()
    except KeyboardInterrupt:
        backend_proc.terminate()
        frontend_proc.terminate()


if __name__ == "__main__":
    main()
