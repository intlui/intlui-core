import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PROTOCOL_VERSION,
  UI_PROFILE,
  validateCapabilities,
  validateRequest,
  createTurnState,
  reduceEvent,
} from '../src/index.js';

const caps = {
  surface: 'example.native',
  formats: ['dil'],
  components: ['example.counter'],
  profile: { id: 'example.ui', version: '1' },
};
const scope = { projectId: 'p', conversationId: 'c', turnId: 't' };
const request = {
  version: '0.2',
  requestId: 'r',
  intent: 'Counter',
  input: { mode: 'translate', text: 'Count' },
  capabilities: caps,
};

test('0.2 surfaces are bounded identifiers; rendering is determined by capabilities', () => {
  validateRequest(request);
  for (const surface of ['example.native', 'text', 'future-host']) {
    validateCapabilities({ ...caps, surface }, '0.2');
    validateCapabilities({ surface, formats: [], components: [] }, '0.2');
  }
  for (const surface of ['', 'bad name', '../host', 'x'.repeat(129), null, 4])
    assert.throws(() => validateRequest({ ...request, capabilities: { ...caps, surface } }));
  assert.throws(() => validateCapabilities({ ...caps, formats: [] }), /format/);
  assert.throws(() => validateCapabilities({ ...caps, formats: ['html'] }), /format/);
  assert.throws(
    () => validateCapabilities({ ...caps, components: ['example.counter', 'example.counter'] }),
    /components/,
  );
});

test('all public protocol entry points reject 0.1 and default consistently to 0.2', () => {
  assert.equal(PROTOCOL_VERSION, '0.2');
  validateCapabilities(caps);
  assert.equal(createTurnState(scope, caps).protocolVersion, '0.2');
  assert.throws(() => validateCapabilities(caps, '0.1'), /protocol version/);
  assert.throws(() => validateRequest({ ...request, version: '0.1' }), /protocol version/);
  assert.throws(() => createTurnState(scope, caps, '0.1'), /protocol version/);
  assert.equal(UI_PROFILE.version, '0.1', 'Profile versions are independent of the wire protocol');
});

test('0.2 replication retains the requested version and rejects cross-version events and undeclared components', () => {
  const state = createTurnState(scope, caps, '0.2');
  const event = {
    version: '0.2',
    ...scope,
    sequence: 1,
    turnRevision: 0,
    type: 'ui.create',
    block: {
      id: 'counter',
      format: 'dil',
      source: '{}',
      appData: { count: 1 },
      revision: 1,
      requiredComponents: ['example.counter'],
      profile: caps.profile,
    },
  };
  assert.throws(() => reduceEvent(state, { ...event, version: '0.1' }), /protocol version/);
  assert.throws(
    () =>
      reduceEvent(state, {
        ...event,
        block: { ...event.block, requiredComponents: ['unregistered'] },
      }),
    /Unsupported/,
  );
  assert.throws(
    () => reduceEvent({ ...state, protocolVersion: undefined }, event),
    /version mismatch/,
  );
  const next = reduceEvent(state, event);
  assert.equal(next.protocolVersion, '0.2');
  assert.equal(next.blocks[0].appData.count, 1);
});
