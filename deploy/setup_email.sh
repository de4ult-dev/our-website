#!/usr/bin/env bash
# Turns on email for new contact-form messages, using Brevo's free SMTP.
# Run on the server from the repo folder:  bash deploy/setup_email.sh
# It asks for the Brevo SMTP login and key (the key is not shown while you type),
# saves them in .env, restarts the API and sends one test message.
set -euo pipefail
cd "$(dirname "$0")/.."

read -rp "Brevo SMTP login (looks like xxxxxx@smtp-brevo.com): " SMTP_USER
read -rsp "Brevo SMTP key (hidden, paste it and press Enter): " SMTP_PASS
echo
read -rp "Send new messages to [info@default-eg.com]: " MAIL_TO
MAIL_TO=${MAIL_TO:-info@default-eg.com}

python3 - "$SMTP_USER" "$SMTP_PASS" "$MAIL_TO" <<'PY'
import pathlib, sys
user, key, to = sys.argv[1:4]
env = pathlib.Path(".env")
lines = env.read_text(encoding="utf-8").splitlines()
domain = next((l.split("=", 1)[1].strip() for l in lines if l.startswith("DOMAIN=")), "default-eg.com")
want = {
    "SMTP_HOST": "smtp-relay.brevo.com",
    "SMTP_PORT": "587",
    "SMTP_USER": user,
    "SMTP_PASS": key,
    "MAIL_FROM": f'"DEFAULT Website <no-reply@{domain}>"',
    "MAIL_TO": to,
}
out, seen = [], set()
for line in lines:
    k = line.split("=", 1)[0].strip()
    if k in want:
        out.append(f"{k}={want[k]}")
        seen.add(k)
    else:
        out.append(line)
out += [f"{k}={v}" for k, v in want.items() if k not in seen]
env.write_text("\n".join(out) + "\n", encoding="utf-8")
print("Saved email settings in .env")
PY

echo "Restarting the API…"
docker compose up -d api >/dev/null
sleep 10

DOMAIN=$(grep '^DOMAIN=' .env | cut -d= -f2)
echo "Sending a test message through the contact form…"
python3 - "$DOMAIN" "$MAIL_TO" <<'PY'
import json, sys, urllib.request
domain, to = sys.argv[1:3]
body = {"name": "Website test", "email": to, "message": "Test message: if you can read this in your inbox, contact-form emails work.", "locale": "en"}
req = urllib.request.Request(f"https://api.{domain}/api/contact", data=json.dumps(body).encode(), method="POST", headers={"Content-Type": "application/json"})
with urllib.request.urlopen(req, timeout=30) as r:
    print(r.status, r.read().decode())
PY
echo "Done. Check $MAIL_TO (and the Spam folder) for \"New website message from Website test\"."
echo "If it did not arrive, run:  docker compose logs --tail=30 api"
