import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  RLC_DEFAULTS,
  criticalResistance,
  cutoffFrequencyHz,
  dampingRatio,
  frequencyResponseAtHz,
  naturalAngularFrequency,
  naturalFrequencyHz,
  polesForResistance,
  qualityFactor,
  stepResponseAt,
  transferCoefficients,
} from './math';
import {
  compileSlideTimeline,
  findShapeBBox,
  getBoardStateAtFrame,
  getBuildStateAtFrame,
  getPlotStateAtFrame,
} from './timeline';
import type { LessonSlideScript, SlideMeta, SlideTimingManifest } from './types';

const approx = (actual: number, expected: number, tol: number, label: string) => {
  assert.ok(
    Math.abs(actual - expected) <= tol,
    `${label}: expected ${expected} ± ${tol}, got ${actual}`,
  );
};

test('transfer function matches H(s) = 10^7 / (s^2 + 10^4 s + 10^7)', () => {
  const tf = transferCoefficients(RLC_DEFAULTS.R, RLC_DEFAULTS.L, RLC_DEFAULTS.C);
  approx(tf.numerator, 1e7, 1e-6, 'numerator');
  approx(tf.a1, 1e4, 1e-6, 'a1');
  approx(tf.a0, 1e7, 1e-6, 'a0');
});

test('poles, natural frequency, damping ratio, Q, and classification match brief', () => {
  const polesRes = polesForResistance(10);
  assert.equal(polesRes.regime, 'overdamped');
  approx(polesRes.poles[0].re, -1127.02, 0.01, 's1 real');
  approx(polesRes.poles[1].re, -8872.98, 0.01, 's2 real');
  assert.equal(polesRes.poles[0].im, 0);
  assert.equal(polesRes.poles[1].im, 0);

  approx(naturalAngularFrequency(), 3162.28, 0.01, 'wn');
  approx(naturalFrequencyHz(), 503.29, 0.01, 'fn');
  approx(dampingRatio(), 1.5811, 0.0001, 'zeta');
  approx(qualityFactor(), 0.3162, 0.0001, 'Q');
  approx(cutoffFrequencyHz(), 176.59, 0.01, 'fc / BW');
});

test('frequency response at 100 Hz, 503.29 Hz, and 1000 Hz matches brief', () => {
  const f100 = frequencyResponseAtHz(100);
  approx(f100.magnitude, 0.8713, 0.0002, '100 Hz |H|');
  approx(f100.phaseDeg, -33.19, 0.02, '100 Hz phase');
  approx(f100.gainDb, -1.20, 0.02, '100 Hz dB');

  const f503 = frequencyResponseAtHz(503.29);
  approx(f503.magnitude, 0.3162, 0.0002, '503.29 Hz |H|');
  approx(f503.phaseDeg, -90.0, 0.02, '503.29 Hz phase');
  approx(f503.gainDb, -10.0, 0.02, '503.29 Hz dB');

  const f1000 = frequencyResponseAtHz(1000);
  approx(f1000.magnitude, 0.1441, 0.0002, '1000 Hz |H|');
  approx(f1000.phaseDeg, -115.13, 0.02, '1000 Hz phase');
  approx(f1000.gainDb, -16.83, 0.02, '1000 Hz dB');
});

test('poles transition cleanly from overdamped -> critical -> underdamped as R decreases', () => {
  const rCrit = criticalResistance();
  approx(rCrit, 6.3246, 0.001, 'R_crit');

  const crit = polesForResistance(rCrit);
  assert.equal(crit.regime, 'critically-damped');
  approx(crit.poles[0].re, -3162.28, 0.1, 'critical double pole');

  const under = polesForResistance(2);
  assert.equal(under.regime, 'underdamped');
  assert.ok(under.poles[0].im > 0 && under.poles[1].im < 0);

  // Overdamped step response rises monotonically without overshoot
  assert.ok(stepResponseAt(0.005, 10) > 0.99 && stepResponseAt(0.005, 10) <= 1.0);
  // Underdamped step response overshoots above 1.0
  assert.ok(stepResponseAt(0.0012, 2.0) > 1.05);
});

