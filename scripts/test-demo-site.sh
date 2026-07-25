#!/usr/bin/env bash
set -Eeuo pipefail

readonly run_suffix="${GITHUB_RUN_ID:-local}-${GITHUB_RUN_ATTEMPT:-1}"
readonly image_name="fish-feeder-demo-smoke:${run_suffix}"
readonly container_name="fish-feeder-demo-smoke-${run_suffix}"
readonly base_url="http://127.0.0.1:18081"
readonly video_url="https://github.com/yyq8548/Smart-fish-feeder-digital-control/releases/download/demo-video-v1/smart-fish-feeder-demo.mp4"
readonly dashboard_url="https://feeder.smartfishfeeder.org/"

cleanup() {
  local exit_code=$?
  trap - EXIT
  set +e
  if (( exit_code != 0 )); then
    docker logs "$container_name" >&2
  fi
  docker rm --force "$container_name" >/dev/null 2>&1
  docker image rm --force "$image_name" >/dev/null 2>&1
  exit "$exit_code"
}
trap cleanup EXIT

fail() {
  echo "Demo site smoke assertion failed: $*" >&2
  return 1
}

command -v docker >/dev/null 2>&1 || fail "Docker is required"
command -v curl >/dev/null 2>&1 || fail "curl is required"

docker build --tag "$image_name" demo-site
docker run \
  --detach \
  --name "$container_name" \
  --read-only \
  --tmpfs /var/cache/nginx \
  --tmpfs /var/run \
  --tmpfs /tmp \
  --security-opt no-new-privileges \
  --publish 127.0.0.1:18081:8080 \
  "$image_name" >/dev/null

healthy=false
for _ in {1..30}; do
  if [[ "$(curl --silent --output /dev/null --write-out '%{http_code}' "$base_url/health")" == "200" ]]; then
    healthy=true
    break
  fi
  sleep 1
done
[[ "$healthy" == "true" ]] || fail "health endpoint did not become ready"

health_body="$(curl --fail --silent --show-error "$base_url/health")"
[[ "$health_body" == "healthy" ]] || fail "unexpected health response: $health_body"

page="$(curl --fail --silent --show-error "$base_url/")"
[[ "$page" == *"<title>Product Demo | Smart Fish Feeder</title>"* ]] || fail "page title is missing"
[[ "$page" == *"$video_url"* ]] || fail "complete demo video URL is missing"
[[ "$page" == *"$dashboard_url"* ]] || fail "live dashboard URL is missing"

not_found_status="$(curl --silent --output /dev/null --write-out '%{http_code}' "$base_url/missing")"
[[ "$not_found_status" == "404" ]] || fail "missing path returned HTTP $not_found_status instead of 404"

echo "Demo site container smoke test passed."
