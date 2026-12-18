import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Player, type PlayerRef} from '@remotion/player';
import {
  Check,
  Copy,
  Pause,
  Play,
  RotateCcw,
  Sliders,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {UniversitiesPromo} from './UniversitiesPromo';
import {TextPromo} from './TextPromo';
import {Promo} from './Promo';
import promoProps from '../props.json';
import {
  DURATION_FRAMES,
  FPS,
  HEIGHT,
  SCENES,
  SCENE_BY_ID,
  WIDTH,
  formatTimecode,
  type SceneId,
} from './textpromo/theme';
import {
  UNI_DURATION_FRAMES,
  UNI_SCENES,
  UNI_SCENE_BY_ID,
  formatUniTimecode,
  type UniSceneId,
} from './universities/timeline';
import {SoundAudition} from './studio/SoundAudition';
import {UniversityRosterPanel} from './studio/UniversityRosterPanel';

type CompositionChoice = 'UniversitiesPromo' | 'TextPromo' | 'Promo';

export const App: React.FC = () => {
  const playerRef = useRef<PlayerRef>(null);
  const [composition, setComposition] = useState<CompositionChoice>('UniversitiesPromo');
  const [currentFrame, setCurrentFrame] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [musicVolume, setMusicVolume] = useState<number>(0.38);
  const [sfxVolume, setSfxVolume] = useState<number>(0.9);
  const [muted, setMuted] = useState<boolean>(false);
  const [copiedCmd, setCopiedCmd] = useState<boolean>(false);

  const totalFrames = composition === 'UniversitiesPromo' ? UNI_DURATION_FRAMES : DURATION_FRAMES;
  const storyboard = composition === 'UniversitiesPromo' ? UNI_SCENES : SCENES;
  const formatClock = composition === 'UniversitiesPromo' ? formatUniTimecode : formatTimecode;

  // Optional ?comp=..., ?scene=..., or ?frame=... deep-linking
  const initialSeekRef = useRef<number | null>(null);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const compParam = params.get('comp') as CompositionChoice | null;
    if (
      compParam === 'UniversitiesPromo' ||
      compParam === 'TextPromo' ||
      compParam === 'Promo'
    ) {
      setComposition(compParam);
    }

    const sceneParam = params.get('scene');
    const frameParam = params.get('frame');
    let target: number | null = null;
    if (sceneParam && UNI_SCENE_BY_ID[sceneParam as UniSceneId]) {
      setComposition('UniversitiesPromo');
      target = UNI_SCENE_BY_ID[sceneParam as UniSceneId].previewFrame;
    } else if (sceneParam && SCENE_BY_ID[sceneParam as SceneId]) {
      setComposition('TextPromo');
      target = SCENE_BY_ID[sceneParam as SceneId].previewFrame;
    } else if (frameParam !== null && !Number.isNaN(Number(frameParam))) {
      const cap =
        compParam === 'TextPromo' || compParam === 'Promo'
          ? DURATION_FRAMES - 1
          : UNI_DURATION_FRAMES - 1;
      target = Math.max(0, Math.min(cap, Number(frameParam)));
    }
    if (target !== null) {
      initialSeekRef.current = target;
      setCurrentFrame(target);
      const timer = window.setTimeout(() => {
        playerRef.current?.seekTo(target!);
      }, 140);
      return () => window.clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    const onFrame = (e: {detail: {frame: number}}) => setCurrentFrame(e.detail.frame);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => setIsPlaying(false);

    player.addEventListener('frameupdate', onFrame);
    player.addEventListener('play', onPlay);
    player.addEventListener('pause', onPause);
    player.addEventListener('ended', onEnded);

    if (initialSeekRef.current !== null) {
      player.seekTo(initialSeekRef.current);
      initialSeekRef.current = null;
    }

    return () => {
      player.removeEventListener('frameupdate', onFrame);
      player.removeEventListener('play', onPlay);
      player.removeEventListener('pause', onPause);
      player.removeEventListener('ended', onEnded);
    };
  }, [composition]);

  const activeScene = useMemo(() => {
    return (
      storyboard.find((s) => currentFrame >= s.from && currentFrame < s.to) ??
      storyboard[storyboard.length - 1]
    );
  }, [currentFrame, storyboard]);

  const togglePlay = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    if (isPlaying) {
      player.pause();
    } else {
      player.play();
    }
  }, [isPlaying]);

  const restart = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    player.seekTo(0);
    setCurrentFrame(0);
    player.play();
  }, []);

  const jumpToFrame = useCallback((frame: number) => {
    const player = playerRef.current;
    if (!player) return;
    player.seekTo(frame);
    setCurrentFrame(frame);
  }, []);

  const switchComposition = useCallback((next: CompositionChoice) => {
    setComposition(next);
    setCurrentFrame(0);
    setIsPlaying(false);
  }, []);

  const outFile =
    composition === 'UniversitiesPromo'
      ? 'out/wisdom-tower-46-universities.mp4'
      : 'out/wisdom-tower-60s.mp4';
  const renderCommand = `npx remotion render src/index.ts ${composition} ${outFile} --codec h264 --crf 17`;

  const copyCommand = useCallback(() => {
    navigator.clipboard?.writeText(renderCommand).catch(() => {});
    setCopiedCmd(true);
    window.setTimeout(() => setCopiedCmd(false), 1800);
  }, [renderCommand]);

  const inputProps = useMemo(() => {
    if (composition === 'UniversitiesPromo' || composition === 'TextPromo') {
      return {
        music: 'avicci.mp3',
        musicVolume: muted ? 0 : musicVolume,
        sfxVolume: muted ? 0 : sfxVolume,
      };
    }
    return {
      ...promoProps,
      music: 'avicci.mp3',
      musicVolume: muted ? 0 : musicVolume,
    };
  }, [composition, muted, musicVolume, sfxVolume]);

  const activeComponent =
    composition === 'UniversitiesPromo'
      ? UniversitiesPromo
      : composition === 'TextPromo'
      ? TextPromo
      : Promo;

  return (
    <div className="min-h-screen bg-[#06090F] text-slate-100">
      {/* Top Studio Header */}
      <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-[#06090F]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700/70 bg-[#0D1422] p-1.5">
              <img
                src="/logo.png"
                alt="Wisdom Tower Academy logo"
                className="h-full w-full object-contain grayscale brightness-125"
              />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-white sm:text-base">
                Wisdom Tower Academy · 46 Universities Promo
              </h1>
              <p className="text-xs text-slate-400">
                90s Fast-Paced Motion · Avicii Soundtrack · Soft iOS SFX · 1080×1920 @ 30fps
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Composition switcher"
              className="inline-flex rounded-xl border border-slate-800 bg-[#0C121D] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={composition === 'UniversitiesPromo'}
                onClick={() => switchComposition('UniversitiesPromo')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  composition === 'UniversitiesPromo'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                90s · 46 Universities
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={composition === 'TextPromo'}
                onClick={() => switchComposition('TextPromo')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  composition === 'TextPromo'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                60s Bilingual
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={composition === 'Promo'}
                onClick={() => switchComposition('Promo')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  composition === 'Promo'
                    ? 'bg-slate-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                60s Showcase
              </button>
            </div>

            <button
              type="button"
              onClick={copyCommand}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/70 bg-[#0D1422] px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
            >
              {copiedCmd ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Copied Render CLI</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-slate-400" />
                  <span>Copy MP4 Render Command</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Workspace */}
      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-5 py-6 lg:grid-cols-[minmax(0,440px)_1fr]">
        {/* Left Column: 9:16 Live Remotion Player */}
        <section aria-label="Video preview stage" className="flex flex-col items-center">
          <div className="relative w-full max-w-[400px] overflow-hidden rounded-[28px] border border-slate-700/60 bg-black shadow-[0_30px_90px_rgba(0,0,0,0.75)]">
            <div data-testid="video-player-stage" className="aspect-[9/16] w-full">
              <Player
                key={composition}
                ref={playerRef}
                component={activeComponent as React.FC<any>}
                inputProps={inputProps}
                durationInFrames={totalFrames}
                fps={FPS}
                compositionWidth={WIDTH}
                compositionHeight={HEIGHT}
                style={{width: '100%', height: '100%'}}
                numberOfSharedAudioTags={16}
                controls={false}
                loop
              />
            </div>
          </div>

          {/* Playback Transport Bar */}
          <div className="mt-4 w-full max-w-[400px] rounded-2xl border border-slate-800 bg-[#0C121D] p-3.5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause video' : 'Play video'}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white transition hover:bg-emerald-500"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={restart}
                aria-label="Restart video from beginning"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-700/70 bg-[#121B2B] text-slate-300 transition hover:text-white"
              >
                <RotateCcw className="h-4 w-4" />
              </button>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-slate-400">
                  <span className="truncate text-slate-200">
                    {String(activeScene.index).padStart(2, '0')} · {activeScene.labelEn}
                  </span>
                  <span
                    data-testid="timecode-readout"
                    className="shrink-0 whitespace-nowrap font-mono tabular-nums text-slate-300"
                  >
                    {formatClock(currentFrame)} / {formatClock(totalFrames)}
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Scrub video timeline"
                  min={0}
                  max={totalFrames - 1}
                  value={Math.min(currentFrame, totalFrames - 1)}
                  onChange={(e) => jumpToFrame(Number(e.target.value))}
                  className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-800 accent-emerald-500"
                />
              </div>

              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-700/70 bg-[#121B2B] text-slate-300 transition hover:text-white"
              >
                {muted ? <VolumeX className="h-4 w-4 text-slate-500" /> : <Volume2 className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </section>

        {/* Right Column: Scene Navigator, Audio Mixer, SFX Audition, 46-University Roster */}
        <section className="flex flex-col gap-5">
          {/* Scene Chapters */}
          <div className="rounded-2xl border border-slate-800 bg-[#0C121D] p-5">
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-white">
                  {composition === 'UniversitiesPromo'
                    ? '90-Second Fast-Paced Storyboard (All 46 Universities)'
                    : '60-Second Scene Storyboard'}
                </h2>
                <p className="text-xs text-slate-400">
                  Click any scene to jump directly to its animated frame preview.
                </p>
              </div>
              <span className="rounded-lg border border-slate-700/70 bg-[#121B2B] px-2.5 py-1 font-mono text-[11px] text-slate-300">
                {storyboard.length} Scenes · 128 BPM
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
              {storyboard.map((scene) => {
                const isActive =
                  composition !== 'Promo' && activeScene.id === scene.id;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => {
                      if (composition === 'Promo') setComposition('UniversitiesPromo');
                      jumpToFrame(scene.previewFrame);
                    }}
                    className={`flex flex-col rounded-xl border p-2.5 text-left transition ${
                      isActive
                        ? 'border-emerald-500/70 bg-emerald-500/12 shadow-[0_0_24px_rgba(16,185,129,0.12)]'
                        : 'border-slate-800 bg-[#0F1625] hover:border-slate-600/70 hover:bg-[#141E32]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold text-slate-400">
                        {String(scene.index).padStart(2, '0')} · {formatClock(scene.from).slice(0, 5)}
                      </span>
                      <span
                        className={`h-2 w-2 rounded-full ${
                          scene.tone === 'light'
                            ? 'bg-slate-200 ring-2 ring-slate-600'
                            : scene.accent === 'emerald'
                            ? 'bg-emerald-400'
                            : 'bg-blue-400'
                        }`}
                        title={`${scene.tone} canvas`}
                      />
                    </div>
                    <div className="mt-1 truncate text-xs font-bold text-white">{scene.labelEn}</div>
                    <div className="mt-0.5 truncate text-[11px] text-slate-400">{scene.labelAm}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Audio Balance & Calm iOS SFX Audition */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-[#0C121D] p-5">
              <div className="mb-4 flex items-center gap-2">
                <Sliders className="h-4 w-4 text-emerald-400" />
                <h2 className="text-sm font-bold text-white">Avicii + Smooth SFX Mix</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <label htmlFor="music-vol" className="font-medium text-slate-300">
                      Avicii Background Track (151s MP3)
                    </label>
                    <span className="font-mono text-slate-400">{Math.round(musicVolume * 100)}%</span>
                  </div>
                  <input
                    id="music-vol"
                    type="range"
                    min={0}
                    max={0.8}
                    step={0.02}
                    value={musicVolume}
                    onChange={(e) => setMusicVolume(Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-800 accent-blue-500"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <label htmlFor="sfx-vol" className="font-medium text-slate-300">
                      Calm iOS Tactile SFX (No Trumpets)
                    </label>
                    <span className="font-mono text-slate-400">{Math.round(sfxVolume * 100)}%</span>
                  </div>
                  <input
                    id="sfx-vol"
                    type="range"
                    min={0}
                    max={1.4}
                    step={0.05}
                    value={sfxVolume}
                    onChange={(e) => setSfxVolume(Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-800 accent-emerald-500"
                  />
                </div>
              </div>

              <div className="mt-5 border-t border-slate-800/80 pt-4">
                <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Promo Story Highlights</span>
                </div>
                <div className="flex flex-wrap gap-2 text-[11px] text-slate-300">
                  <span className="rounded-lg border border-slate-800 bg-[#0F1625] px-2.5 py-1">
                    46 University Crests
                  </span>
                  <span className="rounded-lg border border-slate-800 bg-[#0F1625] px-2.5 py-1">
                    All Past Year Exams
                  </span>
                  <span className="rounded-lg border border-slate-800 bg-[#0F1625] px-2.5 py-1">
                    Free Trial Open
                  </span>
                  <span className="rounded-lg border border-slate-800 bg-[#0F1625] px-2.5 py-1">
                    Heavy Promo Discount
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0C121D] p-5">
              <div className="mb-3.5">
                <h2 className="text-sm font-bold text-white">Non-Disturbing SFX Audition</h2>
                <p className="text-xs text-slate-400">
                  Tap any sound to preview — band-limited under 1.7 kHz with zero loud trumpets or harsh horns.
                </p>
              </div>
              <SoundAudition />
            </div>
          </div>

          {/* Interactive Roster of All 46 Uploaded Universities */}
          <UniversityRosterPanel />
        </section>
      </main>
    </div>
  );
};
