// Side-effect module: must be imported BEFORE the scene files.
// Replaces the emerald-green accents with cool steel tones (scenes are drawn dark and then inverted onto silver).
import {PALETTE} from '../textpromo/theme';

Object.assign(PALETTE as unknown as Record<string, string>, {
  emerald: '#8E9FB8',
  emeraldBright: '#B4C2D8',
  emeraldDeep: '#5A6A84',
});
