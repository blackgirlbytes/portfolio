"""Only accept expected regular files. Run from the clean base checkout."""
import re
import subprocess

allowed = re.compile(
    r"(?:lib/(?:content\.ts|migrated\.json|recordings\.json)|ARTICLE_MIGRATION\.md|"
    r"public/(?:writing/[a-z0-9][a-z0-9-]*/(?:[a-zA-Z0-9_-]+/)*"
    r"[a-zA-Z0-9_-]+\.(?:html|css|js|svg|png|jpe?g|webp|gif|mp4|webm|woff2)|"
    r"recordings/[a-zA-Z0-9_-]+\.(?:png|jpe?g|webp)))"
)
diff = subprocess.check_output(["git", "diff", "--cached", "--raw", "--no-renames", "-z"])
fields = diff.decode().split("\0")
for info, path in zip(fields[::2], fields[1::2]):
    _, mode, _, _, change = info.split()
    if (mode != "100644" or change not in ("A", "M") or not allowed.fullmatch(path)
            or (path.startswith("public/") and change != "A")):
        raise SystemExit("Unexpected portfolio change. Review the artifact manually.")
