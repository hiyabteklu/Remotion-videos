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
import {SoundAudition} from './studio/SoundAudition';

type CompositionChoice = 'TextPromo' | 'Promo';

export const App: React.FC = () => {
  const playerRef = useRef<PlayerRef>(null);
  const [composition, setComposition] = useState<CompositionChoice>('TextPromo');
  const [currentFrame, setCurrentFrame] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [musicVolume, setMusicVolume] = useState<number>(0.36);
  const [sfxVolume, setSfxVolume] = useState<number>(1.0);
  const [muted, setMuted] = useState<boolean>(false);
  const [copiedCmd, setCopiedCmd] = useState<boolean>(false);

  // Allow optional ?scene=<id> or ?frame=<n> deep-linking into a specific frame
  const initialSeekRef = useRef<number | null>(null);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sceneParam = params.get('scene') as SceneId | null;
    const frameParam = params.get('frame');
    let target: number | null = null;
    if (sceneParam && SCENE_BY_ID[sceneParam]) {
      target = SCENE_BY_ID[sceneParam].previewFrame;
    } else if (frameParam !== null && !Number.isNaN(Number(frameParam))) {
      target = Math.max(0, Math.min(DURATION_FRAMES - 1, Number(frameParam)));
    }
    if (target !== null) {
      initialSeekRef.current = target;
      setCurrentFrame(target);
      const timer = window.setTimeout(() => {
        playerRef.current?.seekTo(target!);
      }, 120);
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
      SCENES.find((s) => currentFrame >= s.from && currentFrame < s.to) ?? SCENES[SCENES.length - 1]
    );
  }, [currentFrame]);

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

  const renderCommand = `npx remotion render src/index.ts ${composition} out/wisdom-tower-60s.mp4 --codec h264 --crf 17`;

  const copyCommand = useCallback(() => {
    navigator.clipboard?.writeText(renderCommand).catch(() => {});
    setCopiedCmd(true);
    window.setTimeout(() => setCopiedCmd(false), 1800);
  }, [renderCommand]);

  const inputProps = useMemo(() => {
    if (composition === 'TextPromo') {
      return {
        music: 'avicci.mp3',
        musicVolume: muted ? 0 : musicVolume,
        sfxVolume: muted ? 0 : sfxVolume,
      };
    }
    return {
      ...promoProps,
      musicVolume: muted ? 0 : musicVolume,
    };
  }, [composition, muted, musicVolume, sfxVolume]);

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
                Wisdom Tower Academy · 60s Promo
              </h1>
              <p className="text-xs text-slate-400">
                Bilingual English & Amharic · Calm iOS Tactile SFX · 1080×1920 @ 30fps
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div
              role="tablist"
              aria-label="Composition switcher"
              className="inline-flex rounded-xl border border-slate-800 bg-[#0C121D] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={composition === 'TextPromo'}
                onClick={() => {
                  setComposition('TextPromo');
                  setCurrentFrame(0);
                  setIsPlaying(false);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  composition === 'TextPromo'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                60s Bilingual Cut
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={composition === 'Promo'}
                onClick={() => {
                  setComposition('Promo');
                  setCurrentFrame(0);
                  setIsPlaying(false);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  composition === 'Promo'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                60s Showcase Cut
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
                component={(composition === 'TextPromo' ? TextPromo : Promo) as React.FC<any>}
                inputProps={inputProps}
                durationInFrames={DURATION_FRAMES}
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
                  <span className="shrink-0 whitespace-nowrap font-mono tabular-nums text-slate-300">
                    {formatTimecode(currentFrame)} / 01:00.00
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Scrub video timeline"
                  min={0}
                  max={DURATION_FRAMES - 1}
                  value={currentFrame}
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

        {/* Right Column: Scene Navigator, Audio Mixer, iOS SFX Audition */}
        <section className="flex flex-col gap-5">
          {/* Scene Chapters */}
          <div className="rounded-2xl border border-slate-800 bg-[#0C121D] p-5">
            <div className="mb-3.5 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-white">60-Second Scene Storyboard</h2>
                <p className="text-xs text-slate-400">
                  Click any chapter to inspect its bilingual typography, iOS UI animations, and dark/light rhythm.
                </p>
              </div>
              <span className="rounded-lg border border-slate-700/70 bg-[#121B2B] px-2.5 py-1 font-mono text-[11px] text-slate-300">
                9 Scenes · 128 BPM
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {SCENES.map((scene) => {
                const isActive = composition === 'TextPromo' && activeScene.id === scene.id;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => {
                      if (composition !== 'TextPromo') setComposition('TextPromo');
                      jumpToFrame(scene.previewFrame);
                    }}
                    className={`flex flex-col rounded-xl border p-3 text-left transition ${
                      isActive
                        ? 'border-emerald-500/70 bg-emerald-500/12 shadow-[0_0_24px_rgba(16,185,129,0.12)]'
                        : 'border-slate-800 bg-[#0F1625] hover:border-slate-600/70 hover:bg-[#141E32]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-slate-400">
                        {String(scene.index).padStart(2, '0')} · {formatTimecode(scene.from).slice(0, 5)}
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
                    <div className="mt-1 text-xs font-bold text-white">{scene.labelEn}</div>
                    <div className="mt-0.5 text-[11px] text-slate-400">{scene.labelAm}</div>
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
                <h2 className="text-sm font-bold text-white">Balanced Audio Mix</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <label htmlFor="music-vol" className="font-medium text-slate-300">
                      Background Music Bed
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
                      Calm iOS Tactile SFX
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

              {/* Palette swatch reference */}
              <div className="mt-5 border-t border-slate-800/80 pt-4">
                <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <Sparkles className="h-3.5 w-3.5 text-blue-400" />
                  <span>Premium Palette · Zero Yellow / Zero Cyan</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    {hex: '#06090F', name: 'Obsidian'},
                    {hex: '#FFFFFF', name: 'White'},
                    {hex: '#CBD5E1', name: 'Silver'},
                    {hex: '#10B981', name: 'Emerald'},
                    {hex: '#2563EB', name: 'Royal Blue'},
                  ].map((sw) => (
                    <div
                      key={sw.hex}
                      className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0F1625] px-2 py-1"
                    >
                      <span
                        className="h-3 w-3 rounded-full border border-white/20"
                        style={{backgroundColor: sw.hex}}
                      />
                      <span className="text-[11px] text-slate-300">{sw.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0C121D] p-5">
              <div className="mb-3.5">
                <h2 className="text-sm font-bold text-white">iOS Tactile Sound Kit Audition</h2>
                <p className="text-xs text-slate-400">
                  Tap any sound to test — band-limited below 1.7 kHz with zero brassy synths or piercing notes.
                </p>
              </div>
              <SoundAudition />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
