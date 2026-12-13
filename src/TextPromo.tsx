// 60s text-only promo. Cut on the beat (128 BPM); the music drop lands on the course tower at 15s.
import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Sfx} from './Sfx';
import {IconChip, getIcon} from './Icons';
import {B, Center, CORAL, CYAN, Decode, Drop, GOLD, Glitch, INK, Marquee, PAPER, Rise, Scene, Slam, Slot, anton, archivo, fit, lin, poppins, prog, usePop, whip} from './textpromo/fx';
import {CUES, HITS} from './textpromo/cues';

const useF = useCurrentFrame;

const Label = ({text, y, at, color, size = 54}: {text: string; y: number; at: number; color: string; size?: number}) => {
  const f = useF();
  return (
    <Center y={y} style={{opacity: lin(f, at, 8), transform: `translateY(${(1 - prog(f, at, 12)) * 50}px)`}}>
      <span style={{fontFamily: poppins, fontWeight: 800, fontSize: size, color, letterSpacing: 1}}>{text}</span>
    </Center>
  );
};

const Bar = ({y, h, at, color}: {y: number; h: number; at: number; color: string}) => {
  const f = useF();
  return <div style={{position: 'absolute', left: 50, width: 980, top: y, height: h, borderRadius: 26, background: color, transformOrigin: 'left', transform: `scaleX(${prog(f, at, 12)})`}} />;
};

const Chip = ({icon, label, y, at, bg, fg, w = 800}: {icon: string; label: string; y: number; at: number; bg: string; fg: string; w?: number}) => {
  const s = usePop(at);
  const Icon = getIcon(icon);
  return (
    <div style={{position: 'absolute', left: (1080 - w) / 2, top: y, width: w, height: 128, borderRadius: 64, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, boxShadow: '0 10px 0 rgba(0,0,0,0.28)', transform: `scale(${s})`}}>
      <Icon size={64} color={fg} strokeWidth={2.4} />
      <span style={{fontFamily: poppins, fontWeight: 800, fontSize: 50, color: fg}}>{label}</span>
    </div>
  );
};

// ---------- 1. hook ----------
const Hook = () => {
  const f = useF();
  const s = Math.min(fit('EXAMS'), fit('CLOSE.'), 390);
  return (
    <>
      <div style={{opacity: f < B(4) ? 1 : 0}}>
        <Slam text='EXAMS' y={330} at={-12} color={INK} size={s} />
        <Slam text='ARE' y={730} at={B(1)} color={INK} size={s} />
        <Slam text='CLOSE.' y={1130} at={B(2)} color={CORAL} size={s} />
      </div>
      {f >= B(4) ? (
        <AbsoluteFill style={{background: INK}}>
          <Glitch text='ARE YOU' y={560} at={B(4)} color={PAPER} size={fit('ARE YOU', 880)} />
          <Glitch text='READY?' y={900} at={B(5)} color={GOLD} size={fit('READY?', 900)} />
          <IconChip name='Clock' x={540} y={1440} at={B(6)} size={200} bg={GOLD} fg={INK} />
        </AbsoluteFill>
      ) : null}
    </>
  );
};

// ---------- 2. decode ----------
const Brand = () => (
  <>
    <Decode text='WISDOM' y={420} at={B(8)} color={PAPER} size={fit('WISDOM', 900)} step={3} />
    <Decode text='TOWER' y={750} at={B(9.5)} color={GOLD} size={fit('TOWER', 900)} step={3} />
    <Decode text='ACADEMY' y={1120} at={B(11)} color={PAPER} size={fit('ACADEMY', 900)} step={2} />
    <IconChip name='GraduationCap' x={540} y={270} at={B(14)} size={180} bg={GOLD} fg={INK} />
    <Label text="Ethiopia's study companion" y={1480} at={B(13)} color={CYAN} />
  </>
);

