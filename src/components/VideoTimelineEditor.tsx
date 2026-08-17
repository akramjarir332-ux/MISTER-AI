import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Layers,
  Music,
  Mic,
  Sparkles,
  Scissors,
  Film,
  Maximize2,
  Download,
  RotateCcw,
  Sliders,
  Volume1,
  Eye,
  EyeOff,
  Plus,
} from 'lucide-react';
import { VideoProject, SceneItem, SFXType } from '../types';

interface VideoTimelineEditorProps {
  video: VideoProject;
  onClose?: () => void;
  onUpdateVideo?: (updated: VideoProject) => void;
}

export const VideoTimelineEditor: React.FC<VideoTimelineEditorProps> = ({
  video,
  onClose,
  onUpdateVideo,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [zoomLevel, setZoomLevel] = useState(1);

  // Track Volumes & Mutes
  const [videoTrackMute, setVideoTrackMute] = useState(false);
  const [voiceVolume, setVoiceVolume] = useState(1.0);
  const [voiceMute, setVoiceMute] = useState(false);
  const [musicVolume, setMusicVolume] = useState(0.7);
  const [musicMute, setMusicMute] = useState(false);
  const [sfxVolume, setSfxVolume] = useState(0.85);
  const [sfxMute, setSfxMute] = useState(false);

  const [activeTrack, setActiveTrack] = useState<'video' | 'voice' | 'music' | 'sfx'>('video');

  const totalDuration = video.durationSeconds || (video.scenes ? video.scenes.reduce((a, b) => a + (b.durationSeconds || 5), 0) : 5);
  const scenes = video.scenes || [
    {
      id: 'sc-1',
      title: video.title || 'مشهد 1',
      prompt: video.prompt,
      imageUrl: video.sourceImageUrl || video.thumbnailUrl,
      durationSeconds: totalDuration,
      cameraMotion: video.cameraMotion || 'zoom-in',
      subtitleText: video.subtitleScript || video.prompt,
      characterName: video.hasTalkingCharacter ? 'البطل' : undefined,
    },
  ];

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isPlaying) {
      const interval = 50;
      timerRef.current = window.setInterval(() => {
        setCurrentTime((prev) => {
          const next = prev + (interval / 1000) * playbackSpeed;
          if (next >= totalDuration) {
            setIsPlaying(false);
            return 0;
          }
          return next;
        });
      }, interval);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, totalDuration, playbackSpeed]);

  const formatTimecode = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    const ms = Math.floor((sec % 1) * 100);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };

  // Find active scene based on currentTime
  let accumulatedTime = 0;
  let activeSceneIndex = 0;
  for (let i = 0; i < scenes.length; i++) {
    const scDur = scenes[i].durationSeconds || 5;
    if (currentTime >= accumulatedTime && currentTime <= accumulatedTime + scDur) {
      activeSceneIndex = i;
      break;
    }
    accumulatedTime += scDur;
  }

  const currentScene = scenes[activeSceneIndex] || scenes[0];

  return (
    <div className="rounded-3xl glass-panel p-5 sm:p-7 border border-cyan-500/40 bg-[#070a16] text-white shadow-2xl space-y-6 animate-in fade-in">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 to-purple-600 flex items-center justify-center text-black font-black shadow-lg shadow-cyan-500/20">
            <Sliders className="w-5 h-5 text-black" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-black text-white">محرر الخط الزمني متعدد المسارات (Multi-Track Timeline Editor)</h3>
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[11px] font-bold border border-cyan-500/30">
                PRO Studio 4K
              </span>
            </div>
            <p className="text-xs text-slate-400">
              تحكم بمسارات الفيديو، حوار الشخصيات، الموسيقى التصويرية، والمؤثرات الصوتية البيئية بدقة الأجزاء من الثانية
            </p>
          </div>
        </div>

        {/* Timecode & Controls */}
        <div className="flex items-center gap-3">
          <div className="bg-slate-950 px-4 py-2 rounded-xl border border-slate-800 font-mono text-sm text-cyan-400 font-black tracking-wider flex items-center gap-2">
            <span>⏱️</span>
            <span>{formatTimecode(currentTime)}</span>
            <span className="text-slate-500">/</span>
            <span className="text-slate-400">{formatTimecode(totalDuration)}</span>
          </div>

          <button
            onClick={() => {
              setCurrentTime(0);
              setIsPlaying(false);
            }}
            className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800"
            title="إعادة للبداية"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-black text-xs flex items-center gap-2 shadow-md shadow-cyan-500/30 transition-transform active:scale-95"
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-black" /> : <Play className="w-4 h-4 fill-black" />}
            <span>{isPlaying ? 'إيقاف مؤقت' : 'تشغيل الخط الزمني'}</span>
          </button>
        </div>
      </div>

      {/* Mini Video Monitor Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* Visual Monitor */}
        <div className="lg:col-span-1 bg-slate-950 rounded-2xl border border-slate-800/80 p-3 flex flex-col justify-between overflow-hidden relative">
          <div className="relative aspect-video rounded-xl overflow-hidden bg-black flex items-center justify-center border border-slate-850">
            {currentScene?.imageUrl ? (
              <img
                src={currentScene.imageUrl}
                alt={currentScene.title}
                className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
              />
            ) : (
              <div className="flex flex-col items-center gap-1 text-slate-500 text-xs">
                <Film className="w-6 h-6 text-cyan-400 animate-pulse" />
                <span>معاينة المشهد {activeSceneIndex + 1}</span>
              </div>
            )}

            {/* Subtitle / Dialogue Bubble */}
            {(currentScene?.characterDialogue || currentScene?.subtitleText || video.subtitleScript) && (
              <div className="absolute bottom-2 inset-x-2 bg-black/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-cyan-500/30 text-[11px] text-center text-white">
                <span className="text-cyan-300 font-bold block text-[10px]">
                  🗣️ {currentScene?.characterName || 'الشخصية'}:
                </span>
                <span className="line-clamp-1">{currentScene?.characterDialogue || currentScene?.subtitleText || video.subtitleScript}</span>
              </div>
            )}

            <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/60 backdrop-blur-sm text-[10px] font-mono text-cyan-300">
              مشهد {activeSceneIndex + 1}/{scenes.length}
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold text-slate-200">كاميرا: {currentScene?.cameraMotion || 'zoom-in'}</span>
            <span>الستايل: {video.style || 'cinematic'}</span>
          </div>
        </div>

        {/* Master Mix Controls */}
        <div className="lg:col-span-2 bg-[#090d1f] rounded-2xl border border-slate-800 p-4 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
            <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-purple-400" />
              <span>ميكسر التحكم الصوتي (Multi-Track Audio Mixer)</span>
            </span>
            <span className="text-[11px] text-cyan-400 font-mono">48 kHz • 24-bit Stereo Lossless</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Voice Volume */}
            <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-pink-300 flex items-center gap-1">
                  <Mic className="w-3.5 h-3.5" />
                  <span>صوت الحوار (Voice)</span>
                </span>
                <button
                  onClick={() => setVoiceMute(!voiceMute)}
                  className={`p-1 rounded ${voiceMute ? 'bg-red-500/20 text-red-400' : 'text-slate-400 hover:text-white'}`}
                >
                  {voiceMute ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={voiceMute ? 0 : voiceVolume}
                onChange={(e) => setVoiceVolume(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded appearance-none accent-pink-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>{voiceMute ? 'مكتوم' : `${Math.round(voiceVolume * 100)}%`}</span>
                <span>{video.voice || 'arabic-male'}</span>
              </div>
            </div>

            {/* Music Volume */}
            <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-cyan-300 flex items-center gap-1">
                  <Music className="w-3.5 h-3.5" />
                  <span>الموسيقى (Music)</span>
                </span>
                <button
                  onClick={() => setMusicMute(!musicMute)}
                  className={`p-1 rounded ${musicMute ? 'bg-red-500/20 text-red-400' : 'text-slate-400 hover:text-white'}`}
                >
                  {musicMute ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={musicMute ? 0 : musicVolume}
                onChange={(e) => setMusicVolume(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded appearance-none accent-cyan-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>{musicMute ? 'مكتوم' : `${Math.round(musicVolume * 100)}%`}</span>
                <span>{video.music || 'epic-orchestral'}</span>
              </div>
            </div>

            {/* SFX Volume */}
            <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>المؤثرات (SFX)</span>
                </span>
                <button
                  onClick={() => setSfxMute(!sfxMute)}
                  className={`p-1 rounded ${sfxMute ? 'bg-red-500/20 text-red-400' : 'text-slate-400 hover:text-white'}`}
                >
                  {sfxMute ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={sfxMute ? 0 : sfxVolume}
                onChange={(e) => setSfxVolume(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded appearance-none accent-amber-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>{sfxMute ? 'مكتوم' : `${Math.round(sfxVolume * 100)}%`}</span>
                <span>Auto-sync SFX</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
            <span>السرعة:</span>
            <div className="flex items-center gap-1">
              {[0.5, 1, 1.5, 2].map((spd) => (
                <button
                  key={spd}
                  onClick={() => setPlaybackSpeed(spd)}
                  className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                    playbackSpeed === spd ? 'bg-cyan-500 text-black' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Multi-Track Timeline Stage */}
      <div className="bg-[#050814] rounded-2xl border border-slate-800 p-4 space-y-3 relative overflow-hidden">
        
        {/* Timeline Ruler */}
        <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 border-b border-slate-800 pb-1.5 pl-28">
          {[0, 0.25, 0.5, 0.75, 1].map((pct) => (
            <span key={pct}>
              {formatTimecode(totalDuration * pct)}
            </span>
          ))}
        </div>

        {/* Global Playhead Scrubber Bar */}
        <div className="relative h-2 w-full bg-slate-900 rounded cursor-pointer group">
          <div
            className="absolute top-0 bottom-0 bg-cyan-500 rounded"
            style={{ width: `${(currentTime / totalDuration) * 100}%` }}
          />
          <input
            type="range"
            min="0"
            max={totalDuration}
            step="0.05"
            value={currentTime}
            onChange={(e) => setCurrentTime(parseFloat(e.target.value))}
            className="absolute inset-0 w-full opacity-0 cursor-pointer"
          />
        </div>

        {/* TRACK 1: Video & Scene Clips */}
        <div className="flex items-center gap-3">
          <div className="w-24 shrink-0 flex items-center justify-between text-xs font-bold text-slate-300">
            <span className="flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5 text-cyan-400" />
              <span>فيديو</span>
            </span>
            <button onClick={() => setVideoTrackMute(!videoTrackMute)} className="text-slate-500 hover:text-slate-300">
              {videoTrackMute ? <EyeOff className="w-3 h-3 text-red-400" /> : <Eye className="w-3 h-3 text-cyan-400" />}
            </button>
          </div>

          <div className="flex-1 flex gap-1 h-14 bg-slate-950/80 rounded-xl p-1 border border-slate-800 overflow-hidden">
            {scenes.map((sc, idx) => {
              const scDur = sc.durationSeconds || 5;
              const widthPct = (scDur / totalDuration) * 100;
              const isActive = activeSceneIndex === idx;

              return (
                <div
                  key={sc.id || idx}
                  style={{ width: `${widthPct}%` }}
                  onClick={() => {
                    let seekTime = 0;
                    for (let s = 0; s < idx; s++) seekTime += scenes[s].durationSeconds || 5;
                    setCurrentTime(seekTime);
                  }}
                  className={`h-full rounded-lg overflow-hidden border relative flex items-center gap-2 px-2 cursor-pointer transition-all ${
                    isActive
                      ? 'border-cyan-400 bg-cyan-950/60 shadow-md shadow-cyan-500/20'
                      : 'border-slate-800 bg-slate-900/70 hover:border-slate-700'
                  }`}
                >
                  {sc.imageUrl && (
                    <img src={sc.imageUrl} alt="" className="w-10 h-10 rounded object-cover shrink-0 border border-slate-700" />
                  )}
                  <div className="flex-1 min-w-0">
                    <span className="text-[11px] font-bold text-white block truncate">
                      مشهد {idx + 1}: {sc.title}
                    </span>
                    <span className="text-[9px] text-cyan-300 font-mono block">
                      {sc.cameraMotion} • {scDur}s
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* TRACK 2: Voice Dialogue & Narration */}
        <div className="flex items-center gap-3">
          <div className="w-24 shrink-0 flex items-center justify-between text-xs font-bold text-pink-300">
            <span className="flex items-center gap-1.5">
              <Mic className="w-3.5 h-3.5 text-pink-400" />
              <span>الحوار</span>
            </span>
            <span className="text-[10px] text-pink-400 font-mono">TTS</span>
          </div>

          <div className="flex-1 h-10 bg-pink-950/20 border border-pink-500/30 rounded-xl p-1.5 flex items-center relative overflow-hidden">
            {/* Synthetic Waveform Visualizer */}
            <div className="w-full flex items-center justify-between gap-1 opacity-75">
              {Array.from({ length: 40 }).map((_, i) => (
                <div
                  key={i}
                  className="w-1 bg-pink-500/60 rounded-full"
                  style={{
                    height: `${Math.sin(i * 0.4) * 12 + 14}px`,
                  }}
                />
              ))}
            </div>
            <span className="absolute left-3 text-[10px] font-bold text-pink-200">
              🗣️ {currentScene?.characterName ? `${currentScene.characterName}: ` : 'حوار القصة: '}
              {currentScene?.characterDialogue || video.subtitleScript || video.prompt}
            </span>
          </div>
        </div>

        {/* TRACK 3: Background Music */}
        <div className="flex items-center gap-3">
          <div className="w-24 shrink-0 flex items-center justify-between text-xs font-bold text-cyan-300">
            <span className="flex items-center gap-1.5">
              <Music className="w-3.5 h-3.5 text-cyan-400" />
              <span>الموسيقى</span>
            </span>
            <span className="text-[10px] text-cyan-400 font-mono">HQ</span>
          </div>

          <div className="flex-1 h-10 bg-cyan-950/20 border border-cyan-500/30 rounded-xl p-1.5 flex items-center relative overflow-hidden">
            {/* Music Waveform Visualizer */}
            <div className="w-full flex items-center justify-between gap-1 opacity-60">
              {Array.from({ length: 50 }).map((_, i) => (
                <div
                  key={i}
                  className="w-1 bg-cyan-400/50 rounded-full"
                  style={{
                    height: `${Math.cos(i * 0.3) * 10 + 12}px`,
                  }}
                />
              ))}
            </div>
            <span className="absolute left-3 text-[10px] font-bold text-cyan-200">
              🎵 {video.music || 'epic-orchestral'} Mood Soundtrack (Continuous)
            </span>
          </div>
        </div>

        {/* TRACK 4: Environmental Sound Effects (SFX) */}
        <div className="flex items-center gap-3">
          <div className="w-24 shrink-0 flex items-center justify-between text-xs font-bold text-amber-300">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>المؤثرات</span>
            </span>
            <span className="text-[10px] text-amber-400 font-mono">SFX</span>
          </div>

          <div className="flex-1 h-10 bg-amber-950/20 border border-amber-500/30 rounded-xl px-3 flex items-center gap-3 relative overflow-hidden">
            <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">
              🌧️ مطر ورعد (Rain & Storm)
            </span>
            <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">
              👟 خطوات واقعية (Footsteps)
            </span>
            <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">
              💨 رياح ديناميكية (Wind)
            </span>
          </div>
        </div>

      </div>

      {/* Footer Actions */}
      <div className="flex items-center justify-between pt-2">
        <span className="text-xs text-slate-400">
          ⚡ يتم دمج وتصدير جميع المسارات إلى ملف MP4 موحد عالي الدقة تلقائياً
        </span>

        {onClose && (
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-bold border border-slate-700 transition-colors"
          >
            إغلاق المحرر
          </button>
        )}
      </div>

    </div>
  );
};
