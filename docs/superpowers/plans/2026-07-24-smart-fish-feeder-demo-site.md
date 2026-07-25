# Smart Fish Feeder Demo Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publish a read-only product-demo page at `https://demo.smartfishfeeder.org`, make the GitHub README preview open it, and provide a prominent route from the demo page to the live dashboard.

**Architecture:** A standalone static Nginx container serves the demo page and local poster image. Traefik routes the required `DEMO_DOMAIN` to that container and terminates HTTPS; the page streams the immutable MP4 from the existing GitHub Release and never connects to the production API.

**Tech Stack:** Semantic HTML, native CSS, Nginx 1.27 Alpine, Docker Compose, Traefik v3, Vitest contract tests, Bash container smoke tests.

## Global Constraints

- Use `demo.smartfishfeeder.org` as the public demo hostname.
- Keep `https://feeder.smartfishfeeder.org/` as the live-dashboard destination.
- Keep the demo page informational only: no authentication, production API calls, credentials, analytics, cookies, forms, or third-party scripts.
- Preserve the dashboard's warm off-white, near-black, fluorescent green, deep aquarium navy, and teal visual language.
- The video must use native controls, muted autoplay, inline playback, metadata preloading, burned-in captions, and a visible fallback link.
- The `demo-site` service may join only the `edge` network and may not receive secrets or production-data volumes.
- Keep the complete MP4 in the existing GitHub Release rather than adding another copy to Git or the image.
- Do not modify unrelated files from the user's original working tree.

---

## File structure

```text
demo-site/
  Dockerfile                 # Minimal immutable Nginx image
  index.html                 # Product-demo document and external destinations
  nginx.conf                 # Static serving, health endpoint, cache behavior
  style.css                  # Responsive brand presentation and accessibility
  assets/
    demo-poster.png          # Local 16:9 video poster copied from repository media
dashboard/
  demo-site.test.js          # Static page, README, and deployment contract tests
scripts/
  test-demo-site.sh          # Container build, health, headers, and HTML smoke test
docs/
  cloud_deployment.md        # DNS, environment, launch, and public verification
.env.production.example      # Required DEMO_DOMAIN example
docker-compose.production.yml # Service, routing, health, isolation, and headers
.github/workflows/ci.yml     # Executes the container smoke test
README.md                    # Product-demo links and caption
```

### Task 1: Static product-demo page

**Files:**
- Create: `dashboard/demo-site.test.js`
- Create: `demo-site/index.html`
- Create: `demo-site/style.css`
- Create: `demo-site/nginx.conf`
- Create: `demo-site/Dockerfile`
- Create: `demo-site/assets/demo-poster.png`

**Interfaces:**
- Consumes: the release asset
  `https://github.com/yyq8548/Smart-fish-feeder-digital-control/releases/download/demo-video-v1/smart-fish-feeder-demo.mp4`
- Produces: an Nginx service listening on port `8080`, with `/` for the page and
  `/health` returning `healthy`

- [ ] **Step 1: Write the failing static-page contract tests**

Create `dashboard/demo-site.test.js` with tests that read files from
`../demo-site` and assert:

```js
const videoUrl =
  "https://github.com/yyq8548/Smart-fish-feeder-digital-control/releases/download/demo-video-v1/smart-fish-feeder-demo.mp4";
const dashboardUrl = "https://feeder.smartfishfeeder.org/";

expect(html).toContain(`<video`);
expect(html).toContain(`src="${videoUrl}"`);
expect(html).toContain(`poster="/assets/demo-poster.png"`);
expect(html).toMatch(/<video[^>]*\bcontrols\b/);
expect(html).toMatch(/<video[^>]*\bautoplay\b/);
expect(html).toMatch(/<video[^>]*\bmuted\b/);
expect(html).toMatch(/<video[^>]*\bplaysinline\b/);
expect(html).toMatch(/<video[^>]*preload="metadata"/);
expect(html).toContain(`href="${dashboardUrl}"`);
expect(html).toContain("Open live dashboard");
expect(html).not.toContain("/api/");
expect(html).not.toMatch(/<script\b/i);
expect(nginx).toContain("listen 8080;");
expect(nginx).toContain("location = /health");
expect(dockerfile).toContain("FROM nginx:1.27-alpine");
expect(dockerfile).toContain("COPY assets/ /usr/share/nginx/html/assets/");
```

- [ ] **Step 2: Run the focused test and verify the expected failure**

Run:

```powershell
Set-Location dashboard
pnpm.cmd install --frozen-lockfile
pnpm.cmd vitest run demo-site.test.js
```

Expected: FAIL because `../demo-site/index.html` does not exist.

- [ ] **Step 3: Add the minimal static container and page**

