# Test scope and evidence

The suite is **not complete across the whole project**. Passing tests establish
the behaviors exercised, not the absence of all defects or 100% coverage.
Ordinary tests use synthetic providers and make no paid calls.

| Area                 | Exercised cases                                                                                                                                                                  | Remaining limits                                                                                        |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Protocol             | Ordering, duplicates, foreign scopes, revisions, terminal events, resets, JSON limits, reserved keys, profile mismatch, unknown versions, sparse arrays, exact size boundaries   | No exhaustive fuzzing or formal proof                                                                   |
| Client               | Split UTF-8/SSE, cancellation, stalled readers, error sanitization, no automatic retry, bounded queues, transcript/Realtime event filtering and disposal                         | Simulated upstream transports; no live OpenAI verification                                              |
| Server               | Authentication, origins, quotas, owner-scoped history, duplicate admission, disconnect, memory-store limits, invalid translations, profile authorization and schema validation   | No distributed-store or sustained production load test                                                  |
| React/runtime        | Compilation, static rendering, callback identity, stale callbacks, worker validation and cleanup; Chrome chat hydration, controls, streaming state, history and reset            | Single Chrome environment; no exhaustive iframe or GPU validation                                       |
| Advanced components  | Static tag rendering and compilation; Chrome form state across data updates, timer, local data and map rendering                                                                 | Physical drag, media playback, browser resource cleanup and WebGL need more integration tests           |
| Custom profiles      | Different grammar, unknown versions, data rejection, one state owner, shared primitives, source/profile immutability                                                             | Private application integrations are outside this repository                                            |
| Packaging            | Four archives installed outside the workspace, licenses, public exports, synthetic chat, custom profile, Vite build; fresh registry dependency installation in the Next consumer | Archive integration and separate fresh npm installation verified; no deployment test                    |
| Next.js / TypeScript | Next route runs with Request/Response; full Next production build; strict TypeScript consumer checks public exports, JSX and invalid inputs                                      | Synthetic production-server browser exercise passed; exhaustive declaration coverage remains unverified |

## Reproducing checks

For a guided local release check, run `npm run verify:release` with Node.js 22+,
npm, internet access and Chrome installed. It installs core dependencies using
`npm ci`, then runs source/publication checks, unit tests, builds and browser
checks, including the custom profile demo. Browser tooling and a fresh Next.js consumer are installed in a unique
system temporary directory. The consumer installs the four local archives from
this checkout and checks TypeScript, a production Next build and browser interaction
with the running Next server. It never
publishes or calls a paid provider. Set `CHROME_PATH` for a non-default browser.
The command prints progress and the paths to `summary.txt`, `summary.json` and
individual logs. Failed independent checks do not prevent later checks; missing
prerequisites stop their dependent checks. A nonzero exit means the run did not
fully pass. The production-server test explicitly uses synthetic responses.

The current package suite contains 127 tests: protocol 20, client 31,
React 53 and server 23. Counts are a snapshot, not a completeness target.

`npm test` runs all four package suites; React builds first. `npm run test:coverage`
runs those tests with Node V8 coverage and writes per-package reports under the
system temporary directory. Reports include executed test files, bundled code and
modules loaded by Vite; their aggregate percentages are **not** a whole-project
coverage metric. JSX transformed by Vite and browser execution need separate
instrumentation. No unmeasured global percentage or coverage threshold is claimed.

Build all four examples using the commands in CONTRIBUTING.md. Run
`npm run audit:consumer` to test the archived packages independently of workspace
links. `npm run check:publication` checks Git candidate files and version consistency;
its credential patterns are heuristic, not a security audit.

## Browser and environment limitations

`npm run test:browser:chat` and `npm run test:browser:advanced` require Chrome;
set `CHROME_PATH` when it is not at the platform default. They are separate from
unit tests and do not constitute comprehensive cross-browser coverage.

On 2026-10-26 the chat browser attempt failed at CDP `Page.enable` with a timeout,
before its assertions ran. It is not a passing browser result. TypeScript tooling
installation was attempted from cache (missing packages) and registry (EACCES);
that attempt did not establish a successful TypeScript check.

On 2026-10-31, the chat retry again timed out at CDP `Page.enable`, before
assertions; the advanced browser also timed out during browser startup. Next.js
was not available locally, and npm registry access again failed with EACCES.
Those agent attempts did not verify the Next build or browser behavior. Locally available
TypeScript 5.9.3 and React 19 declarations did allow strict declaration checking
and the consumer fixture in `examples/typescript` with skipLibCheck disabled.
This does not verify fresh registry installation or every exported signature.

