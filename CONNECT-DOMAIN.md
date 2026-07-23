# Connecting a custom domain (for when you buy one)

Connecting a domain is two steps: **(1)** tell GitHub which domain to use, and
**(2)** point the domain's DNS at GitHub. Allow up to a day for DNS to settle,
though it's often minutes.

A note about this repo: the site is a *project* site (currently at
`jkavenka.github.io/jkavenka/`). Once a custom domain is attached, GitHub serves
it at the **root** of that domain (e.g. `yourdomain.com/`, not
`yourdomain.com/jkavenka/`). All links in the site are relative, so **nothing in
the code needs changing** — no rebuild required.

Replace `yourdomain.com` below with your real domain everywhere.

## 1. Buy the domain

Any reputable registrar (Namecheap, Porkbun, Gandi, Cloudflare Registrar, or a
`.ru` registrar like Reg.ru). Reminder from earlier: if you care about Russian
visitors, **don't** put the domain behind Cloudflare's proxy/CDN — just use the
registrar's plain DNS.

## 2. Tell GitHub the domain

Repo → **Settings** → **Pages** → **Custom domain** → type `yourdomain.com` →
**Save**. GitHub will start a DNS check (it'll show a warning until DNS is set up
in step 3 — that's expected).

## 3. Point DNS at GitHub (at your registrar)

In your registrar's DNS settings, add these records.

**For the apex/root domain (`yourdomain.com`) — four A records:**

```
185.199.108.153
185.199.109.153
185.199.110.153
185.199.111.153
```

**And (recommended) four AAAA records for IPv6:**

```
2606:50c0:8000::153
2606:50c0:8001::153
2606:50c0:8002::153
2606:50c0:8003::153
```

Each record: Type = A (or AAAA), Host/Name = `@` (means the root), Value = one IP
from the list above. So that's 4 A records + 4 AAAA records, all with Host `@`.

**For the `www` version — one CNAME record:**

```
Type: CNAME
Host/Name: www
Value: jkavenka.github.io   (note the trailing dot if your registrar wants one: jkavenka.github.io.)
```

This makes `www.yourdomain.com` work too; GitHub automatically redirects between
the two. If you'd rather use **only** `www.yourdomain.com` and skip the root, you
can add just the CNAME and no A/AAAA records — but doing both is the norm.

## 4. Finish in GitHub

Go back to **Settings → Pages**. When the DNS check passes (green "DNS check
successful" — can take a few minutes to a few hours), tick **Enforce HTTPS**.
That's it — the site is live on your domain over `https://`.

## Troubleshooting

- **"DNS check unsuccessful" for a while** — normal; DNS takes time to propagate.
  Re-check after 15–30 min, up to 24h. Confirm each record's Host is `@` (apex)
  or `www`, with no typos in the IPs.
- **Enforce HTTPS is greyed out** — the TLS certificate is still being issued.
  Wait until the DNS check is green, then it becomes available (up to ~an hour).
- **The custom domain disappears after a later `git push`** — a known quirk of
  Actions-based deploys. Fix: create a plain-text file named `CNAME` (no
  extension) in the repo root containing exactly one line, `yourdomain.com`, then
  commit and push. This deploy workflow uploads the whole folder, so the file
  gets published and GitHub keeps the domain. Set it once and forget it.

## Everyday publishing doesn't change

After the domain is connected, you still publish edits the same way (see
`DEPLOY.md`): `git add .` → `git commit -m "..."` → `git push`.