// ---------- 3. problems ----------
const Problem = ({a, b, icon, from}: {a: string; b: string; icon: string; from: number}) => {
  const f = useF();
  if (f < B(from) || f >= B(from + 2.5)) return null;
  return (
    <>
      <IconChip name={icon} x={540} y={430} at={B(from)} size={260} bg={CORAL} fg={PAPER} />
      <Glitch text={a} y={690} at={B(from)} color={PAPER} size={fit(a, 900, 300)} />
      <Glitch text={b} y={1010} at={B(from) + 3} color={PAPER} size={fit(b, 900, 300)} />
      <div style={{position: 'absolute', left: 60, top: 1010, height: 34, width: 960 * whip(f, B(from + 1.5), 8), background: CORAL, transform: 'rotate(-6deg)'}} />
    </>
  );
};
const Problems = () => (
  <>
    <Problem a='SCATTERED' b='NOTES?' icon='FileQuestion' from={16} />
    <Problem a='MISSING' b='PAST EXAMS?' icon='Search' from={18.5} />
    <Problem a='NO STUDY' b='PLAN?' icon='Frown' from={21} />
  </>
);

// ---------- 4. better way ----------
const Better = () => (
  <>
    <Drop text="THERE'S A" y={300} at={B(24)} color={INK} size={fit("THERE'S A", 860)} />
    <Drop text='BETTER' y={650} at={B(26)} color={INK} size={fit('BETTER', 900)} />
    <Drop text='WAY TO' y={1010} at={B(27)} color={INK} size={fit('WAY TO', 880)} />
    <Drop text='LEARN.' y={1340} at={B(28)} color={CORAL} size={fit('LEARN.', 880)} />
    <IconChip name='Lightbulb' x={890} y={200} at={B(30)} size={190} bg={INK} fg={GOLD} rot={10} />
  </>
);

