// One source of truth for sound: [sound, frame, volume]. Impacts also drive the camera shake.
import {B} from './timing';
import type {SfxName} from '../Sfx';

export type Cue = [SfxName, number, number];
const c: Cue[] = [];
const add = (name: SfxName, beat: number, vol = 0.7, offset = 0) => c.push([name, Math.max(0, B(beat) + offset), vol]);
const run = (name: SfxName, beats: number[], vol: number, offset = 0) => beats.forEach((b) => add(name, b, vol, offset));

// 1 hook
run('hit', [0, 1], 0.9, 5); add('impact-cinematic', 2, 0.9, 5); add('glitch', 4, 0.6); run('heartbeat', [5, 6], 0.7); add('reverse', 8, 0.6, -22);
// 2 decode
add('whoosh', 8, 0.7, -6); add('scan', 8, 0.5); run('key', [8.5, 9, 9.5, 10, 10.5, 11], 0.5); add('keyboard', 11.5, 0.5); add('success', 13, 0.6); add('pop', 14, 0.5);
// 3 problems
run('glitch', [16, 18.5, 21], 0.8); run('error', [17.5, 20, 22.5], 0.55); add('swipe', 16, 0.6, -5);
// 4 better way
add('whoosh-fast', 24, 0.8, -6); run('tap', [24.3, 24.8, 25.3, 25.8], 0.5); run('bubble', [26, 27, 28], 0.6); add('riser', 32, 0.8, -60); add('drum-roll', 30, 0.5);
// 5 tower (drop)
add('boom', 32, 1); [0, 1, 2, 3, 4, 5, 6].forEach((i) => { add('drum-kick', 33 + i, 0.8); add('pop', 33 + i, 0.55); }); add('whoosh', 40, 0.6); add('stinger', 41, 0.6); add('sparkle', 42, 0.5);
// 6 marquee
add('whoosh-down', 44, 0.9, -6); add('hit', 45, 0.9, 5); add('hit', 47, 0.9, 5); run('drum-clap', [49, 51, 53], 0.5); run('swipe', [50, 52, 54], 0.5);
// 7 study smarter
add('whoosh', 56, 0.8, -6); add('paper', 57, 0.8); run('click', [57, 61, 65, 69], 0.7); run('paper', [61], 0.7); run('tick', [57.5, 58, 58.5, 59, 61.5, 62, 62.5, 63, 65.5, 66, 66.5, 67, 69.5, 70], 0.5); run('ding', [60, 64, 68], 0.6); add('power-up', 69, 0.6);
// 8 life savers
add('whoosh-fast', 72, 0.8, -6); add('hit', 73, 0.9, 5); run('mouse-click', [75, 76], 0.6); run('camera-shutter', [77, 78, 79, 80, 81], 0.7); add('notification', 82, 0.6); add('success', 83, 0.6);
// 9 rewards
add('whoosh-short', 84, 0.8, -5); run('pop', [85, 86, 87, 88, 89], 0.6); add('applause', 89, 0.6); add('magic', 89, 0.5); add('whoosh', 92, 0.6); run('click', [93, 94], 0.7); add('riser', 96, 0.8, -60);
// 10 price
add('impact-cinematic', 96, 1); run('clock-tick', [96.5, 97, 97.5, 98, 98.5], 0.6); add('cash-register', 99, 0.9); add('coin', 100, 0.7); add('pop', 101, 0.6); run('toggle', [103, 104, 105], 0.6);
// 11 call to action
add('whoosh', 108, 0.8, -6); add('hit', 109, 1, 5); run('swoosh-air', [111], 0.6); add('hit', 112, 0.9, 5); add('hit', 113, 0.9, 5); add('pop', 115, 0.6); add('mouse-click', 119, 0.9); add('success', 119, 0.6, 3); run('tap', [117, 118], 0.5); add('chime', 121, 0.9); add('sparkle', 121, 0.5);

export const CUES = c;
export const HITS: [number, number][] = c
  .filter(([n]) => n === 'hit' || n === 'boom' || n === 'impact-cinematic' || n === 'drum-kick')
  .map(([n, f]) => [f, n === 'drum-kick' ? 8 : n === 'hit' ? 18 : 30]);