test('slide 07 script compiles cleanly against exported PPTX meta.json', () => {
  const script = JSON.parse(
    fs.readFileSync('lessons/signals2/slide07.json', 'utf8'),
  ) as LessonSlideScript;
  const meta = JSON.parse(
    fs.readFileSync('public/lessons/signals2/slide07/meta.json', 'utf8'),
  ) as SlideMeta;

  // Build synthetic timing manifest to verify timeline invariants
  let t = script.leadInSec ?? 0.4;
  const lines = script.lines.map((l) => {
    const dur = Math.max(2, l.say.split(/\s+/).length / 3.0);
    const entry = {
      id: l.id,
      hash: 'test',
      audioFile: null,
      startSec: t,
      durationSec: dur,
      pauseAfterSec: l.pauseAfter ?? 0.3,
      cached: false,
    };
    t += dur + entry.pauseAfterSec;
    return entry;
  });
  const manifest: SlideTimingManifest = {
    slide: 7,
    model: 'gemini-3.8-flash-tts',
    voice: 'Charon',
    hasAudio: false,
    leadInSec: script.leadInSec ?? 0.4,
    tailOutSec: script.tailOutSec ?? 0.7,
    totalDurationSec: t + 0.7,
    generatedAt: new Date().toISOString(),
    lines,
  };

  const timeline = compileSlideTimeline(script, manifest, 30);
  assert.ok(timeline.totalFrames > 300);

  // Every audio line must start strictly after previous ends (no overlap)
  for (let i = 1; i < timeline.lines.length; i++) {
    assert.ok(
      timeline.lines[i].startFrame >= timeline.lines[i - 1].endFrame,
      `Line ${timeline.lines[i].id} overlaps previous line`,
    );
  }

  // Every shape target referenced by highlight/circle/cursor must exist in meta.json
  for (const act of script.lines.flatMap((l) => l.actions)) {
    if ('target' in act && act.target) {
      assert.ok(
        findShapeBBox(meta, act.target) !== null,
        `Missing PPTX shape target "${act.target}" in slide07/meta.json`,
      );
    }
    if (act.type === 'build') {
      assert.ok(
        act.step >= 0 && act.step < meta.builds.length,
        `Build step ${act.step} out of range 0..${meta.builds.length - 1}`,
      );
    }
    assert.ok(act.at >= 0 && act.at <= 1, `Action "at" (${act.at}) must be in [0, 1]`);
  }

  // Verify board opens during line 7.3, stays visible in 7.4, and closes in 7.5
  const line73 = timeline.lines.find((l) => l.id === '7.3')!;
  const line74 = timeline.lines.find((l) => l.id === '7.4')!;
  const line77 = timeline.lines.find((l) => l.id === '7.7')!;
  const line78 = timeline.lines.find((l) => l.id === '7.8')!;

  assert.equal(getBoardStateAtFrame(timeline, line73.startFrame + 60).open, true);
  assert.equal(getBoardStateAtFrame(timeline, line74.startFrame + 40).open, true);
  assert.ok(getPlotStateAtFrame(timeline, line77.startFrame + 60)?.open === true);
  assert.equal(getBuildStateAtFrame(timeline, line78.endFrame, meta.builds.length - 1).currentBuild, 8);

  let prevBuild = 0;
  for (const act of timeline.actions) {
    if (act.action.type === 'build') {
      assert.ok(
        act.action.step >= prevBuild,
        `Build regressed from ${prevBuild} to ${act.action.step} at frame ${act.frame}`,
      );
      prevBuild = act.action.step;
    }
  }
});

test('all 15 slideNN.json files exist, share one voice/model, have unique openings, and compile cleanly', () => {
  const openings = new Set<string>();
  for (let n = 1; n <= 15; n++) {
    const pad = String(n).padStart(2, '0');
    const scriptPath = `lessons/signals2/slide${pad}.json`;
    const metaPath = `public/lessons/signals2/slide${pad}/meta.json`;
    const timingPath = `public/lessons/signals2/slide${pad}/timing.json`;

    assert.ok(fs.existsSync(scriptPath), `Missing ${scriptPath}`);
    assert.ok(fs.existsSync(metaPath), `Missing ${metaPath}`);
    assert.ok(fs.existsSync(timingPath), `Missing ${timingPath}`);

    const script = JSON.parse(fs.readFileSync(scriptPath, 'utf8')) as LessonSlideScript;
    const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8')) as SlideMeta;
    const manifest = JSON.parse(fs.readFileSync(timingPath, 'utf8')) as SlideTimingManifest;

    assert.equal(script.slide, n, `${scriptPath} slide number mismatch`);
    assert.equal(script.model, 'gemini-3.8-flash-tts', `${scriptPath} model mismatch`);
    assert.equal(script.voice, 'Charon', `${scriptPath} voice mismatch`);
    assert.ok(script.lines.length >= 2, `${scriptPath} should have >= 2 lines`);

    const opener = script.lines[0].say.trim().split(/\s+/).slice(0, 4).join(' ').toLowerCase();
    assert.ok(!openings.has(opener), `Duplicate slide opener "${opener}" on slide ${n}`);
    openings.add(opener);

    const timeline = compileSlideTimeline(script, manifest, 30);
    assert.ok(timeline.totalFrames > 60, `Slide ${n} totalFrames too small`);

    // Check every line non-overlapping, every action valid, and builds monotonic
    for (let i = 1; i < timeline.lines.length; i++) {
      assert.ok(
        timeline.lines[i].startFrame >= timeline.lines[i - 1].endFrame,
        `Slide ${n} line ${timeline.lines[i].id} overlaps previous line`,
      );
    }

    for (const act of script.lines.flatMap((l) => l.actions)) {
      assert.ok(act.at >= 0 && act.at <= 1, `Slide ${n} action "at" out of range: ${act.at}`);
      if ('target' in act && act.target) {
        assert.ok(
          findShapeBBox(meta, act.target) !== null,
          `Slide ${n} missing PPTX shape target "${act.target}"`,
        );
      }
      if (act.type === 'build') {
        assert.ok(
          act.step >= 0 && act.step < meta.builds.length,
          `Slide ${n} build step ${act.step} out of range 0..${meta.builds.length - 1}`,
        );
      }
    }

    let prevBuild = 0;
    for (const act of timeline.actions) {
      if (act.action.type === 'build') {
        assert.ok(
          act.action.step >= prevBuild,
          `Slide ${n} build regressed from ${prevBuild} to ${act.action.step}`,
        );
        prevBuild = act.action.step;
      }
    }
  }
});