// ---------- 5. tower of type ----------
const FLOORS: [string, string][] = [['FRESHMAN', 'BookOpen'], ['REMEDIAL', 'Layers'], ['GRADE 9', 'Calculator'], ['GRADE 10', 'FlaskConical'], ['GRADE 11', 'Atom'], ['GRADE 12', 'Trophy'], ['ECE YEAR 1-5', 'Cpu']];
const FH = 215;
const Tower = () => {
  const f = useF();
  const built = FLOORS.reduce((a, _, i) => a + prog(f, B(33 + i), 10), 0);
  // camera rises with the tower, then pulls back to show the whole thing
  const rise = Math.max(0, built * FH - 800);
  const back = whip(f, B(40), 18);
  return (
    <>
      <div style={{opacity: 1 - back}}>
        <Slam text='YOUR' y={170} at={B(32)} color={PAPER} size={200} />
        <Slam text='LEVEL.' y={420} at={B(32) + 5} color={GOLD} size={200} />
      </div>
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${rise * (1 - back)}px) scale(${1 - 0.2 * back})`, transformOrigin: '540px 1640px'}}>
        {FLOORS.map(([name, icon], i) => {
          const at = B(33 + i);
          if (f < at) return null;
          const p = prog(f, at, 9);
          const w = 940 - i * 34;
          const Icon = getIcon(icon);
          const gold = i % 2 === 0;
          return (
            <div key={name} style={{position: 'absolute', left: 540 - w / 2, top: 1640 - (i + 1) * FH, width: w, height: FH - 14, borderRadius: 18, background: gold ? GOLD : PAPER, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, transform: `translateX(${(1 - p) * (i % 2 ? 1100 : -1100)}px) scaleY(${1 + 0.25 * (1 - p)})`}}>
              <Icon size={100} color={INK} strokeWidth={2.4} />
              <span style={{fontFamily: anton, fontSize: fit(name, w - 220, 140), color: INK, whiteSpace: 'pre'}}>{name}</span>
            </div>
          );
        })}
      </div>
      <Label text='ONE TOWER. EVERY LEVEL.' y={1710} at={B(41)} color={GOLD} size={58} />
    </>
  );
};

// ---------- 6. marquee ----------
const SUBJECTS = ['MATHS', 'PHYSICS', 'CHEMISTRY', 'BIOLOGY', 'ENGLISH', 'HISTORY', 'GEOGRAPHY', 'ECONOMICS'];
const Subjects = () => {
  const f = useF();
  return (
    <>
      <AbsoluteFill style={{transform: 'rotate(-8deg) scale(1.15)'}}>
        {Array.from({length: 10}).map((_, i) => (
          <Marquee key={i} items={[...SUBJECTS.slice(i % 8), ...SUBJECTS.slice(0, i % 8)]} y={-60 + i * 210} speed={(i % 2 ? -1 : 1) * (9 + (i % 3) * 4)} size={150} color={INK} outline={i % 3 !== 0} />
        ))}
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 50, width: 980, top: 620, height: 680, borderRadius: 30, background: INK, transform: `scale(${prog(f, B(44.5), 10)}) rotate(-3deg)`}} />
      <Slam text='EVERY' y={640} at={B(45)} color={PAPER} size={fit('EVERY', 840)} />
      <Slam text='SUBJECT.' y={980} at={B(47)} color={GOLD} size={fit('SUBJECT.', 860)} />
      <IconChip name='Brain' x={150} y={540} at={B(49)} size={190} bg={PAPER} fg={INK} />
      <IconChip name='Globe' x={930} y={1390} at={B(51)} size={190} bg={PAPER} fg={INK} rot={10} />
      <IconChip name='Languages' x={180} y={1420} at={B(53)} size={170} bg={CORAL} fg={PAPER} />
    </>
  );
};

// ---------- 7. study smarter, word by word ----------
const TOOLS: {word: string; icon: string; n?: number; sub: string; from: number}[] = [
  {word: 'NOTES', icon: 'BookOpen', sub: 'Clear short notes, chapter by chapter', from: 57},
  {word: 'FLASHCARDS', icon: 'Layers', n: 40, sub: 'per chapter', from: 61},
  {word: 'QUESTIONS', icon: 'Target', n: 40, sub: 'question bank items per chapter', from: 65},
  {word: 'GAMES', icon: 'Zap', n: 80, sub: 'game questions per chapter', from: 69},
];
const Smarter = () => {
  const f = useF();
  const active = TOOLS.filter((t) => f >= B(t.from)).length - 1;
  const t = TOOLS[Math.max(0, active)];
  return (
    <>
      <Label text='STUDY SMARTER WITH' y={180} at={B(56)} color={CYAN} size={56} />
      {TOOLS.map((w, i) => (
        <React.Fragment key={w.word}>
          <div style={{position: 'absolute', left: 70, width: 940, top: 300 + i * 190, height: 172, borderRadius: 20, background: GOLD, transformOrigin: 'left', transform: `scaleX(${i === active ? prog(f, B(w.from), 9) : 0})`}} />
          <Rise text={w.word} y={300 + i * 190} at={B(w.from)} color={i === active ? INK : PAPER} size={140} />
        </React.Fragment>
      ))}
      {active >= 0 ? (
        <React.Fragment key={t.word}>
          {t.n ? (
            <Center y={1080}>
              <span style={{fontFamily: anton, fontSize: 380, lineHeight: 1.1, color: PAPER, transform: `scale(${1 + 0.3 * (1 - prog(f, B(t.from + 3), 8))})`}}>{Math.round(t.n * prog(f, B(t.from), 36))}</span>
            </Center>
          ) : (
            <IconChip name={t.icon} x={540} y={1310} at={B(t.from)} size={340} bg={PAPER} fg={INK} />
          )}
          {t.n ? <IconChip name={t.icon} x={920} y={1140} at={B(t.from)} size={160} bg={GOLD} fg={INK} rot={10} /> : null}
          <Label text={t.sub} y={1550} at={B(t.from) + 4} color={GOLD} size={46} />
        </React.Fragment>
      ) : null}
    </>
  );
};

// ---------- 8. life savers ----------
const YEARS = ['2014', '2015', '2016', '2017', '2018'];
const Savers = () => {
  const f = useF();
  const i = YEARS.filter((_, k) => f >= B(77 + k)).length - 1;
  return (
    <>
      <Slam text='LIFE' y={170} at={B(73)} color={INK} size={260} />
      <Slam text='SAVERS.' y={450} at={B(73) + 5} color={INK} size={fit('SAVERS.', 900)} />
      <Chip icon='Calculator' label='Formula sheets' y={800} at={B(75)} bg={INK} fg={PAPER} />
      <Chip icon='Check' label='Solved EUEE exams' y={955} at={B(76)} bg={INK} fg={PAPER} />
      {i >= 0 ? (
        <React.Fragment key={i}>
          <Center y={1130}>
            <span style={{fontFamily: archivo, fontSize: 230, color: INK, transform: `scale(${1.5 - 0.5 * prog(f, B(77 + i), 7)}) rotate(${(i % 2 ? 4 : -4)}deg)`}}>{YEARS[i]}</span>
          </Center>
        </React.Fragment>
      ) : null}
      <Chip icon='Download' label='SAVED OFFLINE' y={1490} at={B(82)} bg={PAPER} fg={INK} />
    </>
  );
};

// ---------- 9. rewards ----------
const Rewards = () => {
  const f = useF();
  const words: [string, number, number, string][] = [['TOP', 330, 85, PAPER], ['SCORERS', 590, 86, PAPER], ['WIN', 850, 87, PAPER], ['FREE', 1110, 88, GOLD], ['PREMIUM.', 1370, 89, GOLD]];
  return (
    <>
      {f < B(92) ? (
        <>
          {words.map(([w, y, b, c]) => (
            <Slam key={w} text={w} y={y} at={B(b) - 4} color={c} size={fit(w, 880, 220)} />
          ))}
          <IconChip name='Trophy' x={540} y={210} at={B(89)} size={200} bg={GOLD} fg={INK} />
          {Array.from({length: 36}).map((_, k) => {
            const d = f - B(89);
            if (d < 0) return null;
            const a = (k / 36) * Math.PI * 2;
            const v = 22 + (k % 5) * 7;
            return <div key={k} style={{position: 'absolute', left: 540 + Math.cos(a) * v * d, top: 960 + Math.sin(a) * v * d + 0.5 * d * d, width: 22, height: 40, background: [GOLD, CORAL, CYAN, PAPER][k % 4], transform: `rotate(${d * (k % 2 ? 17 : -13)}deg)`}} />;
          })}
        </>
      ) : (
        <AbsoluteFill style={{background: PAPER}}>
          <Rise text='CHAPTERS' y={430} at={B(92)} color={INK} size={fit('CHAPTERS', 900)} />
          <Bar y={800} h={330} at={B(93)} color={GOLD} />
          <Rise text='1 AND 2' y={790} at={B(93)} color={INK} size={fit('1 AND 2', 860)} />
          <Slam text='FREE.' y={1170} at={B(94)} color={CORAL} size={360} />
        </AbsoluteFill>
      )}
    </>
  );
};

// ---------- 10. price ----------
const Price = () => {
  const f = useF();
  return (
    <>
      <Label text='A WHOLE ACADEMIC YEAR' y={240} at={B(96)} color={INK} size={60} />
      <Bar y={400} h={580} at={B(96)} color={INK} />
      <Slot value='300' y={430} at={B(96)} size={460} color={GOLD} hold={B(3) - 10} />
      <Slam text='ETB' y={985} at={B(101)} color={INK} size={250} />
      <Chip icon='Smartphone' label='Telebirr' y={1270} at={B(103)} bg={INK} fg={PAPER} w={640} />
      <Chip icon='Landmark' label='CBE' y={1420} at={B(104)} bg={INK} fg={PAPER} w={640} />
      <Chip icon='Wallet' label='Bank of Abyssinia' y={1570} at={B(105)} bg={INK} fg={PAPER} w={640} />
      <div style={{position: 'absolute', inset: 0, background: PAPER, opacity: f >= B(99) && f < B(99) + 5 ? 0.5 * (1 - (f - B(99)) / 5) : 0}} />
    </>
  );
};

// ---------- 11. call to action ----------
const Cta = () => {
  const f = useF();
  const logo = usePop(B(109), 10, 140);
  const press = f >= B(119) && f < B(119) + 8 ? Math.sin(((f - B(119)) / 8) * Math.PI) * 0.1 : 0;
  const btn = usePop(B(115));
  const Arrow = getIcon('MousePointer2');
  const c = whip(f, B(117), B(119) - B(117));
  return (
    <>
      <div style={{position: 'absolute', left: 137, top: -165, width: 780, height: 780, transform: `scale(${logo}) rotate(${(1 - logo) * -90}deg)`}}>
        <Img src={staticFile('logo.png')} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
      </div>
      <Slam text='START' y={400} at={B(109)} color={PAPER} size={260} />
      <Slam text='LEARNING' y={680} at={B(112)} color={PAPER} size={fit('LEARNING', 880)} />
      <Bar y={965} h={300} at={B(113) - 3} color={GOLD} />
      <Slam text='TODAY.' y={955} at={B(113)} color={INK} size={260} />
      <div style={{position: 'absolute', left: 190, top: 1330, width: 700, height: 140, borderRadius: 70, background: CORAL, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: poppins, fontWeight: 800, fontSize: 60, color: PAPER, boxShadow: `0 ${12 - press * 100}px 0 #A82733`, transform: `scale(${btn * (1 - press) * (1 + (f > B(121) ? 0.03 * Math.sin((f - B(121)) / 4.5) : 0))})`}}>JOIN FREE NOW</div>
      <Label text='wisdom-tower-academy.live' y={1530} at={B(121)} color={GOLD} size={56} />
      <Label text='@wisdom_tower_academy' y={1620} at={B(122)} color={PAPER} size={44} />
      {f >= B(117) && f < B(123) ? (
        <div style={{position: 'absolute', left: interpolate(c, [0, 1], [1000, 720]), top: interpolate(c, [0, 1], [1780, 1400])}}>
          <Arrow size={130} color={INK} fill={PAPER} strokeWidth={1.8} />
        </div>
      ) : null}
    </>
  );
};