The `Core checks` workflow runs source/publication checks, package tests, the
library build and four Vite example builds. It does not publish or call live model
providers. [GitHub-hosted execution passed](https://github.com/intlui/intlui-core/actions/runs/41221841861)
for the 0.2.0-beta.1 release verification update. The separately dispatched
`publish.yml` workflow publishes through npm Trusted Publishing.

## Subsequent user-run verification — 2026-10-31

All 12 release-runner stages passed: core dependency installation, source and
publication checks, unit tests, build, browser tooling installation, both browser
tests, archive creation, fresh external Next consumer installation, TypeScript
consumer and Next production build. The saved summary.json was inspected.
These results supersede the earlier failed attempts. The advanced test explicitly
selects and replaces initial textarea text before checking state preservation.
The publication check trusts only the script's checkout for its read-only Git
invocation, without changing global Git settings.
Next production-server interaction, physical dragging, playback, GPU behavior
and broader browser coverage remain outside the passing checks.

## 0.2.0-beta.1 extensibility checks

On 2026-10-31: 119 package tests passed, including explicit 0.2 request/event
matching, frozen 0.1 restrictions, application-owned surface/component round trips,
undeclared component rejection, profile rendering and chat protocol selection.
Public-boundary and publication-candidate checks passed. The library and custom
profile demo built successfully. An independent consumer installed all four npm
archives, exercised protocol 0.2 with an external surface/component and passed
strict TypeScript checks against the new declarations. Third-party dependencies
and TypeScript tooling came from existing local installations; this is not a
registry publication check.

The user manually verified the new profile demo in the browser on 2026-10-31,
including local counter state across data revisions and reset. This is manual
validation, not automated browser coverage. Older-peer interoperability over a
real network has not been exercised. Legacy behavior is covered by unit tests;
no live provider calls were performed for this change.

All four 0.2.0-beta.1 packages were subsequently published using Trusted Publishing
on 2026-10-31. The first verification ran before registry propagation completed;
verification now polls pending versions/tags with bounded retries. The separate
[registry verification](https://github.com/intlui/intlui-core/actions/runs/41221841795)
passed: beta tags and integrity, fresh registry installation, package imports,
compiler and static React rendering. No publication retry was needed.

## Automated release integration ? 2026-10-31

[Release integration checks](https://github.com/intlui/intlui-core/actions/runs/41223935913)
passed all 14 stages on Ubuntu with Node 24 and Chrome: clean installation,
source/publication checks, 120 tests, build, browser tooling, chat, advanced
components, custom profiles, archives, external Next consumer installation,
TypeScript, Next production build and Next production browser interactions.

The custom profile test checks protocol 0.2, the external component/surface,
DOM identity and local state across streamed data revisions, and reset.
The Next test checks hydration, HTTP streaming, interactive controls, history,
cancellation and reset. It exposed two example configuration issues: externalizing
the React renderer broke SSR hooks, and the internal request URL required an
explicit public CHAT_ORIGIN. Both are corrected; origin and authentication
rejection have regression coverage. Published library packages were not changed.

The release-checks.yml workflow runs these checks for relevant changes and can be
dispatched manually. It uploads diagnostic artifacts and does not publish or
call model providers. Local Windows agent attempts hit Chrome startup restrictions
and an npm reinstall failure; they are not counted as passing local runs.

## Protocol 0.2-only candidate and browser harness

The 0.3.0-beta.1 candidate rejects wire 0.1 at capability, request, event and
state boundaries. Client tests reject old requests before network access;
controller tests verify the default with an application-owned surface. UI profile
version 0.1 remains supported independently. TypeScript fixtures reject wire 0.1.

A later user-reported release run failed at the raw chat harness's
Target.createTarget command. Other stages passed; this was still a failed run.
The chat harness now uses the same optional Puppeteer driver as other browser
scenarios. The release runner passes it explicitly and skips dependent browser
checks if installation fails, while the overall verification remains failed.
The full runner also checks formatting and lint.

Local candidate browser attempts reached Chrome startup, but Windows Chrome
terminated after GPU subprocess failures before assertions. These attempts do
not verify the fix on GitHub's Linux runner. Browser stderr is now retained in
the release stage log, and failure.json records the error and page errors.

The revised chat scenario subsequently passed in Windows Chrome 135 with
INTLUI_CHROME_NO_SANDBOX=1 explicitly set for the isolated local test. The option
is off by default and is not set in CI. Chat hydration, streaming, checkbox state,
conversation history and reset passed. It does not establish that the earlier
Linux CI timeout is fixed; rerun the full workflow there.

Candidate validation also passed 121 package tests, all four Vite example builds,
the external archive audit, and strict core TypeScript fixtures. A temporary copy
of an external chat integration consumed all four candidate archives and passed
17 integration tests, build/type/pack checks and its six Chrome scenarios. Third-party
dependencies and npm metadata came from local installations/cache, not a fresh
registry download. No live model calls were made.

## Unreleased runtime lifecycle changes

Six new regressions were reproduced against the previous implementation before
fixing it: disposal emitting late errors, queued renders crossing artifact loads,
retained setters mutating remounted slots, old snapshots/errors replacing newer
views, initial-load exceptions escaping the handshake, and unhandled messageerror.
All six pass after the changes.

Run npm run test:browser:lifecycle with the same optional browser driver used by
other browser scripts. The full release runner includes this stage. Its fixture
uses React StrictMode and three mount/update/error/recovery/unmount cycles. It
checks local state and DOM identity across data updates, new state after remount,
one active timer with the latest callback, pause/resume, and no timer ticks or
render acknowledgements after unmount. Browser target inspection verifies one
live worker when mounted and zero after cleanup. Host instrumentation checks
iframe removal, handshake listener removal and cancelled animation frames. A
blocked handshake exercises disposal during startup deterministically.

The lifecycle scenario passed locally in Chrome 135 on Windows with the explicit
INTLUI_CHROME_NO_SANDBOX=1 test override. No model calls were made. This is bounded
coverage, not a memory-usage proof or a cross-browser guarantee. Media playback,
physical dragging and GPU cleanup remain separate gaps. Linux CI has not run
these new changes yet.

Validation of the lifecycle changes also passed all 127 package tests, source
and publication checks, lint and formatting, library and four Vite example builds,
the external archive consumer, and the built-package chat browser scenario. The
consumer used locally preseeded third-party dependencies. No release or deployment
was performed; a full Linux release integration run remains outstanding.
