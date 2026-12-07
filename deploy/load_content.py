#!/usr/bin/env python3
"""Load the real project and contact content from deploy/content/ into the live site.

Run on the server from the repo folder:  python3 deploy/load_content.py
It reads DOMAIN and ADMIN_TOKEN from .env and uses the admin API, so the site
updates right away. Safe to run again: it updates the existing projects in place.
"""
import json
import pathlib
import sys
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
CONTENT = ROOT / "deploy" / "content"

env = {}
for line in (ROOT / ".env").read_text(encoding="utf-8").splitlines():
    if "=" in line and not line.lstrip().startswith("#"):
        key, value = line.split("=", 1)
        env[key.strip()] = value.strip().strip('"').strip("'")

API = f"https://api.{env['DOMAIN']}/api/admin"
TOKEN = env["ADMIN_TOKEN"]


def call(method, path, body=None):
    data = json.dumps(body).encode("utf-8") if body is not None else None
    req = urllib.request.Request(API + path, data=data, method=method)
    req.add_header("Authorization", f"Bearer {TOKEN}")
    req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(req, timeout=30) as res:
            return json.loads(res.read().decode("utf-8"))
    except urllib.error.HTTPError as err:
        sys.exit(f"{method} {path} failed: {err.code} {err.read().decode('utf-8', 'replace')}")


def upload(name):
    """Upload deploy/content/images/<name> and return its public URL."""
    path = CONTENT / "images" / name
    kind = "image/png" if path.suffix == ".png" else "image/jpeg"
    req = urllib.request.Request(API + "/uploads", data=path.read_bytes(), method="POST")
    req.add_header("Authorization", f"Bearer {TOKEN}")
    req.add_header("Content-Type", kind)
    try:
        with urllib.request.urlopen(req, timeout=60) as res:
            return json.loads(res.read().decode("utf-8"))["url"]
    except urllib.error.HTTPError as err:
        sys.exit(f"Upload {name} failed: {err.code} {err.read().decode('utf-8', 'replace')}")


# Which existing project each file replaces (old slug or new slug), and its pictures.
PROJECTS = {
    "my-captain.json": {
        "slugs": {"my-coach", "my-captain"},
        "cover": "my-captain-cover.jpg",
        "screens": ["my-captain-screen-1.jpg", "my-captain-screen-2.jpg", "my-captain-screen-3.jpg"],
    },
    "default-erp.json": {"slugs": {"erp", "default-erp"}, "cover": "default-erp-cover.jpg", "screens": []},
}

existing = call("GET", "/projects")
items = existing.get("items", existing if isinstance(existing, list) else [])

for filename, spec in PROJECTS.items():
    body = json.loads((CONTENT / filename).read_text(encoding="utf-8"))
    body["cover"] = upload(spec["cover"])
    body["caseStudy"]["screens"] = [upload(name) for name in spec["screens"]]
    match = next((p for p in items if p.get("slug") in spec["slugs"]), None)
    if match:
        call("PUT", f"/projects/{match['id']}", body)
        print(f"Updated  {body['slug']}")
    else:
        call("POST", "/projects", body)
        print(f"Added    {body['slug']}")

call("PUT", "/settings/contact", json.loads((CONTENT / "contact.json").read_text(encoding="utf-8")))
print("Updated  contact info")
print(f"Done. Open https://{env['DOMAIN']}/en/work")
