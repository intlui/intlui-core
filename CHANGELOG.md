# Changelog

## Unreleased

- Ignore runtime work after disposal and invalidate queued renders on artifact reload.
- Bind state setters to their original slot so removed controls cannot mutate a remount.
- Ignore stale worker views, close sessions on initial-load failures, and handle
  message decoding errors with complete timer/listener cleanup.
- Add six regression tests and a real-browser StrictMode lifecycle scenario covering
  preserved state, error recovery, timer ownership, worker termination and unmount.

## 0.3.0-beta.1 - Unreleased

- Support wire protocol 0.2 only. Requests and events using 0.1 are rejected.
- Default all protocol helpers and chat entry points to 0.2; remove legacy surface
  rules and the redundant EXTENSIBLE_PROTOCOL_VERSION export.
- Always include protocolVersion in reducer state. UI profile version stays 0.1.
- Update examples, declarations and migration instructions together.
- Replace the chat browser test's raw CDP pipe with the existing Puppeteer driver;
  capture launch stderr and failures, and require driver installation in the runner.
- Include formatting and lint checks in the full release verification runner.
- This candidate is not published. Historical release entries below are unchanged.

## 0.2.0-beta.1 - 2026-10-31

- Add explicit wire protocol 0.2 with application-owned surface identifiers.
- Keep protocol 0.1 and its frozen surface restrictions for existing peers.
- Extend renderer capability helpers and chat protocol selection; custom profile
  components work through client/server validation and rendering.
- Add an external counter component and dashboard surface example.
- See EXTENSIONS.md for registration and migration. No existing npm version or
  Git tag is overwritten by this release.
- Published all four packages through Trusted Publishing. Fresh registry
  installation, beta tags, integrity, imports, compilation and static rendering
  verified in GitHub Actions run 41221841795.

## 0.1.0-beta.1 — 2026-10-31

- Protocol 0.1 with streaming events, scoped identities, revisions and optional
  explicit language profiles.
- HTTP client, React chat and renderer, shared advanced components and custom
  profile adapters.
- Standalone server with authentication hooks, conversation storage, bounded
  translation and OpenAI transport.
- Vite/Node, Next.js, advanced component and custom profile examples.

This is an initial beta release. Validation evidence and known gaps
are recorded in TESTING.md and STATUS.md; no stable release is claimed.

### Release validation

- 113 package tests; chat and advanced Chrome scenarios.
- Installation of four local archives in an external Next.js consumer,
  strict TypeScript compilation and Next.js production build.
- Public-content checks, license notices and version consistency.

Browser coverage is limited to the tested Chrome scenarios. Physical dragging,
media playback, GPU behavior and a running Next production server need further
integration coverage. Provider tests are synthetic, with no live model calls.
All four packages are published to npm on the `beta` channel.