const shake = (f: number) => {
  let x = 0;
  let y = 0;
  let z = 0;
  for (const [h, a] of HITS) {
    const d = f - h;
    if (d >= 0 && d < 10) {
      const k = 1 - d / 10;
      x += Math.sin(d * 5.1) * a * k;
      y += Math.cos(d * 6.3) * a * k;
      z = Math.max(z, (a / 900) * k);
    }
  }
  return {x, y, z};
};

export const TextPromo = ({music = 'avicci.mp3', musicVolume = 0.34}: any) => {
  const f = useF();
  const sh = shake(f);
  return (
    <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px) scale(${1.03 + sh.z})`}}>
        <Scene from={0} to={B(8)} bg={PAPER} enter='cut'><Hook /></Scene>
        <Scene from={B(8)} to={B(16)} bg={INK} enter='circle'><Brand /></Scene>
        <Scene from={B(16)} to={B(24)} bg='#180B12' enter='bars'><Problems /></Scene>
        <Scene from={B(24)} to={B(32)} bg={GOLD} enter='split'><Better /></Scene>
        <Scene from={B(32)} to={B(44)} bg={INK} enter='zoom'><Tower /></Scene>
        <Scene from={B(44)} to={B(56)} bg={GOLD} enter='up'><Subjects /></Scene>
        <Scene from={B(56)} to={B(72)} bg={INK} enter='left'><Smarter /></Scene>
        <Scene from={B(72)} to={B(84)} bg={GOLD} enter='diag'><Savers /></Scene>
        <Scene from={B(84)} to={B(96)} bg={INK} enter='circle'><Rewards /></Scene>
        <Scene from={B(96)} to={B(108)} bg={PAPER} enter='split'><Price /></Scene>
        <Scene from={B(108)} to={1800} bg={INK} enter='bars'><Cta /></Scene>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 0, bottom: 0, height: 14, width: (1080 * f) / 1800, background: CORAL}} />

      {CUES.map(([name, at, volume], i) => (
        <Sfx key={i} name={name} at={at} volume={volume} />
      ))}
      {music ? (
        // starts at 17.34s of the track so its drop hits at 15s
        <Audio src={staticFile(music)} startFrom={520} volume={(fr) => interpolate(fr, [0, 8, 1740, 1800], [0, musicVolume, musicVolume, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
      ) : null}
    </AbsoluteFill>
  );
};
