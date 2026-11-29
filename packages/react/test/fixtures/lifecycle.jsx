import React, { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { DilSource } from '../../src/IntluiAnswer.jsx';
import { Timer } from '../../src/platform-components.jsx';

// Count host resources before mounting, including StrictMode's extra effect cycle.
const intervals = new Set(),
  frames = new Set(),
  listeners = new Set();
const nativeInterval = window.setInterval.bind(window);
const nativeClear = window.clearInterval.bind(window);
window.setInterval = (...args) => {
  const id = nativeInterval(...args);
  intervals.add(id);
  return id;
};
window.clearInterval = (id) => {
  intervals.delete(id);
  nativeClear(id);
};
const nativeFrame = window.requestAnimationFrame.bind(window);
const nativeCancel = window.cancelAnimationFrame.bind(window);
window.requestAnimationFrame = (callback) => {
  const id = nativeFrame((time) => {
    frames.delete(id);
    callback(time);
  });
  frames.add(id);
  return id;
};
window.cancelAnimationFrame = (id) => {
  frames.delete(id);
  nativeCancel(id);
};
const nativeAdd = window.addEventListener.bind(window),
  nativeRemove = window.removeEventListener.bind(window);
window.addEventListener = (type, listener, options) => {
  if (type === 'message') listeners.add(listener);
  nativeAdd(type, listener, options);
};
window.removeEventListener = (type, listener, options) => {
  if (type === 'message') listeners.delete(listener);
  nativeRemove(type, listener, options);
};
// A test-only gate makes disposal before the frame handshake deterministic.
nativeAdd(
  'message',
  (event) => {
    if (window.lifecycle.blockHandshake && event.data?.type === 'intl-frame-ready')
      event.stopImmediatePropagation();
  },
  true,
);
window.lifecycle = {
  blockHandshake: false,
  ticks: 0,
  rendered: 0,
  lastRevision: null,
  resources: () => ({ intervals: intervals.size, frames: frames.size, listeners: listeners.size }),
};
const source =
  '{@body const data=DIL.useAppData()}\n{@body const [checked,setChecked]=DIL.useState(false)}\n{@body const label=(()=>{if(data.fail)throw Error("Expected fixture failure");return data.label})()}\n<checkbox checked={checked} onChange={setChecked}>{label}</checkbox>';
function Fixture() {
  const [mounted, setMounted] = useState(false),
    [revision, setRevision] = useState(0);
  const [running, setRunning] = useState(true),
    [failed, setFailed] = useState(false);
  return (
    <main>
      <button id="mount" onClick={() => setMounted(true)}>
        Mount
      </button>
      <button id="unmount" onClick={() => setMounted(false)}>
        Unmount
      </button>
      <button id="update" onClick={() => setRevision((n) => n + 1)}>
        Update data
      </button>
      <button id="pause" onClick={() => setRunning(false)}>
        Pause timer
      </button>
      <button id="resume" onClick={() => setRunning(true)}>
        Resume timer
      </button>
      <button id="fail" onClick={() => setFailed(true)}>
        Fail render
      </button>
      <button id="recover" onClick={() => setFailed(false)}>
        Recover render
      </button>
      {mounted && (
        <>
          <Timer
            props={{ running, interval: 50 }}
            call={() => {
              window.lifecycle.ticks++;
              window.lifecycle.lastRevision = revision;
            }}
          />
          <DilSource
            source={source}
            appData={{ label: 'Revision ' + revision, fail: failed }}
            onRendered={() => window.lifecycle.rendered++}
          />
        </>
      )}
    </main>
  );
}
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Fixture />
  </StrictMode>,
);
