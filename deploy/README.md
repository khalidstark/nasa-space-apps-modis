# Deploy

| Part | Where | URL |
|---|---|---|
| Frontend (static export) | Cloudflare Workers, static assets only | https://almatafi.monitorthesituations.com · backup https://almatafi.hamzaosama5645.workers.dev |
| Backend (FastAPI) | Hamza's VPS, rootless Podman, behind a Cloudflare Tunnel | https://almatafi-api.monitorthesituations.com |

## Auto-deploy

`.github/workflows/deploy.yml` runs after the `tests` workflow passes on `main`:

- **Frontend:** `npm run build` with `NEXT_PUBLIC_API_URL`, then `wrangler deploy`. Live in about a minute.
- **Backend:** builds `backend/Dockerfile` on GitHub and pushes `ghcr.io/khalidstark/almatafi-api:main` (plus `:sha-<commit>`). The VPS checks GHCR every 5 minutes and swaps in a new image. If the new one doesn't answer `/api/health`, Podman rolls back to the previous one.

GitHub never connects to the VPS; the VPS pulls. Repo secrets: `CLOUDFLARE_API_TOKEN` (Workers deploys on monitorthesituations.com only) and `CLOUDFLARE_ACCOUNT_ID`. Run it by hand: Actions → deploy → Run workflow.

## The VPS

Separation from everything else on the machine:

- One unprivileged user, `almatafi` (no password, no sudo, its own subuid range). It can't read other users' homes.
- Rootless Podman: no daemon, no host firewall changes, no published ports. The API is reachable only on the private `almatafi` network, by `cloudflared`, which connects out to Cloudflare. (A network, not a pod: auto-update restarts a pod as one unit and wouldn't notice the API failing, so it could never roll back.)
- Caps per service (`*.container`): API 1 GB RAM, 1 CPU, 256 tasks; tunnel 256 MB. Both have `OOMScoreAdjust=500`, so under memory pressure the kernel kills them before anything else.

Files (all under `/home/almatafi`):

| Path | What |
|---|---|
| `.config/containers/systemd/` | the Quadlet units from `deploy/vps/` |
| `.config/systemd/user/podman-auto-update.timer.d/` | the 5-minute check |
| `.config/almatafi/api.env` | backend settings and the FIRMS key (mode 600, never in git) |
| `.config/containers/auth.json` | read-only GHCR login (`read:packages` token) |
| `.cloudflared/` | `config.yml` + the tunnel's credentials JSON |

### Everyday commands (as root on the VPS)

```sh
A="sudo -u almatafi XDG_RUNTIME_DIR=/run/user/1001 DBUS_SESSION_BUS_ADDRESS=unix:path=/run/user/1001/bus"
cd /tmp
$A systemctl --user status almatafi-api almatafi-tunnel     # state
$A journalctl --user -u almatafi-api -n 100                  # logs
$A systemctl --user restart almatafi-api                     # restart
$A systemctl --user start podman-auto-update                 # check GHCR now
$A podman auto-update --dry-run                              # is there a newer image?
$A nano /home/almatafi/.config/almatafi/api.env               # settings, then restart
```

**Roll back by hand** to a known commit: `$A podman pull ghcr.io/khalidstark/almatafi-api:sha-<commit>`, `$A podman tag ghcr.io/khalidstark/almatafi-api:sha-<commit> ghcr.io/khalidstark/almatafi-api:main`, then restart. The next auto-update moves it forward again if `main` has a newer image.

### Install from scratch

1. `apt-get install --no-install-recommends podman uidmap passt crun catatonit aardvark-dns`
2. Copy `deploy/vps/` to the VPS and run `sh install.sh` as root once to create the user (the tunnel start fails until step 3).
3. Tunnel (once): as `almatafi`, run `cloudflared tunnel login` in the `cloudflared` image, then `tunnel create almatafi-api` and `tunnel route dns almatafi-api almatafi-api.monitorthesituations.com`. Put the new tunnel ID in `cloudflared.yml`. Then delete `cert.pem`: it can manage every tunnel and DNS record of the zone, and the running tunnel doesn't need it.
4. GHCR login: `$A podman login ghcr.io --authfile /home/almatafi/.config/containers/auth.json -u <github user>` with a classic token that has only `read:packages`.
5. Fill in `api.env`, then run `sh install.sh` again.

Without the GHCR image (before the first workflow run), build it on the VPS under a memory cap and tag it as `ghcr.io/khalidstark/almatafi-api:main`:

```sh
$A systemd-run --user --unit=almatafi-build --collect -p MemoryMax=1200M -p CPUQuota=150% \
  --working-directory=/home/almatafi/src podman build -f backend/Dockerfile -t ghcr.io/khalidstark/almatafi-api:main .
```

## Frontend by hand

```sh
cd frontend
NEXT_PUBLIC_API_URL=https://almatafi-api.monitorthesituations.com npm run build
npx wrangler@4.156.2 deploy
```

`output: "export"` means `npm start` no longer works; use `npm run dev` locally, or serve `out/`.

## Real data (Nov 13)

Set `ALMATAFI_DATA_URL` and `ALMATAFI_DATA_SHA256` in `api.env` and restart (`docs/runbook.md`). The bundle is downloaded again whenever the container is recreated, including after each auto-update; a data volume to avoid that is a decision for R2/R3.
