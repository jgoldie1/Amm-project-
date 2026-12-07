/* TRYAMM HoloCapture pilot: local preview only, no depth or remote transmission claims. */
(function (root) {
  'use strict';
  function createHoloCapture() {
    let stream = null;
    let generation = 0;
    function stop() {
      generation += 1;
      if (stream) stream.getTracks().forEach(track => track.stop());
      stream = null;
    }
    async function start({ consent = false, audio = false, facingMode = 'user' } = {}) {
      if (consent !== true) throw new Error('Explicit camera consent required');
      if (!['user', 'environment'].includes(facingMode)) throw new Error('Invalid camera direction');
      if (!root.isSecureContext || !root.navigator?.mediaDevices?.getUserMedia) throw new Error('Secure camera-capable browser required');
      stop();
      const request = generation;
      const acquired = await root.navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 24, max: 30 }, facingMode: { ideal: facingMode } },
        audio: audio === true
      });
      if (request !== generation) {
        acquired.getTracks().forEach(track => track.stop());
        throw new Error('Capture cancelled');
      }
      stream = acquired;
      return stream;
    }
    function status() {
      const track = stream?.getVideoTracks().find(t => t.readyState === 'live');
      return { mode: track ? 'local-2d-preview' : 'idle', settings: track?.getSettings() || {}, remoteTransmission: false, depthVerified: false };
    }
    return Object.freeze({ start, stop, status });
  }
  root.createHoloCapture = createHoloCapture;
})(globalThis);
