import type {
  ArrowAction,
  BBox,
  CircleAction,
  CompiledSlideTimeline,
  CursorAction,
  HighlightAction,
  HighlightColor,
  LessonAction,
  LessonSlideScript,
  PlotAction,
  ScheduledAction,
  ScheduledLine,
  SlideMeta,
  SlideTimingManifest,
  WriteAction,
} from './types';

export const LESSON_FPS = 30;
export const LESSON_WIDTH = 1920;
export const LESSON_HEIGHT = 1080;

export const LESSON_COLORS: Record<HighlightColor, string> = {
  cyan: '#22D3EE',
  pink: '#F472B6',
  gold: '#FACC15',
  green: '#34D399',
};

export function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

export function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - (1 - c) ** 3;
}

export function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - (-2 * c + 2) ** 3 / 2;
}

export function findShapeBBox(meta: SlideMeta, shapeId: string): BBox | null {
  // Prefer non-decorative animated/content shapes if a duplicate ID exists
  const matches = meta.shapes.filter((s) => s.id === shapeId);
  if (matches.length === 0) return null;
  const preferred = matches.find((s) => !s.name.startsWith('!!')) ?? matches[0];
  return preferred.bbox;
}

export function resolveCursorPoint(
  action: CursorAction,
  meta: SlideMeta,
): { x: number; y: number } {
  if (action.target) {
    const bbox = findShapeBBox(meta, action.target);
    if (bbox) {
      const ax = action.anchorX ?? 0.5;
      const ay = action.anchorY ?? 0.5;
      return {
        x: bbox.x + bbox.w * ax,
        y: bbox.y + bbox.h * ay,
      };
    }
  }
  return {
    x: action.x ?? 960,
    y: action.y ?? 540,
  };
}

export function resolveCircleRect(action: CircleAction, meta: SlideMeta): BBox {
  if (action.target) {
    const bbox = findShapeBBox(meta, action.target);
    if (bbox) return bbox;
  }
  return {
    x: action.x ?? 860,
    y: action.y ?? 480,
    w: action.w ?? 200,
    h: action.h ?? 80,
  };
}

export function resolveArrowEndpoints(
  action: ArrowAction,
  meta: SlideMeta,
): { from: [number, number]; to: [number, number] } {
  const fromBbox = action.fromTarget ? findShapeBBox(meta, action.fromTarget) : null;
  const toBbox = action.toTarget ? findShapeBBox(meta, action.toTarget) : null;
  const from: [number, number] = action.from ?? (fromBbox
    ? [fromBbox.x + fromBbox.w / 2, fromBbox.y + fromBbox.h / 2]
    : [900, 540]);
  const to: [number, number] = action.to ?? (toBbox
    ? [toBbox.x + toBbox.w / 2, toBbox.y + toBbox.h / 2]
    : [1100, 540]);
  return { from, to };
}

function defaultActionHoldFrames(action: LessonAction, lineDurationFrames: number, fps: number): number {
  if (action.duration !== undefined) {
    return Math.max(8, Math.round(action.duration * lineDurationFrames));
  }
  switch (action.type) {
    case 'highlight':
      return Math.round(Math.max(lineDurationFrames * 0.9, fps * 2.4));
    case 'circle':
      return Math.round(Math.max(lineDurationFrames * 0.95, fps * 2.6));
    case 'arrow':
      return Math.round(Math.max(lineDurationFrames * 0.95, fps * 2.6));
    case 'write':
      return Math.round(fps * (0.9 / (action.speed ?? 1)));
    case 'plot':
      return action.durationSec ? Math.round(action.durationSec * fps) : Math.round(fps * 5.2);
    case 'cursor':
      return Math.round(fps * 0.55);
    case 'boardErase':
      return Math.round(fps * 0.72);
    default:
      return Math.round(fps * 0.45);
  }
}

