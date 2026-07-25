# Smart Fish Feeder demo site design

## Goal

Create a public product-demo page at `https://demo.smartfishfeeder.org`.
Selecting the autoplaying preview in the GitHub README will open this page
instead of opening the authenticated control board directly. The page will play
the complete Smart Fish Feeder demo and provide a clear link to
`https://feeder.smartfishfeeder.org`.

The demo site is informational only. It must not authenticate users, call the
production API, expose device data, or change dashboard behavior.

## Audience and success criteria

The primary audience is a recruiter, interviewer, reef hobbyist, or prospective
user arriving from GitHub.

The page succeeds when a visitor can:

1. understand that the project controls a physical ESP32 feeder;
2. play the complete demo without downloading a file;
3. open the live dashboard from a prominent call to action; and
4. use the page comfortably on desktop or mobile.

## Approved architecture

Add a standalone static Nginx service named `demo-site` to the production
Docker Compose profile. Traefik will route requests for
`${DEMO_DOMAIN}` to this service over the existing `websecure` entrypoint and
will issue its certificate through the existing Let's Encrypt resolver.

This keeps the public demo isolated from the dashboard container. A failure or
redeployment of the demo page therefore does not alter the dashboard, backend,
MQTT broker, database, or physical-device command path.

The complete MP4 remains the immutable asset from the existing GitHub Release:

`https://github.com/yyq8548/Smart-fish-feeder-digital-control/releases/download/demo-video-v1/smart-fish-feeder-demo.mp4`

The page streams that file rather than storing another 18 MB copy in Git or the
container image. A poster image from the repository appears before playback.

## DNS and configuration

Create an `A` record:

```text
Host: demo
Value: 159.223.188.90
TTL: Automatic
```

Add this production environment value:

```text
DEMO_DOMAIN=demo.smartfishfeeder.org
```

The value must also be documented in `.env.production.example`. Compose
configuration must fail clearly when it is missing rather than silently routing
an unintended hostname.

## Visual direction

Reading this as a focused product-demo landing page for technical reviewers and
reef hobbyists, with the control board's editorial product language.

- `DESIGN_VARIANCE: 6`
- `MOTION_INTENSITY: 3`
- `VISUAL_DENSITY: 3`

Preserve the existing brand treatment:

- warm off-white page background;
- near-black typography;
- fluorescent green calls to action;
- deep aquarium navy for the video stage;
- teal for status details; and
- bold, compact headings consistent with the dashboard.

Avoid generic gradients, decorative glass cards, a mascot, stock imagery,
animated backgrounds, and unrelated feature grids.

## Page structure

### Header

Show the existing fish mark, `Smart Fish Feeder`, and a small `Product demo`
label. Include a restrained text link to GitHub.

### Demo stage

Use a responsive 16:9 video player as the primary element. The video will:

- start automatically when the browser permits it;
- start muted so browser autoplay policies can succeed;
- expose native pause, seek, volume, captions, playback-speed, and fullscreen
  controls;
- use `playsinline` on mobile;
- preload metadata rather than the full file; and
- show a clear play state when autoplay is blocked.

The existing video has burned-in English captions, so its meaning remains
available while muted.

### Primary action

Place an `Open live dashboard` button next to the video on wide screens and
directly below it on small screens. It links to
`https://feeder.smartfishfeeder.org/`.

Supporting copy must explain that the dashboard includes an isolated public
demo account and that physical controls require an authorized device owner.

### Command summary

Below the player, explain the closed loop in three compact steps:

1. the dashboard stores a short-lived signed `FEED_NOW` command;
2. MQTT delivers it to the ESP32, which validates it before actuating; and
3. the dashboard marks the command completed only after the device returns a
   signed result.

This section is explanatory only and contains no interactive simulation.

### Footer

Provide links to the live dashboard, source repository, physical-device video,
and user manual. Do not add analytics, cookies, signup forms, or third-party
marketing scripts.

## README changes

Update both README entry points:

- the `Product demo` quick link; and
- the anchor surrounding the autoplaying GIF.

Both will point to `https://demo.smartfishfeeder.org/`. The separate
`Live dashboard` quick link remains unchanged. The caption below the GIF will
say that selecting it opens the full product demo.

## Security and reliability

- Serve only static files from the demo container.
- Run Nginx without access to Docker secrets, the database, API credentials, or
  private application networks.
- Attach the service only to the existing edge network required by Traefik.
- Reuse production security headers and add a Content Security Policy limited
  to the page itself, the GitHub Release video source, and HTTPS redirects used
  by that asset.
- Use `rel="noreferrer"` on external links where appropriate.
- Add a container health check for the static page.
- Keep `restart: unless-stopped` and the repository's bounded Docker log
  settings.
- If the remote video cannot load, leave the dashboard and GitHub links usable
  and show a direct fallback link to the MP4.

## Testing

Follow test-driven development for page behavior and configuration.

Automated checks will verify:

1. the page contains the complete MP4 URL;
2. the dashboard call to action points to the HTTPS dashboard;
3. the video has controls, muted autoplay, inline playback, and a poster;
4. the page contains no production API calls or credentials;
5. both README demo links point to the demo hostname;
6. the production Compose file has a healthy isolated `demo-site` service;
7. the Traefik rule uses the required `DEMO_DOMAIN`;
8. the demo container builds successfully; and
9. existing frontend and backend checks remain green.

Manual browser verification will cover desktop and mobile layout, keyboard
focus, reduced motion, playback controls, video fallback behavior, and the
dashboard transition.

## Deployment

Deployment order:

1. add the `demo` DNS `A` record and verify it resolves to the VPS;
2. merge the tested implementation;
3. update the VPS checkout;
4. add `DEMO_DOMAIN=demo.smartfishfeeder.org` to `.env.production`;
5. validate Compose interpolation;
6. build and start `demo-site` and Traefik;
7. wait for the HTTPS certificate;
8. verify the page, video request, dashboard link, and health check; and
9. verify the existing dashboard, API, and MQTT TLS endpoints again.

The deployment must not restart the database, backend, MQTT broker, or physical
device bridge unless Compose determines that one of those unchanged services
requires it.

## Acceptance criteria

The feature is complete when:

- `https://demo.smartfishfeeder.org/` returns a valid HTTPS page;
- the complete demo plays in the page with usable controls;
- the page links clearly to `https://feeder.smartfishfeeder.org/`;
- the README GIF and Product demo quick link open the demo page;
- the demo container is isolated from application secrets and production data;
- desktop and mobile layouts pass visual inspection;
- automated tests, Compose validation, and the container build pass;
- the existing dashboard, API, and MQTT endpoints remain healthy after
  deployment; and
- no unrelated files from the user's working tree are changed.
