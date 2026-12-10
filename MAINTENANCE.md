# Temporary sign-in pause

The member login and registration routes, and the admin login route, return an HTTP 500 plain, unstyled page headed `500 Internal Server Error`. The response has no authentication scripts, so the paused pages do not initialize reCAPTCHA or send OTPs. Public pages, their static assets and existing authenticated routes continue through the normal application.

The API rejects new dedicated administrator login attempts and `/v1/auth/status` while `MAINTENANCE_MODE=true`. Existing sessions and public API data are not interrupted by this switch.

## Provider limitation

Firebase Phone Authentication sends SMS directly from the browser. The page gate prevents new sign-in flows on the live domains, but it cannot stop a previously downloaded client or a legacy host from calling Firebase directly. Disabling Phone sign-in in Firebase project `ca-matrimony-bncn` is required to guarantee provider-wide SMS suspension. The signed-in Google account did not have access to this project during this change. Do not claim the provider was disabled.

## Release and restoration

Both frontend Wrangler configs use `worker.mjs`, which wraps the generated OpenNext Worker. Static assets must continue to use Cloudflare asset-first routing (`run_worker_first=false`) so the normal website retains its CSS and JavaScript.

For the existing prebuilt Linux artifacts, `node scripts/prepare-maintenance-release.mjs <private-release-config.json> web|admin` creates the equivalent private deployment config and wrapper beside the artifact. It copies only Worker source modules and references existing frontend assets.

To resume sign-in, set `MAINTENANCE_MODE=false` and deploy all three Workers using their current maintenance entry configs (or freshly built frontend configs). Also re-enable Phone sign-in if an operator disabled it separately. Do not deploy an old API or erase secrets/data to resume service.

Checks: 3 frontend gate tests and 37 isolated API integration regressions passed. Live member login/signup responses were verified to contain no script tags, and the public homepage stylesheet returned HTTP 200 with `text/css`.
