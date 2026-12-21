"""Collect public leads for review. Never treat a search hit as a verified credit."""
import json
import sys
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone

CHANNEL = "UCGgeZoE-evXnATA6JtNvILQ"
NOW = datetime.now(timezone.utc)
SINCE = (NOW - timedelta(days=30)).strftime("%Y-%m-%dT%H:%M:%SZ")
NAMES = ["Rizel Scarlett", "Rizèl Scarlett", "blackgirlbytes"]


def fetch(url, params=None, headers=None):
    if params:
        url += "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=headers or {})
    with urllib.request.urlopen(req, timeout=20) as response:
        return response.read(8000000)


def podcast(name):
    data = json.loads(fetch("https://itunes.apple.com/search", {
        "term": name, "media": "podcast", "entity": "podcastEpisode", "limit": 100
    }))
    for row in data["results"]:
        if row.get("releaseDate", "") >= SINCE:
            yield dict(title=row["trackName"], show=row["collectionName"],
                       date=row["releaseDate"], url=row["trackViewUrl"],
                       description=row.get("description", "")[:1500],
                       artwork=row.get("artworkUrl600"))


def channel():
    doc = ET.fromstring(fetch("https://www.youtube.com/feeds/videos.xml", {"channel_id": CHANNEL}))
    if not doc.tag.endswith("}feed"):
        raise ValueError("Unexpected feed")
    for entry in doc.findall("{*}entry"):
        date = entry.findtext("{*}published")
        if date >= SINCE:
            yield dict(title=entry.findtext("{*}title"), date=date,
                       url=entry.find("{*}link").attrib["href"])


def channel_page(tab):
    # The public channel listing has relative dates. Verify dates before importing.
    html = fetch("https://www.youtube.com/@blackgirlbytes/" + tab).decode()
    data = json.JSONDecoder().raw_decode(html.split("ytInitialData = ", 1)[1])[0]
    tabs = data["contents"]["twoColumnBrowseResultsRenderer"]["tabs"]
    current = next(t["tabRenderer"] for t in tabs if t.get("tabRenderer", {}).get("selected"))
    found = False
    for item in current["content"]["richGridRenderer"]["contents"][:15]:
        card = item.get("richItemRenderer", {}).get("content", {}).get("lockupViewModel", {})
        if card.get("contentType") != "LOCKUP_CONTENT_TYPE_VIDEO":
            continue
        meta = card["metadata"]["lockupMetadataViewModel"]
        found = True
        yield dict(title=meta["title"]["content"], verifyDate=True,
                   url="https://www.youtube.com/watch?v=" + card["contentId"])
    if not found:
        raise ValueError("Channel listing unavailable")


def main():
    leads = {}
    status = {}

    def check(source, rows):
        count = 0
        try:
            for row in rows:
                leads.setdefault(row["url"], row)
                count += 1
            status[source] = f"{count} leads"
        except Exception as exc:
            # URLs can contain credentials. Never log exception messages.
            status[source] = f"Partial or unavailable ({type(exc).__name__} {getattr(exc, 'code', '')})"

    check("YouTube channel feed", channel())
    if status["YouTube channel feed"].startswith("Partial"):
        for tab in ("videos", "streams"):
            check("YouTube public " + tab, channel_page(tab))
    for name in NAMES:
        check("Apple Podcasts " + name, podcast(name))
    status["YouTube guests"] = "Public search by local Codex"
    status["X"] = "Public search by local Codex, coverage may be incomplete"
    for source, result in status.items():
        print(f"{source}: {result}", file=sys.stderr)
    json.dump(dict(collected=NOW.isoformat(), since=SINCE, coverage=status, candidates=list(leads.values())), sys.stdout,
              ensure_ascii=False, indent=2)


if __name__ == "__main__":
    main()