export function compileSlideTimeline(
  script: LessonSlideScript,
  manifest: SlideTimingManifest,
  fps: number = LESSON_FPS,
): CompiledSlideTimeline {
  const timingById = new Map(manifest.lines.map((l) => [l.id, l]));
  const scheduledLines: ScheduledLine[] = [];
  const scheduledActions: ScheduledAction[] = [];

  for (const line of script.lines) {
    const entry = timingById.get(line.id);
    if (!entry) {
      throw new Error(`Timing manifest for slide ${script.slide} is missing line "${line.id}"`);
    }
    const startFrame = Math.round(entry.startSec * fps);
    const durationFrames = Math.max(1, Math.round(entry.durationSec * fps));
    const endFrame = startFrame + durationFrames;

    scheduledLines.push({
      id: line.id,
      say: line.say,
      style: line.style,
      audioFile: entry.audioFile,
      startFrame,
      durationFrames,
      endFrame,
    });

    for (const action of line.actions) {
      const clampedAt = clamp01(action.at);
      const actionFrame = startFrame + Math.round(clampedAt * durationFrames);
      const hold = defaultActionHoldFrames(action, durationFrames, fps);
      scheduledActions.push({
        action,
        lineId: line.id,
        frame: actionFrame,
        lineStartFrame: startFrame,
        lineDurationFrames: durationFrames,
        endFrame: actionFrame + hold,
      });
    }
  }

  scheduledActions.sort((a, b) => a.frame - b.frame);
  const totalFrames = Math.max(30, Math.ceil(manifest.totalDurationSec * fps));

  return {
    slide: script.slide,
    fps,
    totalFrames,
    totalDurationSec: manifest.totalDurationSec,
    hasAudio: manifest.hasAudio,
    lines: scheduledLines,
    actions: scheduledActions,
  };
}

export interface ActiveBuildState {
  currentBuild: number;
  previousBuild: number;
  transitionProgress: number; // 0..1
}

export function getBuildStateAtFrame(
  timeline: CompiledSlideTimeline,
  frame: number,
  maxBuildIndex: number,
): ActiveBuildState {
  const transitionFrames = Math.round(timeline.fps * 0.28);
  let currentBuild = 0;
  let previousBuild = 0;
  let lastTriggerFrame = -9999;

  for (const item of timeline.actions) {
    if (item.action.type !== 'build') continue;
    if (item.frame > frame) break;
    const clamped = Math.max(0, Math.min(maxBuildIndex, item.action.step));
    if (clamped !== currentBuild) {
      previousBuild = currentBuild;
      currentBuild = clamped;
      lastTriggerFrame = item.frame;
    }
  }

  const transitionProgress =
    lastTriggerFrame < 0 ? 1 : easeOutCubic((frame - lastTriggerFrame) / transitionFrames);
  return { currentBuild, previousBuild, transitionProgress };
}

export interface ActiveCursorState {
  x: number;
  y: number;
  clickProgress: number; // 0 when idle, 0..1 during brief click pulse
  visible: boolean;
}

export function getCursorStateAtFrame(
  timeline: CompiledSlideTimeline,
  meta: SlideMeta,
  frame: number,
): ActiveCursorState {
  const moves = timeline.actions.filter((a) => a.action.type === 'cursor');
  const startPt = { x: 1620, y: 920 };
  if (moves.length === 0) {
    return { x: startPt.x, y: startPt.y, clickProgress: 0, visible: false };
  }

  let prevX = startPt.x;
  let prevY = startPt.y;
  let currX = startPt.x;
  let currY = startPt.y;
  let clickProgress = 0;
  const moveFrames = Math.round(timeline.fps * 0.55);

  for (const item of moves) {
    const act = item.action as CursorAction;
    const target = resolveCursorPoint(act, meta);
    if (frame < item.frame) break;
    const elapsed = frame - item.frame;
    if (elapsed < moveFrames) {
      const t = easeInOutCubic(elapsed / moveFrames);
      // Slight gentle arc like a real hand guiding a mouse pointer
      const arcLift = -Math.sin(t * Math.PI) * Math.min(48, Math.hypot(target.x - prevX, target.y - prevY) * 0.08);
      currX = prevX + (target.x - prevX) * t;
      currY = prevY + (target.y - prevY) * t + arcLift;
      return { x: currX, y: currY, clickProgress: 0, visible: true };
    }
    prevX = target.x;
    prevY = target.y;
    currX = target.x;
    currY = target.y;
    if (act.click && elapsed >= moveFrames && elapsed < moveFrames + 12) {
      clickProgress = (elapsed - moveFrames) / 12;
    }
  }

  // Subtle natural breathing drift when idle
  const driftX = Math.sin(frame / 47) * 2.5;
  const driftY = Math.cos(frame / 53) * 2.0;
  return { x: currX + driftX, y: currY + driftY, clickProgress, visible: true };
}

