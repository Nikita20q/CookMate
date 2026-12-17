import subprocess
import sys

INDEXES = (
    "https://pypi.tuna.tsinghua.edu.cn/simple",
    "https://pypi.org/simple",
)


def main():
    status = 1
    for index in INDEXES:
        print(f"Installing dependencies from {index}", flush=True)
        result = subprocess.run([
            sys.executable, "-m", "pip", "install", "--no-cache-dir",
            "--index-url", index, "--timeout", "20", "--retries", "1",
            *sys.argv[1:],
        ])
        status = result.returncode
        if status == 0:
            return 0
        if status < 0:
            return 1
        if index != INDEXES[-1]:
            print("Installation failed; trying the next index.", flush=True)
    return status


if __name__ == "__main__":
    sys.exit(main())