Create semantic `header`, `main`, and `footer` regions. The `main` contains:

```html
<video
  aria-label="Smart Fish Feeder product demo"
  src="https://github.com/yyq8548/Smart-fish-feeder-digital-control/releases/download/demo-video-v1/smart-fish-feeder-demo.mp4"
  poster="/assets/demo-poster.png"
  controls
  autoplay
  muted
  playsinline
  preload="metadata"
></video>
```

Add a direct MP4 fallback inside the video element and an `Open live dashboard`
anchor pointing to `https://feeder.smartfishfeeder.org/`. Add the approved
three-step signed command summary and footer links.

Implement the approved responsive visual direction in `style.css`. Use:

```css
:root {
  --paper: #f2f1eb;
  --ink: #0b0d0c;
  --acid: #b7ff4a;
  --ocean: #062431;
  --teal: #5be0d0;
  --muted: #747971;
}
```

Include visible `:focus-visible` states, a one-column mobile layout, and
`@media (prefers-reduced-motion: reduce)`.

Configure Nginx to serve `/health`, `index.html`, immutable assets, and a
not-found response without SPA fallback. Use an unprivileged runtime-compatible
configuration listening on `8080`. Copy only the static files into the image.

Copy `docs/images/control-board-demo.png` to
`demo-site/assets/demo-poster.png`.

- [ ] **Step 4: Run the focused test and frontend quality checks**

Run:

```powershell
Set-Location dashboard
pnpm.cmd vitest run demo-site.test.js
pnpm.cmd lint
pnpm.cmd test
```

Expected: the focused test and the complete dashboard suite pass.

- [ ] **Step 5: Commit the static page**

```powershell
git add -- demo-site dashboard/demo-site.test.js
git commit -m "Add product demo site"
```

### Task 2: Production routing and isolation

**Files:**
- Modify: `dashboard/demo-site.test.js`
- Modify: `.env.production.example`
- Modify: `docker-compose.production.yml`
- Modify: `docs/cloud_deployment.md`

**Interfaces:**
- Consumes: required environment variable `DEMO_DOMAIN`
- Produces: Traefik router `feeder-demo`, service `feeder-demo`, middleware
  `feeder-demo-security`, and Compose service `demo-site`

- [ ] **Step 1: Add failing deployment contract tests**

Extend `dashboard/demo-site.test.js` to read the production Compose file and
environment template. Assert exact deployment boundaries:

```js
expect(envExample).toContain("DEMO_DOMAIN=demo.example.com");
expect(compose).toContain("demo-site:");
expect(compose).toContain("build: ./demo-site");
expect(compose).toContain(
  "traefik.http.routers.feeder-demo.rule=Host(`${DEMO_DOMAIN:?Set DEMO_DOMAIN in .env.production}`)",
);
expect(compose).toContain("traefik.http.routers.feeder-demo.entrypoints=websecure");
expect(compose).toContain("traefik.http.routers.feeder-demo.tls.certresolver=letsencrypt");
expect(compose).toContain("traefik.http.services.feeder-demo.loadbalancer.server.port=8080");
expect(compose).toContain("media-src 'self' https://github.com https://release-assets.githubusercontent.com");
```

Parse only the `demo-site` service block and assert that it contains `edge`,
`read_only: true`, `no-new-privileges:true`, a health check, and no `app`,
`mqtt`, `outbound`, `environment`, `volumes`, or `depends_on` entries.

- [ ] **Step 2: Run the focused test and verify the expected failure**

Run:

```powershell
Set-Location dashboard
pnpm.cmd vitest run demo-site.test.js
```

Expected: FAIL because the production Compose profile has no `demo-site`.

- [ ] **Step 3: Implement the production service and HTTPS router**

Add `DEMO_DOMAIN=demo.example.com` beside the existing public hostname values.

Add a `demo-site` service to `docker-compose.production.yml` with:

```yaml
  demo-site:
    build: ./demo-site
    restart: unless-stopped
    expose:
      - "8080"
    networks:
      - edge
    logging: *default-logging
    read_only: true
    tmpfs:
      - /var/cache/nginx
      - /var/run
      - /tmp
    security_opt:
      - no-new-privileges:true
    labels:
      - traefik.enable=true
      - traefik.docker.network=fish-feeder-edge
      - "traefik.http.routers.feeder-demo.rule=Host(`${DEMO_DOMAIN:?Set DEMO_DOMAIN in .env.production}`)"
      - traefik.http.routers.feeder-demo.entrypoints=websecure
      - traefik.http.routers.feeder-demo.tls=true
      - traefik.http.routers.feeder-demo.tls.certresolver=letsencrypt
      - traefik.http.routers.feeder-demo.middlewares=feeder-demo-security
      - traefik.http.routers.feeder-demo.service=feeder-demo
      - traefik.http.services.feeder-demo.loadbalancer.server.port=8080
```

