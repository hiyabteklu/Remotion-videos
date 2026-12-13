import React, {useRef, useState} from 'react';
import {Volume2} from 'lucide-react';
import type {IosSfxName} from '../Sfx';

interface SoundSample {
  id: IosSfxName;
  label: string;
  useCase: string;
  previewGain: number;
}

const SAMPLES: SoundSample[] = [
  {id: 'ios-pop', label: 'Bubble Pop', useCase: 'Text & chip landings', previewGain: 0.45},
  {id: 'ios-bubble', label: 'Soft Droplet', useCase: 'Alert cards & pills', previewGain: 0.45},
  {id: 'ios-type', label: 'Magic Key', useCase: 'Typewriter headlines', previewGain: 0.4},
  {id: 'ios-tap', label: 'Taptic Tap', useCase: 'Button press & list tap', previewGain: 0.45},
  {id: 'ios-tick', label: 'Crown Tick', useCase: 'Counters & 300 ETB wheel', previewGain: 0.42},
  {id: 'ios-toggle', label: 'iOS Switch', useCase: 'Offline Mode toggle', previewGain: 0.45},
  {id: 'ios-swipe', label: 'Velvet Swipe', useCase: 'Screen transitions', previewGain: 0.45},
  {id: 'ios-chime', label: 'Warm Chime', useCase: 'Brand & CTA confirm', previewGain: 0.48},
];

export const SoundAudition: React.FC = () => {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const playSample = (sample: SoundSample) => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    const audio = new Audio(`/sfx/${sample.id}.wav`);
    audio.volume = sample.previewGain;
    audioRef.current = audio;
    setPlayingId(sample.id);
    audio.onended = () => setPlayingId((prev) => (prev === sample.id ? null : prev));
    audio.play().catch(() => setPlayingId(null));
  };

  return (
    <div className="grid grid-cols-2 gap-2">
      {SAMPLES.map((sample) => {
        const active = playingId === sample.id;
        return (
          <button
            key={sample.id}
            type="button"
            onClick={() => playSample(sample)}
            aria-label={`Preview ${sample.label} sound`}
            className={`group flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition ${
              active
                ? 'border-emerald-400/60 bg-emerald-500/15 text-white'
                : 'border-slate-700/60 bg-[#0D1422] text-slate-200 hover:border-slate-500/70 hover:bg-[#131D31]'
            }`}
          >
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-white">{sample.label}</div>
              <div className="truncate text-[11px] text-slate-400">{sample.useCase}</div>
            </div>
            <Volume2
              className={`h-3.5 w-3.5 shrink-0 transition ${
                active ? 'text-emerald-400' : 'text-slate-400 group-hover:text-slate-200'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
};
