"""Refresh orbits.json from CelesTrak (public orbital data, no key).
Runs on GitHub's servers once a day, so website visitors never contact any outside site."""
import json, time, urllib.request

IDS = [25544, 48274, 20580, 44804, 49260, 40697, 43013, 27424, 44713, 43873, 37846, 43286, 41752]
KEEP = ["OBJECT_NAME", "NORAD_CAT_ID", "EPOCH", "MEAN_MOTION", "ECCENTRICITY", "INCLINATION",
        "RA_OF_ASC_NODE", "ARG_OF_PERICENTER", "MEAN_ANOMALY"]
out = []
for i in IDS:
    url = f"https://celestrak.org/NORAD/elements/gp.php?CATNR={i}&FORMAT=json"
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "ORVANTA-Orbit-updater"})
        with urllib.request.urlopen(req, timeout=30) as r:
            data = json.load(r)
        if data:
            out.append({k: data[0][k] for k in KEEP if k in data[0]})
    except Exception as e:
        print("skip", i, e)
    time.sleep(1.5)
if len(out) >= len(IDS) // 2:
    with open("orbits.json", "w") as f:
        json.dump(out, f, separators=(",", ":"))
    print("wrote", len(out), "orbits")
else:
    raise SystemExit("too few orbits fetched; keeping the old file")