Add security middleware labels for HSTS, no-sniff, frame denial, a restrained
permissions policy, and a CSP that allows only local page assets plus the two
GitHub video hosts.

Document the `demo` A record, `DEMO_DOMAIN`, Compose startup, and these checks:

```bash
curl --fail --show-error https://demo.smartfishfeeder.org/health
curl --fail --show-error https://demo.smartfishfeeder.org/
```

- [ ] **Step 4: Run contract and Compose configuration checks**

Run:

```powershell
Set-Location dashboard
pnpm.cmd vitest run demo-site.test.js
Set-Location ..
docker compose --env-file .env.production.example -f docker-compose.production.yml config --quiet
```

Expected: both commands exit `0`.

- [ ] **Step 5: Commit production routing**

```powershell
git add -- dashboard/demo-site.test.js .env.production.example docker-compose.production.yml docs/cloud_deployment.md
git commit -m "Route product demo through production HTTPS"
```

### Task 3: Demo container smoke test and CI

**Files:**
- Create: `scripts/test-demo-site.sh`
- Modify: `.github/workflows/ci.yml`

**Interfaces:**
- Consumes: Docker and local host port `18081`
- Produces: a repeatable container verification command used locally and in CI

- [ ] **Step 1: Add the not-yet-existing CI smoke-test call**

In the `containers` job, add:

```yaml
      - name: Build and smoke-test product demo
        run: bash scripts/test-demo-site.sh
```

- [ ] **Step 2: Run the command and verify the expected failure**

Run:

```bash
bash scripts/test-demo-site.sh
```

Expected: FAIL because the script does not exist.

- [ ] **Step 3: Implement the isolated container smoke test**

Create a Bash script that:

1. builds `demo-site/Dockerfile` with a unique local image tag;
2. starts it read-only with `--security-opt no-new-privileges` on port `18081`;
3. waits for `http://127.0.0.1:18081/health`;
4. verifies `healthy`, the page title, MP4 URL, and dashboard URL;
5. verifies that a missing path returns HTTP `404`;
6. always removes the container and image in a trap; and
7. prints a single success line after every assertion passes.

- [ ] **Step 4: Run the container smoke test**

Run:

```bash
bash scripts/test-demo-site.sh
```

Expected: PASS with `Demo site container smoke test passed.`

- [ ] **Step 5: Commit the smoke test**

```powershell
git add -- scripts/test-demo-site.sh .github/workflows/ci.yml
git commit -m "Test product demo container in CI"
```

### Task 4: README navigation

**Files:**
- Modify: `dashboard/demo-site.test.js`
- Modify: `README.md`

**Interfaces:**
- Consumes: public URL `https://demo.smartfishfeeder.org/`
- Produces: README Product demo quick link and GIF anchor using that URL

- [ ] **Step 1: Add failing README contract tests**

Add:

```js
const demoUrl = "https://demo.smartfishfeeder.org/";
expect(readme).toContain(`[Product demo](${demoUrl})`);
expect(readme).toContain(`<a href="${demoUrl}">`);
expect(readme).toContain("Select it to open the full product demo.");
expect(readme).toContain(
  "[Live dashboard](https://feeder.smartfishfeeder.org/)",
);
```

- [ ] **Step 2: Run the focused test and verify the expected failure**

Run:

```powershell
Set-Location dashboard
pnpm.cmd vitest run demo-site.test.js
```

Expected: FAIL because the Product demo link is still the MP4 and the GIF still
opens the dashboard.

- [ ] **Step 3: Update only the approved README destinations and caption**

Set the Product demo quick link and GIF anchor to
`https://demo.smartfishfeeder.org/`. Keep the Live dashboard quick link and all
other URLs unchanged. Change the preview caption to:

```text
The preview runs automatically and shows a signed FEED_NOW command moving from pending to claimed to completed. Select it to open the full product demo.
```

- [ ] **Step 4: Run the focused and complete frontend tests**

Run:

```powershell
Set-Location dashboard
pnpm.cmd vitest run demo-site.test.js
pnpm.cmd lint
pnpm.cmd test
```

Expected: all checks pass.

- [ ] **Step 5: Commit README navigation**

```powershell
git add -- dashboard/demo-site.test.js README.md
git commit -m "Link README preview to product demo site"
```

### Task 5: Full local verification and visual QA

**Files:**
- Modify only if verification reveals a demo-site defect

**Interfaces:**
- Consumes: completed Tasks 1 through 4
- Produces: evidence that the branch is ready for review

- [ ] **Step 1: Run the complete automated checks**

Run:

