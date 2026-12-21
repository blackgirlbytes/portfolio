"""Read the latest trusted workflow artifact, or run the same collector locally."""
import io
import json
import subprocess
import sys
import zipfile
from datetime import datetime, timedelta, timezone
from pathlib import Path

REPO = "blackgirlbytes/portfolio"
WORKFLOW = "portfolio-discovery.yml"


def api(path):
    return subprocess.run(
        ["gh", "api", f"repos/{REPO}/actions/{path}"],
        stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True, timeout=45
    ).stdout


def latest():
    runs = json.loads(api(f"workflows/{WORKFLOW}/runs?status=success&branch=main&per_page=10"))
    for run in runs["workflow_runs"]:
        if run["event"] not in ("schedule", "workflow_dispatch"):
            continue
        artifacts = json.loads(api(f"runs/{run['id']}/artifacts"))["artifacts"]
        for item in artifacts:
            if item["name"] != "portfolio-leads" or item["expired"]:
                continue
            if item["size_in_bytes"] > 4000000:
                raise ValueError("Oversize archive")
            raw = api(f"artifacts/{item['id']}/zip")
            with zipfile.ZipFile(io.BytesIO(raw)) as archive:
                if archive.getinfo("leads.json").file_size > 4000000:
                    raise ValueError("Oversize lead list")
                data = json.loads(archive.read("leads.json"))
            age = datetime.now(timezone.utc) - datetime.fromisoformat(data["collected"])
            if not timedelta(0) <= age <= timedelta(days=5):
                raise ValueError("Stale artifact")
            if not isinstance(data["candidates"], list) or not data["since"]:
                raise ValueError("Incomplete artifact")
            print(f"Using GitHub Actions run {run['id']}", file=sys.stderr)
            return data
    raise ValueError("No recent run")


if __name__ == "__main__":
    try:
        data = latest()
    except (OSError, subprocess.SubprocessError, ValueError, TypeError, KeyError,
            zipfile.BadZipFile, RuntimeError) as error:
        print(f"GitHub leads unavailable ({type(error).__name__}). Collecting locally.", file=sys.stderr)
        subprocess.run([sys.executable, str(Path(__file__).with_name("collect.py"))], check=True)
    else:
        json.dump(data, sys.stdout, ensure_ascii=False, indent=2)
