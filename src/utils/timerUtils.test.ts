import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addSecondsToTimer,
  computeRemainingSeconds,
  createTimer,
  formatCountdown,
  pauseTimer,
  resetTimer,
  startOrResumeTimer,
  syncTimersAtTimestamp,
} from './timerUtils';

test('formatCountdown formats minutes and hours cleanly', () => {
  assert.equal(formatCountdown(0), '00:00');
  assert.equal(formatCountdown(65), '01:05');
  assert.equal(formatCountdown(3661), '1:01:01');
});

test('timer lifecycle handles running, pausing, resuming, adding time, and completion', () => {
  const t0 = 1_700_000_000_000;
  const timer = createTimer('t1', 'Steam Idlis', 10, t0, { autoStart: true });
  assert.equal(timer.status, 'running');
  assert.equal(computeRemainingSeconds(timer, t0 + 30_000), 570);

  const paused = pauseTimer(timer, t0 + 30_000);
  assert.equal(paused.status, 'paused');
  assert.equal(paused.remainingSeconds, 570);

  // Elapsed wall time while paused does not reduce remaining seconds
  assert.equal(computeRemainingSeconds(paused, t0 + 300_000), 570);

  const resumed = startOrResumeTimer(paused, t0 + 300_000);
  assert.equal(resumed.status, 'running');
  assert.equal(computeRemainingSeconds(resumed, t0 + 360_000), 510);

  const extended = addSecondsToTimer(resumed, 60, t0 + 360_000);
  assert.equal(computeRemainingSeconds(extended, t0 + 360_000), 570);

  const { timers: synced, newlyCompletedIds } = syncTimersAtTimestamp([extended], t0 + 360_000 + 600_000);
  assert.deepEqual(newlyCompletedIds, ['t1']);
  assert.equal(synced[0].status, 'completed');
  assert.equal(synced[0].remainingSeconds, 0);

  const reset = resetTimer(synced[0]);
  assert.equal(reset.status, 'idle');
  assert.equal(reset.remainingSeconds, 600);
});
