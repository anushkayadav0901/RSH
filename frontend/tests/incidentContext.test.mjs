import test from 'node:test';
import assert from 'node:assert/strict';
import { validIncidentLocation, incidentOrigin, acceptCrashEvent, elapsedIncidentTime, shouldActivateExisting } from '../src/features/sos/incidentContext.ts';
import { signalSosCancel, wasSosCancelledRecently } from '../src/shell/sosCancelSignal.ts';
import { classifyVoiceCommand } from '../src/data/voiceCommands.ts';

test('incident provenance distinguishes manual, voice, helmet and synthetic routes', () => {
  assert.equal(incidentOrigin(new URLSearchParams(), false), 'manual');
  assert.equal(incidentOrigin(new URLSearchParams('voice=1'), false), 'voice');
  assert.equal(incidentOrigin(new URLSearchParams('crash=1'), false), 'helmet');
  assert.equal(incidentOrigin(new URLSearchParams('crash=1&simulation=1'), false), 'simulation');
  assert.equal(incidentOrigin(new URLSearchParams('crash=1'), true), 'simulation');
});
test('incident locations reject missing, nonfinite and out-of-range values but accept zero', () => {
  for (const value of [null, {}, {lat:NaN,lon:77}, {lat:Infinity,lon:0}, {lat:91,lon:0}, {lat:0,lon:-181}, {lat:'28',lon:77}]) assert.equal(validIncidentLocation(value), false);
  assert.equal(validIncidentLocation({lat:0,lon:0}), true);
  assert.equal(validIncidentLocation({lat:28.6,lon:77.2}), true);
});
test('helmet event freshness rejects duplicates, stale and future events', () => {
  assert.equal(acceptCrashEvent(100000, 110000, null), true);
  assert.equal(acceptCrashEvent(100000, 110000, 100000), false);
  assert.equal(acceptCrashEvent(100000, 160001, null), false);
  assert.equal(acceptCrashEvent(120000, 110000, null), false);
  assert.equal(acceptCrashEvent(NaN, 110000, null), false);
});
test('countdown reuse promotes to active without reopening cancelled incidents', () => {
  assert.equal(shouldActivateExisting('countdown','active'),true);
  for (const state of ['active','cancelled','resolved','expired']) assert.equal(shouldActivateExisting(state,'active'),false);
});
test('elapsed time is stable and rejects invalid detection timestamps', () => {
  assert.equal(elapsedIncidentTime(100000,165000),'1m 05s');
  assert.equal(elapsedIncidentTime(undefined,165000),'Unavailable');
  assert.equal(elapsedIncidentTime(200000,165000),'Unavailable');
});
test('false alarm cancellation signal blocks immediate watcher re-entry', () => {
  signalSosCancel();
  assert.equal(wasSosCancelledRecently(),true);
  assert.equal(wasSosCancelledRecently(0),false);
});
test('emergency negation is respected before and after the command', () => {
  for (const text of ['cancel SOS','SOS cancel','emergency false alarm','mujhe emergency nahi chahiye']) assert.equal(classifyVoiceCommand(text),'chat');
  assert.equal(classifyVoiceCommand('Mujhe emergency help chahiye'),'sos');
});
