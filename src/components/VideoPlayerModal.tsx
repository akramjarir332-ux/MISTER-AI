import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  X,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Download,
  Share2,
  Sparkles,
  Check,
  Film,
  RotateCcw,
  Mic,
  MessageSquare,
  Maximize,
  Minimize,
  Sliders,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { VideoProject } from '../types';
import { drawCinematicFrame, createParticles, STYLE_COLOR_THEMES, loadImage, Particle } from '../utils/videoRenderer';
import { audioSynthesizer } from '../utils/audioSynthesizer';
import { VideoTimelineEditor } from './VideoTimelineEditor';

interface VideoPlayerModalProps {
  video: VideoProject | null;
  isOpen: boolean;
  onClose: () => void;
  onSaveToLibrary?: (video: VideoProject) => void;
}

export const VideoPlayerModal: React.FC<VideoPlayerModalProps> = ({
  video,
  isOpen,
  onClose,
  onSaveToLibrary,
}) => {
  const initialDuration = video?.durationSeconds && video.durationSeconds > 0 ? video.durationSeconds : 8;
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(initialDuration);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.85);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [showSubtitles, setShowSubtitles] = useState(video?.hasSubtitles ?? true);
  const [copied, setCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [useCanvasRenderer, setUseCanvasRenderer] = useState(false);
  const [selectedSceneIndex, setSelectedSceneIndex] = useState(0);
  const [isSpeakingNarration, setIsSpeakingNarration] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showTimelineEditor, setShowTimelineEditor] = useState(false);

  const videoContainerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const sourceImageRef = useRef<HTMLImageElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const lastTimestampRef = useRef<number>(0);

  const scenes = video?.scenes || [];
  const activeScene = scenes[selectedSceneIndex];

  const validDuration = Number.isFinite(duration) && duration > 0 
    ? duration 
    : (video?.durationSeconds && video.durationSeconds > 0 ? video.durationSeconds : 8);

  // Setup celebration & source image for animated canvas fallback
  useEffect(() => {
    if (isOpen && video) {
      setIsPlaying(true);
      setCurrentTime(0);
      setSelectedSceneIndex(0);
      const safeDuration = video.durationSeconds && video.durationSeconds > 0 ? video.durationSeconds : 8;
      setDuration(safeDuration);
      setUseCanvasRenderer(false);

      // Preload image for continuous motion canvas
      const imgSource = video.sourceImageUrl || video.thumbnailUrl;
      if (imgSource) {
        loadImage(imgSource).then((img) => {
          sourceImageRef.current = img;
        });
      }

      // Initialize particles
      const theme = STYLE_COLOR_THEMES[video.style] || STYLE_COLOR_THEMES.cinematic;
      particlesRef.current = createParticles(45, 1280, 720, theme);

      // Confetti burst
      try {
        confetti({
          particleCount: 50,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#00f0ff', '#a855f7', '#3b82f6', '#ec4899'],
        });
      } catch (e) {
        // ignore
      }
    }

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
      audioSynthesizer.stopSpeech();
    };
  }, [isOpen, video]);

  // Read dialogue aloud when requested or scene changes
  const handleSpeakDialogue = async () => {
    const textToSpeak = activeScene?.characterDialogue || activeScene?.narrationText || video?.subtitleScript || video?.prompt;
    if (!textToSpeak) return;
    setIsSpeakingNarration(true);
    await audioSynthesizer.speakNarration(textToSpeak, video?.voice || 'arabic-male');
    setIsSpeakingNarration(false);
  };

  const toggleFullscreen = () => {
    if (!videoContainerRef.current) return;
    if (!document.fullscreenElement) {
      videoContainerRef.current.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Live Canvas Motion Render Loop
  const renderCanvasFrame = useCallback((now: number) => {
    if (!canvasRef.current || !video) return;

    if (!lastTimestampRef.current) lastTimestampRef.current = now;
    const deltaSec = (now - lastTimestampRef.current) / 1000;
    lastTimestampRef.current = now;

    if (isPlaying) {
      setCurrentTime((prev) => {
        const next = prev + deltaSec * playbackSpeed;
        if (next >= validDuration) {
          return 0; // loop
        }
        return next;
      });
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const progress = validDuration > 0 ? currentTime / validDuration : 0;
      const curCharName = activeScene?.characterName || (video.hasTalkingCharacter ? 'البطل' : undefined);
      const curDialogue = activeScene?.characterDialogue || activeScene?.subtitleText || (showSubtitles ? (video.subtitleScript || video.prompt) : undefined);

      drawCinematicFrame(
        ctx,
        canvas.width,
        canvas.height,
        progress,
        currentTime,
        sourceImageRef.current,
        {
          cameraMotion: activeScene?.cameraMotion || video.cameraMotion || 'zoom-in',
          style: video.style || 'cinematic',
          subtitleText: showSubtitles ? (video.subtitleScript || video.prompt) : undefined,
          characterName: curCharName,
          characterDialogue: curDialogue,
          isTalking: isPlaying,
          watermarkText: '⚡ Mister AI Video',
          hasWalkingMotion: true,
        },
        particlesRef.current
      );
    }

    animFrameRef.current = requestAnimationFrame(renderCanvasFrame);
  }, [isPlaying, playbackSpeed, validDuration, currentTime, video, showSubtitles, activeScene]);

  useEffect(() => {
    if (useCanvasRenderer && isOpen) {
      lastTimestampRef.current = performance.now();
      animFrameRef.current = requestAnimationFrame(renderCanvasFrame);
    }
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [useCanvasRenderer, isOpen, renderCanvasFrame]);

  if (!isOpen || !video) return null;

  const togglePlay = () => {
    if (useCanvasRenderer) {
      setIsPlaying(!isPlaying);
      return;
    }

    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
      audioSynthesizer.stopSpeech();
    } else {
      videoRef.current.play().catch(() => {
        // Fallback to canvas mode if video play fails
        setUseCanvasRenderer(true);
      });
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
    }
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      videoRef.current.muted = val === 0;
      setIsMuted(val === 0);
    }
  };

  const handleTimeSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (videoRef.current && !useCanvasRenderer) {
      videoRef.current.currentTime = time;
    }
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      if (video.videoUrl && video.videoUrl.startsWith('blob:')) {
        const response = await fetch(video.videoUrl);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const safeTitle = (video.title || 'mister-ai-video')
          .replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, '_')
          .slice(0, 40);
        a.download = `${safeTitle}_${Date.now()}.mp4`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else if (video.videoUrl) {
        const a = document.createElement('a');
        a.href = video.videoUrl;
        a.download = `video_${Date.now()}.mp4`;
        a.target = '_blank';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    } catch (err) {
      console.error('Download error:', err);
      if (video.videoUrl) {
        window.open(video.videoUrl, '_blank');
      }
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatTime = (secs: number) => {
    if (!Number.isFinite(secs) || isNaN(secs) || secs < 0) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Determine aspect ratio class
  const isPortrait = video.aspectRatio === '9:16';
  const isSquare = video.aspectRatio === '1:1';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-xl animate-in fade-in duration-200">
      
      {/* Modal Card */}
      <div className="relative w-full max-w-5xl max-h-[94vh] flex flex-col rounded-3xl bg-[#090c19] border border-cyan-500/40 shadow-2xl shadow-cyan-950/80 overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/80 bg-[#0c1022]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-purple-600 flex items-center justify-center text-white shadow-md">
              <Film className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white line-clamp-1">
                {video.title || 'الفيديو المولد بالذكاء الاصطناعي'}
              </h2>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="text-cyan-400 font-semibold uppercase">{video.style}</span>
                <span>•</span>
                <span>{video.aspectRatio}</span>
                <span>•</span>
                <span className="font-mono text-cyan-300">{Math.round(validDuration)} ثوانٍ</span>
                {scenes.length > 0 && (
                  <>
                    <span>•</span>
                    <span className="text-purple-400 font-bold">{scenes.length} مشاهد كاملة</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowTimelineEditor(!showTimelineEditor)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
                showTimelineEditor
                  ? 'bg-cyan-500 text-black border-cyan-400 shadow-md shadow-cyan-500/20'
                  : 'bg-slate-800/80 hover:bg-slate-750 text-cyan-300 border-cyan-500/30'
              }`}
              title="عرض محرر المسارات والخط الزمني"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{showTimelineEditor ? 'إخفاء المسارات' : 'الخط الزمني (Timeline)'}</span>
            </button>

            <button
              onClick={handleShare}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700 transition-colors"
              title="نسخ الرابط"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-red-950/60 text-slate-300 hover:text-red-300 border border-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Multi-Track Timeline Editor Mode */}
        {showTimelineEditor && (
          <div className="p-4 sm:p-6 overflow-y-auto max-h-[80vh]">
            <VideoTimelineEditor
              video={video}
              onClose={() => setShowTimelineEditor(false)}
            />
          </div>
        )}

        {/* Video Screen & Canvas Area (Default Cinema Mode) */}
        {!showTimelineEditor && (
          <>
            <div ref={videoContainerRef} className="relative flex-1 bg-black/95 flex items-center justify-center p-2 sm:p-4 overflow-hidden min-h-[300px]">
          
          <div
            className={`relative rounded-2xl overflow-hidden shadow-2xl bg-slate-950 border border-slate-800 ${
              isPortrait
                ? 'h-[48vh] sm:h-[56vh] aspect-[9/16]'
                : isSquare
                ? 'h-[42vh] sm:h-[50vh] aspect-square'
                : 'w-full max-w-3xl aspect-video'
            }`}
          >
            {/* HTML5 Native Video Tag */}
            {!useCanvasRenderer && (
              <video
                ref={videoRef}
                src={video.videoUrl}
                autoPlay
                loop
                playsInline
                muted={isMuted}
                className="w-full h-full object-cover"
                onError={() => {
                  console.warn('Native video error, switching to interactive Cinema Canvas');
                  setUseCanvasRenderer(true);
                }}
                onTimeUpdate={() => {
                  if (videoRef.current) {
                    const curr = videoRef.current.currentTime;
                    if (Number.isFinite(curr) && !isNaN(curr)) {
                      setCurrentTime(curr);
                    }
                    const d = videoRef.current.duration;
                    if (Number.isFinite(d) && !isNaN(d) && d > 0) {
                      setDuration(d);
                    }
                  }
                }}
                onLoadedMetadata={() => {
                  if (videoRef.current) {
                    videoRef.current.volume = volume;
                    const d = videoRef.current.duration;
                    if (Number.isFinite(d) && !isNaN(d) && d > 0) {
                      setDuration(d);
                    }
                  }
                }}
              />
            )}

            {/* Live 60FPS Cinema Canvas Motion Engine */}
            {useCanvasRenderer && (
              <canvas
                ref={canvasRef}
                width={isPortrait ? 720 : isSquare ? 960 : 1280}
                height={isPortrait ? 1280 : isSquare ? 960 : 720}
                className="w-full h-full object-cover"
              />
            )}

            {/* Talking Character Speech Bubble Overlay */}
            {!useCanvasRenderer && showSubtitles && (activeScene?.characterDialogue || video.subtitleScript || video.prompt) && (
              <div className="absolute bottom-6 inset-x-4 flex justify-center pointer-events-none">
                <div className="bg-black/80 backdrop-blur-md px-4 py-2.5 rounded-xl border border-cyan-400/50 text-white text-xs sm:text-sm text-center shadow-2xl max-w-lg space-y-1">
                  {activeScene?.characterName && (
                    <span className="text-cyan-300 font-bold block text-[11px]">
                      🗣️ {activeScene.characterName}:
                    </span>
                  )}
                  <p className="font-semibold leading-relaxed">
                    {activeScene?.characterDialogue || video.subtitleScript || video.prompt}
                  </p>
                </div>
              </div>
            )}

            {/* Click to Play/Pause overlay */}
            <div
              onClick={togglePlay}
              className="absolute inset-0 flex items-center justify-center bg-black/20 hover:bg-black/30 cursor-pointer transition-colors group"
            >
              {!isPlaying && (
                <div className="w-16 h-16 rounded-full bg-cyan-500/90 text-black flex items-center justify-center shadow-xl shadow-cyan-500/50 group-hover:scale-110 transition-transform">
                  <Play className="w-8 h-8 fill-black translate-x-0.5" />
                </div>
              )}
            </div>

            {/* Watermark */}
            <div className="absolute top-3 right-3 pointer-events-none px-2.5 py-1 rounded-lg bg-black/50 backdrop-blur-sm border border-white/10 text-[10px] font-extrabold text-cyan-300">
              ⚡ Mister AI Video
            </div>
          </div>
        </div>

        {/* Multi-Scene Navigator Bar if video has scenes */}
        {scenes.length > 1 && (
          <div className="px-6 py-2.5 bg-[#080b18] border-t border-slate-800/80 flex items-center gap-2 overflow-x-auto">
            <span className="text-xs font-bold text-slate-400 shrink-0">مشاهد القصة:</span>
            {scenes.map((s, idx) => (
              <button
                key={s.id || idx}
                onClick={() => {
                  setSelectedSceneIndex(idx);
                  if (s.imageUrl) {
                    loadImage(s.imageUrl).then((img) => {
                      sourceImageRef.current = img;
                    });
                  }
                }}
                className={`px-3 py-1 rounded-lg text-xs font-bold shrink-0 transition-all ${
                  selectedSceneIndex === idx
                    ? 'bg-cyan-500 text-black shadow-md shadow-cyan-500/30'
                    : 'bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-800'
                }`}
              >
                مشهد {idx + 1}: {s.characterName ? `${s.characterName}` : s.title}
              </button>
            ))}
          </div>
        )}

        {/* Player Controls Bar */}
        <div className="p-4 sm:p-5 bg-[#0b0e1f] border-t border-slate-800/90 space-y-3">
          
          {/* Scrubber Timeline */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-cyan-300 w-10 text-left">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min="0"
              max={validDuration}
              step="0.1"
              value={Math.min(currentTime, validDuration)}
              onChange={handleTimeSeek}
              className="flex-1 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
            <span className="text-xs font-mono text-slate-400 w-10 text-right">
              {formatTime(validDuration)}
            </span>
          </div>

          {/* Controls row & Download action */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            
            {/* Left audio & playback tools */}
            <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
              <button
                onClick={togglePlay}
                className="p-2.5 rounded-xl bg-cyan-500 text-black font-bold hover:bg-cyan-400 transition-colors shadow-md shadow-cyan-500/20"
                title={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
              >
                {isPlaying ? <Pause className="w-4 h-4 fill-black" /> : <Play className="w-4 h-4 fill-black" />}
              </button>

              <div className="flex items-center gap-1.5 bg-slate-900/80 px-2.5 py-1.5 rounded-xl border border-slate-800">
                <button onClick={toggleMute} className="text-slate-300 hover:text-white" title={isMuted ? 'إلغاء كتم الصوت' : 'كتم الصوت'}>
                  {isMuted || volume === 0 ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="w-16 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400 hidden sm:block"
                />
              </div>

              {/* Speed Switcher */}
              <div className="flex items-center bg-slate-900/80 rounded-xl border border-slate-800 p-0.5">
                {[1, 1.5, 2].map((spd) => (
                  <button
                    key={spd}
                    onClick={() => handleSpeedChange(spd)}
                    className={`px-2 py-1 text-[11px] font-bold rounded-lg transition-colors ${
                      playbackSpeed === spd
                        ? 'bg-cyan-500 text-black shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>

              {/* Live Character Speech Narration Trigger */}
              <button
                onClick={handleSpeakDialogue}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
                  isSpeakingNarration
                    ? 'bg-pink-950/80 border-pink-500 text-pink-300 shadow-md shadow-pink-500/30 animate-pulse'
                    : 'bg-slate-900 hover:bg-slate-850 border-slate-800 text-slate-300'
                }`}
                title="نطق حوار الشخصية والقصة بصوت ذكي"
              >
                <Mic className="w-3.5 h-3.5 text-pink-400" />
                <span>{isSpeakingNarration ? 'جاري نطق الحوار...' : 'نطق حوار الشخصية'}</span>
              </button>

              {/* Subtitles Button */}
              <button
                onClick={() => setShowSubtitles(!showSubtitles)}
                className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-colors ${
                  showSubtitles
                    ? 'bg-purple-950/60 border-purple-500/50 text-purple-300'
                    : 'bg-slate-900 border-slate-800 text-slate-500'
                }`}
              >
                الترجمة (CC)
              </button>

              {/* Fullscreen Button */}
              <button
                onClick={toggleFullscreen}
                className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-850 text-slate-300 hover:text-white border border-slate-800 transition-colors"
                title={isFullscreen ? 'تصغير الشاشة' : 'ملء الشاشة'}
              >
                {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
              </button>
            </div>

            {/* Right main action: Download MP4 button */}
            <div className="flex items-center gap-2">
              <button
                id="btn-download-video-mp4"
                onClick={handleDownload}
                disabled={isDownloading}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white font-extrabold text-sm shadow-lg shadow-cyan-500/30 transition-all duration-200 hover:scale-105 active:scale-95"
              >
                <Download className="w-4 h-4" />
                <span>{isDownloading ? 'جاري التحميل...' : 'تحميل الفيديو MP4'}</span>
              </button>
            </div>

          </div>

          {/* Prompt / Story details drawer */}
          <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800/80 text-xs text-slate-300 flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <p className="line-clamp-2 leading-relaxed">
              <span className="font-bold text-slate-100">
                {activeScene ? `مشهد (${activeScene.title}): ` : 'الوصف: '}
              </span>
              {activeScene?.characterDialogue ? `"${activeScene.characterDialogue}"` : (video.subtitleScript || video.prompt)}
            </p>
          </div>

        </div>
        </>
        )}

      </div>
    </div>
  );
};
