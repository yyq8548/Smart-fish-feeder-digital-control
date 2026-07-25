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
