import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {B} from '../textpromo/timing';
import {
  SPOTLIGHT_UNIVERSITIES,
  UNIVERSITIES,
  UNIVERSITY_COUNT,
  WAVE_ONE_UNIVERSITIES,
  WAVE_TWO_UNIVERSITIES,
  chunkInto,
  filterUniversities,
} from './data';
import {
  UNI_DURATION_FRAMES,
  UNI_FPS,
  UNI_SCENES,
  UNI_TOTAL_BEATS,
  formatUniTimecode,
} from './timeline';
import {UNI_CUES} from './cues';

test('manifest contains exactly 46 unique Ethiopian university logos that all exist in public/', () => {
  assert.equal(UNIVERSITY_COUNT, 46);
  assert.equal(UNIVERSITIES.length, 46);

  const publicDir = path.join(process.cwd(), 'public');
  const seenFiles = new Set<string>();
  const seenIds = new Set<number>();

  for (const uni of UNIVERSITIES) {
    assert.ok(!seenFiles.has(uni.file), `Duplicate file ${uni.file}`);
    assert.ok(!seenIds.has(uni.id), `Duplicate id ${uni.id}`);
    seenFiles.add(uni.file);
    seenIds.add(uni.id);
    assert.ok(fs.existsSync(path.join(publicDir, uni.file)), `Missing image file public/${uni.file}`);
  }
});

test('two named roster waves partition all 46 universities with zero omissions or duplicates', () => {
  assert.equal(WAVE_ONE_UNIVERSITIES.length, 23);
  assert.equal(WAVE_TWO_UNIVERSITIES.length, 23);
  const combined = [...WAVE_ONE_UNIVERSITIES, ...WAVE_TWO_UNIVERSITIES];
  const combinedSet = new Set(combined.map((u) => u.file));
  assert.equal(combinedSet.size, 46);
  assert.equal(SPOTLIGHT_UNIVERSITIES.length, 16);
});

test('chunkInto divides 46 universities evenly across 4 wall columns', () => {
  const cols = chunkInto(UNIVERSITIES, 4);
  assert.equal(cols.length, 4);
  assert.equal(cols.reduce((acc, c) => acc + c.length, 0), 46);
});

test('filterUniversities filters by name, abbreviation, and region', () => {
  assert.equal(filterUniversities('', 'All').length, 46);
  assert.ok(filterUniversities('AAU', 'All').some((u) => u.file === 'addis-ababa-university.jpg'));
  assert.ok(filterUniversities('', 'East').length >= 4);
  assert.equal(filterUniversities('zzzz-not-a-university', 'All').length, 0);
});

test('90-second duration aligns exactly to 192 beats at 128 BPM / 30fps', () => {
  assert.equal(UNI_FPS, 30);
  assert.equal(UNI_TOTAL_BEATS, 192);
  assert.equal(UNI_DURATION_FRAMES, 2700);
  assert.equal(B(192), 2700);
  assert.equal(formatUniTimecode(0), '00:00.00');
  assert.equal(formatUniTimecode(2700), '01:30.00');
});

test('all 11 university promo scenes tile [0, 2700] continuously with zero gaps or overlaps', () => {
  assert.equal(UNI_SCENES.length, 11);
  assert.equal(UNI_SCENES[0].from, 0);
  assert.equal(UNI_SCENES[UNI_SCENES.length - 1].to, UNI_DURATION_FRAMES);
  for (let i = 0; i < UNI_SCENES.length; i++) {
    const s = UNI_SCENES[i];
    assert.ok(s.to > s.from, `Scene ${s.id} must have positive length`);
    assert.ok(s.previewFrame >= s.from && s.previewFrame < s.to, `Preview frame in bounds for ${s.id}`);
    if (i > 0) {
      assert.equal(s.from, UNI_SCENES[i - 1].to, `Gap or overlap before scene ${s.id}`);
    }
  }
});

test('all SFX cues are calm non-disturbing iOS sounds (no trumpets) and Avicii track exists', () => {
  assert.ok(UNI_CUES.length >= 60, 'Expected lively tactile cue sync across 90s');
  const sfxDir = path.join(process.cwd(), 'public', 'sfx');

  for (const [name, frame, volume] of UNI_CUES) {
    assert.ok(name.startsWith('ios-'), `Expected soft ios-* cue, got ${name}`);
    assert.ok(frame >= 0 && frame < UNI_DURATION_FRAMES, `Cue ${name} frame ${frame} out of range`);
    assert.ok(volume > 0 && volume <= 0.26, `Cue ${name} volume ${volume} must stay gentle (<= 0.26)`);
    assert.ok(fs.existsSync(path.join(sfxDir, `${name}.wav`)), `Missing WAV: ${name}.wav`);
  }

  assert.ok(fs.existsSync(path.join(process.cwd(), 'public', 'avicci.mp3')), 'Missing public/avicci.mp3');
});
