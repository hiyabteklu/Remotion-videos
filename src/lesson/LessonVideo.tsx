import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import type { LessonSlideScript, SlideMeta, SlideTimingManifest } from './types';
import {
  compileSlideTimeline,
  findShapeBBox,
  getActiveArrows,
  getActiveCircles,
  getActiveHighlights,
  getBoardStateAtFrame,
  getBuildStateAtFrame,
  getCursorStateAtFrame,
  getPlotStateAtFrame,
  resolveArrowEndpoints,
  resolveCircleRect,
} from './timeline';
import { Cursor } from './Cursor';
import { Highlight } from './Highlight';
import { Circle } from './Circle';
import { Arrow } from './Arrow';
import { Board } from './Board';
import { Plot } from './Plot';

export interface LessonVideoProps {
  script: LessonSlideScript;
  meta: SlideMeta;
  manifest: SlideTimingManifest;
  /**
   * Optional list of build indices that actually have exported PNGs on disk.
   * When omitted (standard GitHub Actions render after scripts/slides.py), all
   * build-00.png ... build-NN.png files are rendered directly.
   * When only the final PNG exists locally (no LibreOffice), reveals progressive
   * shapes by masking still-hidden PPTX bounding boxes in the slide background color.
   */
  availableBuilds?: number[];
}

const SLIDE_BG_HEX = '#0A1128';

export const LessonVideo: React.FC<LessonVideoProps> = ({
  script,
  meta,
  manifest,
  availableBuilds,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const timeline = useMemo(
    () => compileSlideTimeline(script, manifest, fps),
    [script, manifest, fps],
  );

  const maxBuildIndex = Math.max(0, meta.builds.length - 1);
  const buildState = getBuildStateAtFrame(timeline, frame, maxBuildIndex);
  const cursorState = getCursorStateAtFrame(timeline, meta, frame);
  const boardState = getBoardStateAtFrame(timeline, frame);
  const plotState = getPlotStateAtFrame(timeline, frame);
  const highlights = getActiveHighlights(timeline, frame);
  const circles = getActiveCircles(timeline, frame);
  const arrows = getActiveArrows(timeline, frame);

  const currentBuildMeta = meta.builds[buildState.currentBuild] ?? meta.builds[maxBuildIndex];
  const prevBuildMeta = meta.builds[buildState.previousBuild] ?? currentBuildMeta;

  const hasAllRealBuildPngs =
    !availableBuilds || availableBuilds.includes(buildState.currentBuild);

  // When running in a container without LibreOffice (only final slide PNG present),
  // hide not-yet-revealed shape bounding boxes smoothly so progressive builds remain clear.
  const hiddenShapesForFallback = useMemo(() => {
    if (hasAllRealBuildPngs) return [];
    const revealed = new Set(currentBuildMeta.revealedSpids);
    const allAnimated = new Set(meta.builds.flatMap((b) => b.newlyRevealedSpids));
    return meta.shapes.filter((s) => allAnimated.has(s.id) && !revealed.has(s.id));
  }, [hasAllRealBuildPngs, currentBuildMeta, meta]);

  const fallbackImage = useMemo(() => {
    if (hasAllRealBuildPngs) return currentBuildMeta.image;
    const lastAvail = availableBuilds && availableBuilds.length > 0
      ? Math.max(...availableBuilds)
      : maxBuildIndex;
    return (meta.builds[lastAvail] ?? currentBuildMeta).image;
  }, [hasAllRealBuildPngs, availableBuilds, maxBuildIndex, meta, currentBuildMeta]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: SLIDE_BG_HEX,
        width: 1920,
        height: 1080,
        overflow: 'hidden',
        fontFamily: 'Calibri, Carlito, system-ui, sans-serif',
      }}
    >
      {/* Layer 1: Slide build PNG(s) with smooth crossfade */}
      {hasAllRealBuildPngs ? (
        <>
          {buildState.previousBuild !== buildState.currentBuild && buildState.transitionProgress < 1 && (
            <Img
              src={staticFile(prevBuildMeta.image)}
              style={{
                position: 'absolute',
                inset: 0,
                width: 1920,
                height: 1080,
                objectFit: 'contain',
              }}
            />
          )}
          <Img
            src={staticFile(currentBuildMeta.image)}
            style={{
              position: 'absolute',
              inset: 0,
              width: 1920,
              height: 1080,
              objectFit: 'contain',
              opacity:
                buildState.previousBuild !== buildState.currentBuild
                  ? buildState.transitionProgress
                  : 1,
            }}
          />
        </>
      ) : (
        <>
          <Img
            src={staticFile(fallbackImage)}
            style={{
              position: 'absolute',
              inset: 0,
              width: 1920,
              height: 1080,
              objectFit: 'contain',
            }}
          />
          {hiddenShapesForFallback.map((shape) => (
            <div
              key={shape.id}
              style={{
                position: 'absolute',
                left: shape.bbox.x - 10,
                top: shape.bbox.y - 8,
                width: shape.bbox.w + 20,
                height: shape.bbox.h + 16,
                backgroundColor: SLIDE_BG_HEX,
                pointerEvents: 'none',
                zIndex: 8,
              }}
            />
          ))}
        </>
      )}

      {/* Layer 2: Highlights placed from PPTX bounding boxes */}
      {highlights.map(({ item, enter, opacity }) => {
        const bbox = findShapeBBox(meta, item.action.target);
        if (!bbox) return null;
        return (
          <Highlight
            key={`${item.lineId}-${item.frame}-${item.action.target}`}
            bbox={bbox}
            color={item.action.color}
            padding={item.action.padding}
            progress={enter}
            opacity={opacity}
          />
        );
      })}

      {/* Layer 3: Hand-drawn circles / underlines / boxes */}
      {circles.map(({ item, draw, opacity }, idx) => (
        <Circle
          key={`${item.lineId}-${item.frame}-${idx}`}
          bbox={resolveCircleRect(item.action, meta)}
          color={item.action.color}
          kind={item.action.kind}
          progress={draw}
          opacity={opacity}
          seed={item.frame + idx * 7}
        />
      ))}

      {/* Layer 4: Hand-drawn pointer arrows */}
      {arrows.map(({ item, draw, opacity }, idx) => {
        const { from, to } = resolveArrowEndpoints(item.action, meta);
        return (
          <Arrow
            key={`${item.lineId}-${item.frame}-arrow-${idx}`}
            from={from}
            to={to}
            color={item.action.color}
            curve={item.action.curve}
            label={item.action.label}
            progress={draw}
            opacity={opacity}
          />
        );
      })}

      {/* Layer 5: Animated scientific plot (s-plane locus, Bode, phasor, step, LC energy) */}
      <Plot state={plotState} />

      {/* Layer 6: Side-work blurred chalkboard with KaTeX writing & felt eraser */}
      <Board state={boardState} />

      {/* Layer 7: Smooth teacher pointer cursor (hidden during board / live plot focus) */}
      <Cursor
        x={cursorState.x}
        y={cursorState.y}
        clickProgress={cursorState.clickProgress}
        visible={cursorState.visible && !boardState.open && !plotState?.open}
      />

      {/* Layer 8: Measured Gemini TTS narration tracks (real WAV files only) */}
      {timeline.hasAudio &&
        timeline.lines.map((line) =>
          line.audioFile ? (
            <Sequence
              key={line.id}
              from={line.startFrame}
              durationInFrames={line.durationFrames + 2}
              name={`voice-${line.id}`}
            >
              <Audio src={staticFile(line.audioFile)} volume={1.0} />
            </Sequence>
          ) : null,
        )}
    </AbsoluteFill>
  );
};
