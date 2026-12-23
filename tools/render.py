"""Render the wedding film from the gallery and original score."""
from pathlib import Path
import subprocess
import sys
import tempfile

tools = Path(__file__).resolve().parent
media = tools.parent / "public" / "media"
out = Path.cwd() / "atelier-render.mp4"
if out.exists():
    raise SystemExit(f"Move {out} before rendering a new copy.")

with tempfile.TemporaryDirectory() as tmp:
    subprocess.run([sys.executable, tools / "score.py"], cwd=tmp, check=True)
    command = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-n"]
    for scene in [7, 4, 3, 1, 0, 5, 2, 6]:
        command.extend(["-i", str(media / f"event{scene}.webp")])
    command.extend([
        "-i", "score.wav", "-filter_complex", (tools / "atelier-video.txt").read_text(encoding="utf-8-sig"),
        "-map", "[v]", "-map", "8:a", "-t", "32", "-c:v", "libx264", "-crf", "20",
        "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "176k", "-movflags", "+faststart", str(out),
    ])
    subprocess.run(command, cwd=tmp, check=True)
print(out)
