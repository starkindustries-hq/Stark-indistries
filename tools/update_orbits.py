"""Refresh orbits.json from CelesTrak (public orbital data, no key).
Runs on GitHub's servers once a day, so website visitors never contact any outside site."""
import json, re, time, urllib.request

IDS = [25544, 48274, 20580, 44804, 49260, 40697, 43013, 27424, 44713, 43873, 37846, 43286, 41752]
KEEP = ["OBJECT_NAME", "NORAD_CAT_ID", "EPOCH", "MEAN_MOTION", "ECCENTRICITY", "INCLINATION",
        "RA_OF_ASC_NODE", "ARG_OF_PERICENTER", "MEAN_ANOMALY"]
NAME_OK = re.compile(r"^[A-Z0-9 ()/.+-]{1,40}$")
NUM = {"MEAN_MOTION": (0.5, 20), "ECCENTRICITY": (0, 0.99), "INCLINATION": (0, 180),
       "RA_OF_ASC_NODE": (0, 360), "ARG_OF_PERICENTER": (0, 360), "MEAN_ANOMALY": (0, 360)}

def clean(d, want_id):
    """Only plain, in-range numbers and a plain name reach the website: a tampered feed can't inject anything."""
    try:
        if int(d.get("NORAD_CAT_ID")) != want_id: return None
        name = str(d.get("OBJECT_NAME", "")).upper()
        if not NAME_OK.match(name): return None
        epoch = str(d.get("EPOCH", ""))
        if not re.match(r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?$", epoch): return None
        r = {"OBJECT_NAME": name, "NORAD_CAT_ID": want_id, "EPOCH": epoch}
        for k, (lo, hi) in NUM.items():
            v = float(d[k])
            if not (lo <= v <= hi) or v != v: return None
            r[k] = v
        return r
    except Exception:
        return None

out = []
for i in IDS:
    url = f"https://celestrak.org/NORAD/elements/gp.php?CATNR={i}&FORMAT=json"
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "ORVANTA-Orbit-updater"})
        with urllib.request.urlopen(req, timeout=30) as r:
            data = json.load(r)
        if data:
            rec = clean(data[0], i)
            if rec: out.append(rec)
            else: print("rejected", i)
    except Exception as e:
        print("skip", i, e)
    time.sleep(1.5)
if len(out) >= len(IDS) // 2:
    with open("orbits.json", "w") as f:
        json.dump(out, f, separators=(",", ":"))
    print("wrote", len(out), "orbits")
else:
    raise SystemExit("too few orbits fetched; keeping the old file")
