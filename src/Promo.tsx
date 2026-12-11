import {AbsoluteFill, Sequence, spring, useCurrentFrame, useVideoConfig, interpolate} from "remotion";

const Line = ({text, color, size}: {text: string; color: string; size: number}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 12}});
  const y = interpolate(s, [0, 1], [120, 0]);
  return (
    <div
      style={{
        color,
        fontSize: size,
        fontWeight: 900,
        textAlign: "center",
        padding: "0 80px",
        fontFamily: "sans-serif",
        opacity: s,
        transform: `translateY(${y}px) scale(${0.8 + 0.2 * s})`,
      }}
    >
      {text}
    </div>
  );
};

export const Promo = (p: {
  hook: string;
  feature: string;
  cta: string;
  bgColor: string;
  accentColor: string;
}) => {
  return (
    <AbsoluteFill style={{backgroundColor: p.bgColor, justifyContent: "center", alignItems: "center"}}>
      <Sequence from={0} durationInFrames={100}>
        <AbsoluteFill style={{justifyContent: "center"}}>
          <Line text={p.hook} color="#ffffff" size={110} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={100} durationInFrames={110}>
        <AbsoluteFill style={{justifyContent: "center"}}>
          <Line text={p.feature} color={p.accentColor} size={110} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={210} durationInFrames={90}>
        <AbsoluteFill style={{justifyContent: "center"}}>
          <Line text={p.cta} color="#ffffff" size={120} />
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