export interface ActiveBoardState {
  open: boolean;
  backdropOpacity: number; // 0..1
  cardOpacity: number; // 0..1
  title: string;
  entries: Array<{
    action: WriteAction;
    revealProgress: number; // 0..1
    isActive: boolean;
  }>;
  eraseProgress: number; // 0 when not erasing, 0..1 during wipe
}

export function getBoardStateAtFrame(
  timeline: CompiledSlideTimeline,
  frame: number,
): ActiveBoardState {
  const openDuration = Math.round(timeline.fps * 0.35);
  const closeDuration = Math.round(timeline.fps * 0.32);
  const eraseDuration = Math.round(timeline.fps * 0.72);

  let isOpen = false;
  let openFrame = -9999;
  let closeFrame = -9999;
  let eraseFrame = -9999;
  let title = 'Quick Side Work';
  let writesSinceOpen: Array<{ action: WriteAction; frame: number; endFrame: number }> = [];

  for (const item of timeline.actions) {
    if (item.frame > frame) break;
    if (item.action.type === 'boardOpen') {
      isOpen = true;
      openFrame = item.frame;
      eraseFrame = -9999;
      title = item.action.title ?? 'Quick Side Work';
      writesSinceOpen = [];
    } else if (item.action.type === 'write') {
      if (!isOpen) {
        isOpen = true;
        openFrame = item.frame;
      }
      writesSinceOpen.push({ action: item.action, frame: item.frame, endFrame: item.endFrame });
    } else if (item.action.type === 'boardErase') {
      eraseFrame = item.frame;
    } else if (item.action.type === 'boardClose') {
      isOpen = false;
      closeFrame = item.frame;
    }
  }

  let visibility = 0;
  if (isOpen) {
    visibility = easeOutCubic((frame - openFrame) / openDuration);
  } else if (closeFrame > 0 && frame - closeFrame < closeDuration) {
    visibility = 1 - easeInOutCubic((frame - closeFrame) / closeDuration);
  }

  let eraseProgress = 0;
  if (eraseFrame > 0) {
    if (frame >= eraseFrame && frame <= eraseFrame + eraseDuration) {
      eraseProgress = easeInOutCubic((frame - eraseFrame) / eraseDuration);
    } else if (frame > eraseFrame + eraseDuration && isOpen) {
      eraseProgress = 1;
    }
  }

  const entries = writesSinceOpen.map((w, idx) => {
    const dur = Math.max(10, w.endFrame - w.frame);
    const revealProgress = easeOutCubic((frame - w.frame) / dur);
    const nextStarted = idx + 1 < writesSinceOpen.length && frame >= writesSinceOpen[idx + 1].frame;
    return {
      action: w.action,
      revealProgress,
      isActive: revealProgress > 0 && revealProgress < 1 && !nextStarted,
    };
  });

  return {
    open: visibility > 0.005,
    backdropOpacity: visibility,
    cardOpacity: visibility,
    title,
    entries,
    eraseProgress,
  };
}

export interface ActivePlotState {
  open: boolean;
  kind: PlotAction['kind'];
  opacity: number;
  sweepProgress: number; // 0..1
  fromValue: number;
  toValue: number;
  rect: BBox;
  caption?: string;
}

