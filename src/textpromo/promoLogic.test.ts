import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {B} from './timing';
import {DURATION_FRAMES, FPS, PALETTE, SCENES, formatTimecode} from './theme';
import {CUES} from './cues';
import {fitTextSize, isEthiopicChar} from './widths';

test('60-second duration aligns cleanly to 128 BPM at 30fps', () => {
  assert.equal(FPS, 30);
  assert.equal(DURATION_FRAMES, 1800);
  assert.equal(B(128), 1800);
  assert.equal(formatTimecode(1800), '01:00.00');
  assert.equal(formatTimecode(0), '00:00.00');
});

test('all 9 scenes tile [0, 1800] continuously with zero gaps or overlaps', () => {
  assert.equal(SCENES.length, 9);
  assert.equal(SCENES[0].from, 0);
  assert.equal(SCENES[SCENES.length - 1].to, DURATION_FRAMES);
  for (let i = 0; i < SCENES.length; i++) {
    const s = SCENES[i];
    assert.ok(s.to > s.from, `Scene ${s.id} must have positive duration`);
    assert.ok(s.previewFrame >= s.from && s.previewFrame < s.to, `Preview frame in range for ${s.id}`);
    if (i > 0) {
      assert.equal(s.from, SCENES[i - 1].to, `Scene ${s.id} must start where previous ended`);
    }
  }
});

test('all SFX cues are calm iOS tactile sounds at gentle non-intrusive volumes', () => {
  assert.ok(CUES.length >= 35, 'Expected rich tactile cue density across 60 seconds');
  const sfxDir = path.join(process.cwd(), 'public', 'sfx');

  for (const [name, frame, volume] of CUES) {
    assert.ok(name.startsWith('ios-'), `Expected calm ios-* cue, got ${name}`);
    assert.ok(frame >= 0 && frame < DURATION_FRAMES, `Cue ${name} frame ${frame} out of bounds`);
    assert.ok(volume > 0 && volume <= 0.3, `Cue ${name} volume ${volume} must stay gentle (<= 0.30)`);
    assert.ok(
      fs.existsSync(path.join(sfxDir, `${name}.wav`)),
      `Generated WAV file missing for ${name}.wav`
    );
  }
});

test('palette strictly excludes yellow and cyan hex colors', () => {
  const values = Object.values(PALETTE).map((v) => v.toLowerCase());
  const forbidden = ['#ffd54a', '#22e0ff', '#ff4fd8', '#ff4f5e', '#facc15', '#eab308', '#06b6d4', '#22d3ee'];
  for (const bad of forbidden) {
    assert.ok(!values.includes(bad), `Forbidden color ${bad} found in PALETTE`);
  }
});

test('width helper detects Ethiopic Amharic script and sizes text safely', () => {
  assert.equal(isEthiopicChar('በ'.charCodeAt(0)), true);
  assert.equal(isEthiopicChar('A'.charCodeAt(0)), false);
  const amSize = fitTextSize('ለእያንዳንዱ ፈተና በብልሃት ይዘጋጁ።', 900, 80);
  assert.ok(amSize >= 28 && amSize <= 80);
});
