import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

const repositoryRoot = resolve(process.cwd(), "..");
const demoRoot = resolve(repositoryRoot, "demo-site");
const videoUrl =
  "https://github.com/yyq8548/Smart-fish-feeder-digital-control/releases/download/demo-video-v1/smart-fish-feeder-demo.mp4";
const dashboardUrl = "https://feeder.smartfishfeeder.org/";

describe("product demo site", () => {
  it("plays the complete demo and links to the live dashboard without application access", () => {
    const html = readFileSync(resolve(demoRoot, "index.html"), "utf8");

    expect(html).toContain("<video");
    expect(html).toContain("<h1 id=\"page-title\">The device confirms every feeding.</h1>");
    expect(html).toContain(`src="${videoUrl}"`);
    expect(html).toContain('poster="/assets/demo-poster.png"');
    expect(html).toMatch(/<video[^>]*\bcontrols\b/);
    expect(html).toMatch(/<video[^>]*\bautoplay\b/);
    expect(html).toMatch(/<video[^>]*\bmuted\b/);
    expect(html).toMatch(/<video[^>]*\bplaysinline\b/);
    expect(html).toMatch(/<video[^>]*preload="metadata"/);
    expect(html).toContain(`href="${dashboardUrl}"`);
    expect(html).toContain("Open live dashboard");
    expect(html).toContain(`href="${videoUrl}"`);
    expect(html).not.toContain("/api/");
    expect(html).not.toMatch(/<script\b/i);
  });

  it("packages the static page in a health-checked nginx image", () => {
    const nginx = readFileSync(resolve(demoRoot, "nginx.conf"), "utf8");
    const dockerfile = readFileSync(resolve(demoRoot, "Dockerfile"), "utf8");

    expect(nginx).toContain("listen 8080;");
    expect(nginx).toContain("location = /health");
    expect(dockerfile).toContain("FROM nginx:1.27-alpine");
    expect(dockerfile).toContain("COPY assets/ /usr/share/nginx/html/assets/");
    expect(dockerfile).toContain("HEALTHCHECK");
  });
});

describe("product demo production deployment", () => {
  it("requires a dedicated hostname and HTTPS router", () => {
    const envExample = readFileSync(resolve(repositoryRoot, ".env.production.example"), "utf8");
    const compose = readFileSync(resolve(repositoryRoot, "docker-compose.production.yml"), "utf8");

    expect(envExample).toContain("DEMO_DOMAIN=demo.example.com");
    expect(compose).toContain("demo-site:");
    expect(compose).toContain("build: ./demo-site");
    expect(compose).toContain(
      "traefik.http.routers.feeder-demo.rule=Host(`${DEMO_DOMAIN:?Set DEMO_DOMAIN in .env.production}`)",
    );
    expect(compose).toContain("traefik.http.routers.feeder-demo.entrypoints=websecure");
    expect(compose).toContain("traefik.http.routers.feeder-demo.tls.certresolver=letsencrypt");
    expect(compose).toContain("traefik.http.services.feeder-demo.loadbalancer.server.port=8080");
    expect(compose).toContain(
      "media-src 'self' https://github.com https://release-assets.githubusercontent.com",
    );
  });

  it("keeps the public demo isolated from application data and private networks", () => {
    const compose = readFileSync(resolve(repositoryRoot, "docker-compose.production.yml"), "utf8");
    const serviceMatch = compose.match(
      /\n {2}demo-site:\n([\s\S]*?)(?=\n {2}[a-z][a-z-]*:\n|\nvolumes:)/,
    );

    expect(serviceMatch).not.toBeNull();
    const demoService = serviceMatch[0];
    expect(demoService).toMatch(/\n {4}networks:\n {6}- edge\n/);
    expect(demoService).toContain("read_only: true");
    expect(demoService).toContain("no-new-privileges:true");
    expect(demoService).toContain("healthcheck:");
    expect(demoService).not.toMatch(/\n {4}(environment|volumes|depends_on):/);
    expect(demoService).not.toMatch(/\n {6}- (app|mqtt|outbound)\n/);
  });
});

describe("product demo README navigation", () => {
  it("opens the full demo from the preview while preserving the dashboard link", () => {
    const readme = readFileSync(resolve(repositoryRoot, "README.md"), "utf8");
    const demoUrl = "https://demo.smartfishfeeder.org/";

    expect(readme).toContain(`[Product demo](${demoUrl})`);
    expect(readme).toContain(`<a href="${demoUrl}">`);
    expect(readme).toContain("Select it to open the full product demo.");
    expect(readme).toContain("[Live dashboard](https://feeder.smartfishfeeder.org/)");
  });
});
