import json
import subprocess
import sys
from pathlib import Path

programs = {
    "python": ("main.py", [], ["python3", "-I", "main.py"]),
    "javascript": ("main.js", [], ["node", "--max-old-space-size=96", "main.js"]),
    "cpp": ("main.cpp", ["g++", "-std=c++17", "main.cpp", "-o", "main"], ["./main"]),
    "java": ("Main.java", ["javac", "-J-Xmx128m", "-proc:none", "Main.java"], ["java", "-Xmx96m", "Main"]),
}
job = json.load(sys.stdin)
file, compile_args, command = programs[job["language"]]
Path(file).write_text(job["source"], encoding="utf8")
try:
    if compile_args:
        subprocess.run(compile_args, stdin=subprocess.DEVNULL, timeout=7, check=True)
    result = subprocess.run(command, input=job["stdin"].encode(), timeout=3)
    sys.exit(result.returncode)
except subprocess.TimeoutExpired:
    sys.exit("Time limit exceeded.")
except subprocess.CalledProcessError:
    sys.exit(1)
