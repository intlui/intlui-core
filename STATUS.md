# Core status

## Unreleased runtime lifecycle work

The current development changes harden disposal, artifact replacement, state-slot
ownership and worker response ordering. Six deterministic regressions are covered,
and a new real Chrome StrictMode test checks repeated mounts, state preservation,
error recovery, timer cleanup, worker termination, listeners and animation frames.
The browser test passed locally with the explicit isolated-test sandbox override;
All 127 package tests, source/publication checks, lint/format checks, library and
four Vite example builds, and the external archive audit passed. The built-package
chat browser test also passed. Linux CI and broader browser coverage remain
unverified. See TESTING.md.

The release notes and verification records below describe the preceding protocol
migration, not publication or CI verification of these lifecycle changes.

The core implements standalone React chat, a server module, the UI profile and
shared primitives used by a separate SSR runtime. Custom server and React profile
adapters are supported. This checkout prepares unpublished candidate 0.3.0-beta.1 with wire protocol 0.2 only.
The last published npm beta remains 0.2.0-beta.1; neither is a stable release.
See [test scope and limitations](TESTING.md) and [versioning](VERSIONING.md).

## Current candidate and release gate

The 0.3 candidate removes wire 0.1 and its surface registry, unifies defaults on
0.2, and keeps the independent UI profile at version 0.1. See EXTENSIONS.md.
Old package releases are unchanged. Package, protocol and profile versions must
not be conflated.

A subsequent 0.2 release-integration run reported by the user failed at
browser-chat with a CDP Target.createTarget timeout, before chat assertions.
All other reported stages passed, but that run was not a successful release check.
Earlier passing runs below describe earlier executions only.

The candidate replaces the chat test's raw CDP pipe with Puppeteer and captures
browser launch stderr, page errors and failure diagnostics. This addresses the
fragile harness; the exact Linux timeout cause is not established by the supplied
log. A passing full release run is still required before a release claim.

## Candidate verification (2026-11-28)

- 121 core tests passed, plus formatting, lint, source checks, library build and
  four Vite example builds.
- The independent archive consumer passed with locally preseeded dependencies.
- An external chat integration installed all four candidate archives in a temporary
  copy and passed 17 tests, builds, strict TypeScript, packaging and Chrome widget,
  React, interaction approval, cleanup and mobile checks. Its source checkout was
  not modified. Core TypeScript fixtures also passed against those archives.
- The revised core chat browser scenario passed in Windows Chrome after explicitly
  enabling the test-only INTLUI_CHROME_NO_SANDBOX option. Default sandbox startup
  failed in this constrained environment. This does not prove Linux CI startup.
- The full release workflow, including a fresh Next consumer and Linux browser
  execution, has not been rerun for this candidate. No publication was performed.

## Historical released extensibility

The published package version is 0.2.0-beta.1. Explicit protocol 0.2 accepts
application-owned surfaces; protocol 0.1 remains available for published peers.
Custom profiles supply their own component catalog, compiler, validator and
renderer. See EXTENSIONS.md. All four registry packages were installed and
verified in GitHub Actions run 41221841795 on 2026-10-31.
119 package tests, library/example builds, strict external TypeScript and an
external archive consumer passed. The user confirmed the custom profile demo's
browser interactions on 2026-10-31; see TESTING.md for scope.

## Completed checks

- [All 14 automated release stages passed](https://github.com/intlui/intlui-core/actions/runs/41223935913),
  including 120 tests, custom-profile browser state preservation and Next
  production chat, history, cancellation and reset. See TESTING.md.

- All 12 stages of `npm run verify:release` passed in the user's Windows
  environment on 2026-10-31, including both Chrome browser tests, fresh external
  Next consumer installation from local archives, TypeScript and Next build.

- Protocol, client, renderer/runtime and server suites with simulated providers:
  state preservation, conversation isolation, cancellation and capability checks.
- Compilation and static rendering of advanced components; Vite gallery build.
- Archive installation in an external project, synthetic chat, advanced primitives,
  custom server/client/React profile and Vite build, using local dependencies/cache.
- Shared compiler and primitives consumed by a separate SSR runtime.
- Implicit and explicit profiles in protocol 0.1; rejection of unsupported versions,
  unknown profiles, incompatible history and invalid data.
- Synthetic JSON grammar example with shared controls and local state preserved
  through data revisions; its Vite client build.

## Remaining work

- Expand browser tests beyond the passing chat and advanced scenarios.
  Physical dragging, playback, WebGL and resource cleanup need further checks.
- Expand Next.js coverage beyond the passing synthetic production-server browser
  scenario to application-specific deployment and authentication configurations.
- Integrate private application profiles separately. The core supplies contracts
  and a public example, not those private implementations.
- Expand CI integration coverage as appropriate. CI currently checks sources and
  publication candidates, runs package tests, and builds the library and four
  Vite demos. [GitHub-hosted checks passed](https://github.com/intlui/intlui-core/actions/runs/41221841861)
  for the 0.2.0-beta.1 release verification update. The separate release integration
  workflow also runs browser profiles and the Next production server.

OpenAI transport is tested with simulated responses. A live check is separate
and optional, requiring explicit credentials and budget. Ordinary checks must
not make paid calls or publish anything.

## Local artifacts

Logs, reports, test npm caches and browser profiles are written to the system
temporary directory under `intlui-core-diagnostics`. Commands print the location;
`INTLUI_DIAGNOSTICS_DIR` can override it. These diagnostics can contain local paths
and are not distributed in packages. `dist` holds builds and distributable archives;
`node_modules` contains local dependencies and installation metadata. Both are
ignored by Git. Archive contents are checked for accidental personal paths.