export function getPlotStateAtFrame(
  timeline: CompiledSlideTimeline,
  frame: number,
): ActivePlotState | null {
  const defaultRect: BBox = { x: 928, y: 235, w: 910, h: 720 };
  let active: {
    kind: PlotAction['kind'];
    openFrame: number;
    closeFrame: number;
    isOpen: boolean;
    sweepStart: number;
    sweepEnd: number;
    fromValue: number;
    toValue: number;
    rect: BBox;
    caption?: string;
  } | null = null;

  for (const item of timeline.actions) {
    if (item.action.type !== 'plot') continue;
    if (item.frame > frame) break;
    const act = item.action;
    const mode = act.mode ?? 'open';
    if (mode === 'close') {
      if (active) {
        active.isOpen = false;
        active.closeFrame = item.frame;
      }
      continue;
    }
    if (mode === 'open' || !active || active.kind !== act.kind) {
      active = {
        kind: act.kind,
        openFrame: item.frame,
        closeFrame: -9999,
        isOpen: true,
        sweepStart: item.frame,
        sweepEnd: item.endFrame,
        fromValue: act.fromValue ?? 10,
        toValue: act.toValue ?? 2,
        rect: act.rect ?? defaultRect,
        caption: act.caption,
      };
    } else if (mode === 'sweep') {
      active.sweepStart = item.frame;
      active.sweepEnd = item.endFrame;
      active.fromValue = act.fromValue ?? active.toValue;
      active.toValue = act.toValue ?? 10;
      if (act.caption !== undefined) active.caption = act.caption;
      if (act.rect) active.rect = act.rect;
    }
  }

  if (!active) return null;
  const fadeFrames = Math.round(timeline.fps * 0.35);
  const opacity = active.isOpen
    ? easeOutCubic((frame - active.openFrame) / fadeFrames)
    : 1 - easeInOutCubic((frame - active.closeFrame) / fadeFrames);

  if (opacity <= 0.005) return null;
  const sweepDur = Math.max(1, active.sweepEnd - active.sweepStart);
  const sweepProgress = easeInOutCubic((frame - active.sweepStart) / sweepDur);

  return {
    open: true,
    kind: active.kind,
    opacity,
    sweepProgress,
    fromValue: active.fromValue,
    toValue: active.toValue,
    rect: active.rect,
    caption: active.caption,
  };
}

export function getLastClearFrame(timeline: CompiledSlideTimeline, frame: number): number {
  let lastClear = -1;
  for (const item of timeline.actions) {
    if (item.frame > frame) break;
    if (item.action.type === 'clear') {
      lastClear = item.frame;
    }
  }
  return lastClear;
}

export function getActiveHighlights(timeline: CompiledSlideTimeline, frame: number) {
  const lastClear = getLastClearFrame(timeline, frame);
  return timeline.actions
    .filter((item): item is ScheduledAction & { action: HighlightAction } => {
      if (item.action.type !== 'highlight') return false;
      if (item.frame > frame) return false;
      if (item.frame <= lastClear && !item.action.keep) return false;
      if (item.action.keep) return true;
      return frame <= item.endFrame + 14;
    })
    .map((item) => {
      const enter = easeOutCubic((frame - item.frame) / 14);
      const exit = item.action.keep
        ? 1
        : frame > item.endFrame
        ? 1 - easeOutCubic((frame - item.endFrame) / 14)
        : 1;
      return { item, enter, opacity: enter * exit };
    });
}

export function getActiveCircles(timeline: CompiledSlideTimeline, frame: number) {
  const lastClear = getLastClearFrame(timeline, frame);
  return timeline.actions
    .filter((item): item is ScheduledAction & { action: CircleAction } => {
      if (item.action.type !== 'circle') return false;
      if (item.frame > frame) return false;
      if (item.frame <= lastClear && !item.action.keep) return false;
      if (item.action.keep) return true;
      return frame <= item.endFrame + 14;
    })
    .map((item) => {
      const draw = easeOutCubic((frame - item.frame) / 20);
      const exit = item.action.keep
        ? 1
        : frame > item.endFrame
        ? 1 - easeOutCubic((frame - item.endFrame) / 14)
        : 1;
      return { item, draw, opacity: exit };
    });
}

export function getActiveArrows(timeline: CompiledSlideTimeline, frame: number) {
  const lastClear = getLastClearFrame(timeline, frame);
  return timeline.actions
    .filter((item): item is ScheduledAction & { action: ArrowAction } => {
      if (item.action.type !== 'arrow') return false;
      if (item.frame > frame) return false;
      if (item.frame <= lastClear && !item.action.keep) return false;
      if (item.action.keep) return true;
      return frame <= item.endFrame + 14;
    })
    .map((item) => {
      const draw = easeOutCubic((frame - item.frame) / 18);
      const exit = item.action.keep
        ? 1
        : frame > item.endFrame
        ? 1 - easeOutCubic((frame - item.endFrame) / 14)
        : 1;
      return { item, draw, opacity: exit };
    });
}