```powershell
Set-Location dashboard
pnpm.cmd lint
pnpm.cmd test
Set-Location ..
python -m pytest
docker compose --env-file .env.production.example -f docker-compose.production.yml config --quiet
bash scripts/test-demo-site.sh
git diff --check origin/main...HEAD
```

Expected: every command exits `0`.

- [ ] **Step 2: Serve the demo container locally**

Run:

```powershell
docker build -t fish-feeder-demo-qa demo-site
docker run --rm --name fish-feeder-demo-qa -p 18081:8080 fish-feeder-demo-qa
```

Open `http://127.0.0.1:18081/`.

- [ ] **Step 3: Inspect desktop and mobile behavior**

Verify:

- 1440 by 900 layout has one dominant video stage and visible dashboard CTA;
- 390 by 844 layout is one column with no horizontal overflow;
- video controls can pause, seek, change volume, and enter fullscreen;
- autoplay begins muted when permitted;
- keyboard focus is visible on all links;
- the dashboard CTA resolves to `https://feeder.smartfishfeeder.org/`;
- the direct MP4 fallback is usable; and
- no console errors or production API requests occur.

- [ ] **Step 4: Stop the QA container and confirm a clean tree**

Run:

```powershell
docker stop fish-feeder-demo-qa
git status --short
```

Expected: only intentional committed changes exist and the worktree is clean.

### Task 6: Publish, merge, and production deployment

**Files:**
- No additional source changes unless CI finds a defect

**Interfaces:**
- Consumes: a Namecheap `A` record for `demo.smartfishfeeder.org` pointing to
  `159.223.188.90`, GitHub access, and SSH access to `root@159.223.188.90`
- Produces: merged source, HTTPS demo page, and verified unchanged production
  control endpoints

- [ ] **Step 1: Verify DNS before deployment**

Run:

```powershell
Resolve-DnsName demo.smartfishfeeder.org -Type A
```

Expected: `159.223.188.90`. If no record exists, add `A / demo /
159.223.188.90 / Automatic` in Namecheap and wait for this command to pass.

- [ ] **Step 2: Push the branch and open a pull request**

Run:

```powershell
git push -u origin agent/demo-site
gh pr create --repo yyq8548/Smart-fish-feeder-digital-control --base main --head agent/demo-site --title "Add public product demo site" --body "## Summary
- publish an isolated product-demo page at demo.smartfishfeeder.org
- route the README preview to the demo and preserve the dashboard link
- test the static container, production routing, and security boundaries

## Verification
- pnpm lint
- pnpm test
- python -m pytest
- docker compose production config
- demo container smoke test"
```

- [ ] **Step 3: Wait for every required PR check**

Run:

```powershell
gh pr checks --repo yyq8548/Smart-fish-feeder-digital-control --watch --interval 10
```

Expected: all reported checks pass. Do not merge a failing or pending PR.

- [ ] **Step 4: Squash-merge the pull request**

Merge only the verified PR head SHA into `main` and delete the remote branch.

- [ ] **Step 5: Update the VPS checkout and environment**

Over SSH:

```bash
cd /opt/smart-fish-feeder
git pull --ff-only origin main
grep -q '^DEMO_DOMAIN=' .env.production \
  && sed -i 's/^DEMO_DOMAIN=.*/DEMO_DOMAIN=demo.smartfishfeeder.org/' .env.production \
  || printf '\nDEMO_DOMAIN=demo.smartfishfeeder.org\n' >> .env.production
chmod 600 .env.production
docker compose --env-file .env.production -f docker-compose.production.yml config --quiet
docker compose --env-file .env.production -f docker-compose.production.yml up -d --build --no-deps demo-site
docker compose --env-file .env.production -f docker-compose.production.yml up -d traefik
```

Do not print `.env.production` or any secret value.

- [ ] **Step 6: Verify public HTTPS and the existing control plane**

Run:

```bash
curl --fail --show-error https://demo.smartfishfeeder.org/health
curl --fail --show-error https://demo.smartfishfeeder.org/ >/dev/null
curl --fail --show-error https://feeder.smartfishfeeder.org/health
curl --fail --show-error https://feeder.smartfishfeeder.org/api/health
openssl s_client -connect mqtt.smartfishfeeder.org:8883 \
  -servername mqtt.smartfishfeeder.org </dev/null
```

Confirm the demo page's video request succeeds and its CTA opens the live
dashboard. Check Compose status and logs for `demo-site` and Traefik without
displaying environment variables.

- [ ] **Step 7: Verify the merged README**

Open the repository README on `main`, select the autoplaying GIF, and confirm it
opens `https://demo.smartfishfeeder.org/`. Confirm the separate Live dashboard
quick link still opens `https://feeder.smartfishfeeder.org/`.
