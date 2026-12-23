export interface BBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SlideShapeMeta {
  id: string;
  name: string;
  kind: 'shape' | 'image' | 'group';
  text: string;
  bbox: BBox;
  emu: BBox;
}

export interface SlideBuildMeta {
  index: number;
  delayMs: number;
  image: string;
  newlyRevealedSpids: string[];
  revealedSpids: string[];
  label: string;
}

export interface SlideMeta {
  slide: number;
  width: number;
  height: number;
  emuWidth: number;
  emuHeight: number;
  buildCount: number;
  builds: SlideBuildMeta[];
  shapes: SlideShapeMeta[];
}

export type HighlightColor = 'cyan' | 'pink' | 'gold' | 'green';

export interface BaseAction {
  /** Fraction (0..1) of the owning line's measured audio length. */
  at: number;
  /** Optional hold duration as fraction of line (default depends on action). */
  duration?: number;
}

export interface BuildAction extends BaseAction {
  type: 'build';
  step: number;
}

export interface CursorAction extends BaseAction {
  type: 'cursor';
  /** Target shape id (preferred, placed from PPTX data) OR explicit 1920x1080 point. */
  target?: string;
  x?: number;
  y?: number;
  /** Normalized offset inside the target bbox (0..1), defaults to center (0.5, 0.5). */
  anchorX?: number;
  anchorY?: number;
  click?: boolean;
}

export interface HighlightAction extends BaseAction {
  type: 'highlight';
  target: string;
  color?: HighlightColor;
  padding?: number;
  keep?: boolean;
}

export interface CircleAction extends BaseAction {
  type: 'circle';
  target?: string;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  color?: HighlightColor;
  kind?: 'ellipse' | 'underline' | 'box';
  keep?: boolean;
}

export interface ArrowAction extends BaseAction {
  type: 'arrow';
  from?: [number, number];
  to?: [number, number];
  fromTarget?: string;
  toTarget?: string;
  label?: string;
  color?: HighlightColor;
  curve?: number;
  keep?: boolean;
}

export interface BoardOpenAction extends BaseAction {
  type: 'boardOpen';
  title?: string;
}

export interface WriteAction extends BaseAction {
  type: 'write';
  tex: string;
  caption?: string;
  accent?: HighlightColor;
  /** Stroke reveal speed multiplier (1.0 = natural ~0.85s write). */
  speed?: number;
}

export interface BoardEraseAction extends BaseAction {
  type: 'boardErase';
}

export interface BoardCloseAction extends BaseAction {
  type: 'boardClose';
}

export type PlotKind =
  | 'pole-locus'
  | 'energy-lc'
  | 'phasor'
  | 'bode'
  | 'step-response';

export interface PlotAction extends BaseAction {
  type: 'plot';
  kind: PlotKind;
  mode?: 'open' | 'sweep' | 'close';
  /** Optional explicit parameter sweep endpoints. */
  fromValue?: number;
  toValue?: number;
  /** Optional box override (1920x1080 coordinates). */
  rect?: BBox;
  caption?: string;
  /** Duration in seconds for the plot sweep/open animation if not using fraction. */
  durationSec?: number;
}

export interface ClearAnnotationsAction extends BaseAction {
  type: 'clear';
}

export type LessonAction =
  | BuildAction
  | CursorAction
  | HighlightAction
  | CircleAction
  | ArrowAction
  | BoardOpenAction
  | WriteAction
  | BoardEraseAction
  | BoardCloseAction
  | PlotAction
  | ClearAnnotationsAction;

export interface LessonLine {
  id: string;
  say: string;
  style: string;
  pauseAfter?: number;
  actions: LessonAction[];
}

export interface LessonSlideScript {
  slide: number;
  title: string;
  model?: string;
  voice?: string;
  leadInSec?: number;
  tailOutSec?: number;
  lines: LessonLine[];
}

export interface TimingLineEntry {
  id: string;
  hash: string;
  audioFile: string | null;
  startSec: number;
  durationSec: number;
  pauseAfterSec: number;
  cached: boolean;
}

export interface SlideTimingManifest {
  slide: number;
  model: string;
  voice: string;
  hasAudio: boolean;
  leadInSec: number;
  tailOutSec: number;
  totalDurationSec: number;
  generatedAt: string;
  lines: TimingLineEntry[];
}

export interface ScheduledAction {
  action: LessonAction;
  lineId: string;
  frame: number;
  lineStartFrame: number;
  lineDurationFrames: number;
  endFrame: number;
}

export interface ScheduledLine {
  id: string;
  say: string;
  style: string;
  audioFile: string | null;
  startFrame: number;
  durationFrames: number;
  endFrame: number;
}

export interface CompiledSlideTimeline {
  slide: number;
  fps: number;
  totalFrames: number;
  totalDurationSec: number;
  hasAudio: boolean;
  lines: ScheduledLine[];
  actions: ScheduledAction[];
}
