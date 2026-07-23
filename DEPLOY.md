# Deploying this site

The site is hosted on **GitHub Pages**. Pushing to the `main` branch triggers a
GitHub Action that runs `npm run build` and publishes the result automatically —
you never build or upload anything by hand.

## Publish an edit

After changing anything in `content/`, `css/`, `js/`, or `assets/`, open Terminal
and run these from the project folder:

```bash
cd ~/Documents/Claude/Projects/Portfolio

git add .
git commit -m "describe what changed"
git push
```

Then watch the **Actions** tab on GitHub — a green check means the change is live
(usually 1–2 minutes). Your address is under **Settings → Pages**.

You can also edit files directly in the browser on github.com (pencil icon on any
file → Commit changes); that triggers the same auto-deploy.

## Everyday git, in plain terms

- `git add .` — gather all your changes (skips `node_modules`, per `.gitignore`).
- `git commit -m "..."` — save them as one labelled snapshot.
- `git push` — send that snapshot to GitHub, which rebuilds and publishes.

## One-time setup (already done, for reference)

- Repo created on github.com; code pushed with `git push -u origin main`.
- **Settings → Pages → Source = GitHub Actions**.
- Auth uses a Personal Access Token (classic, `repo` scope) as the password when
  git prompts. macOS Keychain remembers it after the first push.

## If a push fails with `HTTP 400` / `remote end hung up`

This is a git-over-HTTPS quirk on larger pushes, not a broken repo. Fix (once):

```bash
git config --global http.version HTTP/1.1
git config --global http.postBuffer 524288000
git push
```

Check it landed: `git ls-remote origin` should list a `refs/heads/main` line.

## Custom domain (when ready)

Settings → Pages → **Custom domain** → enter the domain (adds a `CNAME` file),
then point DNS at GitHub at your registrar and tick **Enforce HTTPS**. Ask for the
exact DNS records once you've picked a domain.
