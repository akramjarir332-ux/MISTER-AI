import React, { useState } from 'react';
import {
  Sparkles,
  Wand2,
  Play,
  Layers,
  Volume2,
  Film,
  Camera,
  Compass,
  Music,
  Check,
  Zap,
  Clock,
  Mic,
  Sliders,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { AspectRatio, CameraMotion, VideoStyle, MusicOption, VoiceOption, VideoProject, RenderProgressData } from '../types';
import {
  VIDEO_STYLES,
  ASPECT_RATIOS,
  CAMERA_MOTIONS,
  MUSIC_OPTIONS,
  VOICE_OPTIONS,
  INSPIRATION_PROMPTS,
} from '../data/presets';
import { renderVideoToBlob } from '../utils/videoRenderer';
import { audioSynthesizer } from '../utils/audioSynthesizer';
import { GenerationProgressBar } from './GenerationProgressBar';

interface TextToVideoProps {
  onVideoGenerated: (video: VideoProject) => void;
}

export const TextToVideo: React.FC<TextToVideoProps> = ({ onVideoGenerated }) => {
  const [prompt, setPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState<VideoStyle>('cinematic');
  const [selectedRatio, setSelectedRatio] = useState<AspectRatio>('16:9');
  const [selectedMotion, setSelectedMotion] = useState<CameraMotion>('zoom-in');
  const [duration, setDuration] = useState<number>(8);
  const [hasVoiceover, setHasVoiceover] = useState(true);
  const [selectedVoice, setSelectedVoice] = useState<VoiceOption>('arabic-male');
  const [selectedMusic, setSelectedMusic] = useState<MusicOption>('cyberpunk-synth');
  const [hasSubtitles, setHasSubtitles] = useState(false);

  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState('');
  const [progressData, setProgressData] = useState<RenderProgressData | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Audio preview playing state
  const [previewingMusic, setPreviewingMusic] = useState(false);

  const handleEnhancePrompt = async () => {
    if (!prompt.trim()) return;
    setIsEnhancing(true);
    try {
      const res = await fetch('/api/gemini/enhance-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          style: selectedStyle,
          cameraMotion: selectedMotion,
        }),
      });
      const data = await res.json();
      if (data.enhancedPromptAr) {
        setPrompt(data.enhancedPromptAr);
      }
      if (data.suggestedSoundtrack) {
        setSelectedMusic(data.suggestedSoundtrack as MusicOption);
      }
    } catch (err) {
      console.error('Enhance failed:', err);
    } finally {
      setIsEnhancing(false);
    }
  };

  const handlePreviewSoundtrack = async () => {
    if (selectedMusic === 'none') return;
    setPreviewingMusic(true);
    await audioSynthesizer.previewMusic(selectedMusic);
    setTimeout(() => setPreviewingMusic(false), 4500);
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setProgress(5);
    setProgressLabel('تهيئة المحرك وتوسيع البرومت بالذكاء الاصطناعي...');
    setProgressData({
      progress: 5,
      stage: 'prompt_analysis',
      stageTitle: 'تهيئة المحرك وتوسيع البرومت بالذكاء الاصطناعي',
      stageDescription: 'فحص التكوين السينمائي، الإضاءة، ونسبة الكادر',
      log: `[PromptEngine] معالجة النص: "${prompt.slice(0, 50)}..."`,
    });

    try {
      // Step 1: Synthesize High Quality Visuals from Backend
      setProgress(18);
      setProgressLabel('جاري توليد الكوادر البصرية 8K بالذكاء الاصطناعي...');
      setProgressData({
        progress: 18,
        stage: 'visual_generation',
        stageTitle: 'توليد الكوادر البصرية 8K بالذكاء الاصطناعي',
        stageDescription: 'إنشاء الإطارات بدقة سينمائية وتدرج لوني فائق',
        log: `[VisualEngine] توليد الإطارات بنمط ${selectedStyle} ونسبة ${selectedRatio}`,
      });
      
      const visualRes = await fetch('/api/gemini/generate-visual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          style: selectedStyle,
          aspectRatio: selectedRatio,
        }),
      });
      const visualData = await visualRes.json();

      // Step 2: Render Real MP4 Video with Camera Motion & Ken Burns & Subtitles & Music
      const renderResult = await renderVideoToBlob({
        prompt,
        style: selectedStyle,
        aspectRatio: selectedRatio,
        cameraMotion: selectedMotion,
        durationSeconds: duration,
        imageUrl: visualData.imageUrl,
        subtitleText: hasSubtitles ? prompt.slice(0, 90) : undefined,
        music: selectedMusic,
        voice: selectedVoice,
        onProgress: (p, label) => {
          setProgress(p);
          setProgressLabel(label);
        },
        onProgressData: (pData) => {
          setProgress(pData.progress);
          setProgressLabel(pData.stageTitle);
          setProgressData(pData);
        },
      });

      // Voiceover trigger
      if (hasVoiceover) {
        audioSynthesizer.speakNarration(prompt.slice(0, 120), selectedVoice);
      }

      // Step 3: Package Video Project
      const newVideoProject: VideoProject = {
        id: `vid-${Date.now()}`,
        title: prompt.slice(0, 45) || 'فيديو ذكاء اصطناعي جديد',
        prompt,
        mode: 'text-to-video',
        style: selectedStyle,
        aspectRatio: selectedRatio,
        cameraMotion: selectedMotion,
        durationSeconds: duration,
        videoUrl: renderResult.url,
        thumbnailUrl: renderResult.thumbnailUrl || visualData.imageUrl,
        sourceImageUrl: visualData.imageUrl,
        hasVoiceover,
        voice: selectedVoice,
        music: selectedMusic,
        hasSubtitles,
        subtitleScript: prompt,
        createdAt: Date.now(),
        viewsCount: 1,
        likesCount: 0,
      };

      // Save to backend database
      try {
        await fetch('/api/videos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newVideoProject),
        });
      } catch (err) {
        console.error('Failed to sync video to server:', err);
      }

      onVideoGenerated(newVideoProject);
    } catch (err) {
      console.error('Generation failed:', err);
      alert('حدث خطأ أثناء التوليد، يرجى المحاولة مجدداً');
    } finally {
      setIsGenerating(false);
      setProgress(0);
      setProgressData(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Active Generating Banner */}
      {isGenerating && (
        <GenerationProgressBar
          progress={progress}
          statusLabel={progressLabel}
          progressData={progressData}
          onCancel={() => setIsGenerating(false)}
        />
      )}

      {/* Main Prompt Input Panel */}
      <div className="rounded-3xl glass-panel p-6 sm:p-8 border border-cyan-500/30 relative overflow-hidden shadow-2xl">
        
        {/* Glow corner accents */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <label className="text-base font-extrabold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              <span>اكتب وصف الفيديو الذي تتخيله (Prompt)</span>
            </label>

            {/* AI Enhance Prompt Button */}
            <button
              id="btn-enhance-prompt"
              onClick={handleEnhancePrompt}
              disabled={isEnhancing || !prompt.trim()}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 text-white text-xs font-bold shadow-md shadow-purple-600/30 transition-all duration-200 self-start sm:self-auto"
            >
              <Wand2 className={`w-3.5 h-3.5 ${isEnhancing ? 'animate-spin' : ''}`} />
              <span>{isEnhancing ? 'جاري التحسين بالذكاء الاصطناعي...' : '⚡ تحسين البرومت بـ AI'}</span>
            </button>
          </div>

          {/* Large Prompt Textarea */}
          <div className="relative rounded-2xl bg-[#090c19] border border-slate-700/80 focus-within:border-cyan-400 focus-within:shadow-lg focus-within:shadow-cyan-500/20 transition-all">
            <textarea
              id="input-video-prompt"
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="مثال: سيارة رياضية نيون مستقبلية تسير بسرعة في شوارع طوكيو ليلاً تحت المطر، مع انعكاسات ضوئية فائقة الدقة 8K..."
              className="w-full p-4 sm:p-5 bg-transparent text-white placeholder-slate-500 text-sm sm:text-base leading-relaxed focus:outline-none resize-none"
            />
            
            <div className="flex items-center justify-between px-4 py-2 border-t border-slate-800/80 bg-slate-900/40 text-xs text-slate-400">
              <span>يدعم اللغة العربية والإنجليزية</span>
              <span>{prompt.length} حرف</span>
            </div>
          </div>

          {/* Inspiration Prompts Chips */}
          <div className="space-y-2 pt-2">
            <span className="text-xs font-bold text-slate-400">أفكار ملهمة للتجربة السريعة:</span>
            <div className="flex flex-wrap gap-2">
              {INSPIRATION_PROMPTS.map((insp, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setPrompt(insp.promptAr);
                    setSelectedStyle(insp.style);
                    setSelectedRatio(insp.aspectRatio);
                    setSelectedMotion(insp.cameraMotion);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/50 text-slate-300 hover:text-cyan-300 text-xs font-semibold transition-all"
                >
                  ✨ {insp.titleAr}
                </button>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Aspect Ratio Selector (TikTok 9:16, YouTube 16:9, Square 1:1) */}
      <div className="rounded-3xl glass-panel p-6 border border-slate-800/80 space-y-4">
        <label className="text-sm font-extrabold text-white flex items-center gap-2">
          <Layers className="w-4 h-4 text-cyan-400" />
          <span>نسبة أبعاد الفيديو (Aspect Ratio)</span>
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {ASPECT_RATIOS.map((ratio) => {
            const isSelected = selectedRatio === ratio.id;
            return (
              <button
                key={ratio.id}
                id={`ratio-${ratio.id.replace(':', '-')}`}
                onClick={() => setSelectedRatio(ratio.id)}
                className={`p-4 rounded-2xl border flex items-center justify-between transition-all ${
                  isSelected
                    ? 'bg-gradient-to-tr from-cyan-950/80 to-blue-950/60 border-cyan-400 text-white shadow-lg shadow-cyan-500/15'
                    : 'bg-slate-900/50 border-slate-800/80 text-slate-400 hover:bg-slate-850 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-3 text-right">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs ${
                      isSelected ? 'bg-cyan-500 text-black' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {ratio.id}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-100">{ratio.nameAr}</p>
                    <p className="text-xs text-slate-400">{ratio.dimensions}</p>
                  </div>
                </div>
                {isSelected && <Check className="w-5 h-5 text-cyan-400" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Video Style Selector */}
      <div className="rounded-3xl glass-panel p-6 border border-slate-800/80 space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-sm font-extrabold text-white flex items-center gap-2">
            <Film className="w-4 h-4 text-purple-400" />
            <span>ستايل ومظهر الفيديو (Video Style)</span>
          </label>
          <span className="text-xs text-purple-300 font-semibold">8 ستايلات سينمائية فائقة الدقة</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {VIDEO_STYLES.map((style) => {
            const isSelected = selectedStyle === style.id;
            return (
              <div
                key={style.id}
                id={`style-${style.id}`}
                onClick={() => setSelectedStyle(style.id)}
                className={`relative group rounded-2xl overflow-hidden border cursor-pointer transition-all duration-200 ${
                  isSelected
                    ? 'border-cyan-400 shadow-xl shadow-cyan-500/25 ring-2 ring-cyan-500/50 scale-[1.02]'
                    : 'border-slate-800/80 hover:border-slate-700 opacity-80 hover:opacity-100'
                }`}
              >
                <div className="h-28 w-full relative overflow-hidden bg-slate-900">
                  <img
                    src={style.thumbnail}
                    alt={style.nameAr}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t ${style.previewGradient}`} />
                  <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-[10px] font-bold text-cyan-300 border border-white/10">
                    {style.badge}
                  </span>
                </div>

                <div className="p-3 bg-[#0c1022] space-y-1">
                  <p className="font-bold text-xs sm:text-sm text-white line-clamp-1">{style.nameAr}</p>
                  <p className="text-[11px] text-slate-400 line-clamp-1">{style.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Advanced Settings Accordion (Camera Motion, Duration, Voiceover & Music) */}
      <div className="rounded-3xl glass-panel border border-slate-800/80 overflow-hidden">
        
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="w-full p-5 sm:p-6 flex items-center justify-between text-slate-200 hover:text-white transition-colors"
        >
          <div className="flex items-center gap-3 font-bold text-sm sm:text-base">
            <Sliders className="w-5 h-5 text-cyan-400" />
            <span>خيارات الإخراج المتقدمة (حركة الكاميرا، الصوت، الموسيقى والمدة)</span>
          </div>
          {showAdvanced ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>

        {showAdvanced && (
          <div className="p-6 pt-0 space-y-6 border-t border-slate-800/60">
            
            {/* Camera Motion */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-2">
                <Camera className="w-4 h-4 text-cyan-400" />
                <span>حركة الكاميرا السينمائية (Camera Motion)</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {CAMERA_MOTIONS.map((motion) => {
                  const isSelected = selectedMotion === motion.id;
                  return (
                    <button
                      key={motion.id}
                      onClick={() => setSelectedMotion(motion.id)}
                      className={`p-3 rounded-xl border text-right transition-all ${
                        isSelected
                          ? 'bg-cyan-950/80 border-cyan-400 text-cyan-200'
                          : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:bg-slate-850'
                      }`}
                    >
                      <p className="font-bold text-xs text-white">{motion.nameAr}</p>
                      <p className="text-[10px] text-slate-400">{motion.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Duration Selector */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-2">
                <Clock className="w-4 h-4 text-purple-400" />
                <span>مدة الفيديو: {duration} ثوانٍ</span>
              </label>
              <div className="flex items-center gap-3">
                {[5, 8, 10, 15].map((sec) => (
                  <button
                    key={sec}
                    onClick={() => setDuration(sec)}
                    className={`flex-1 py-2.5 rounded-xl font-bold text-xs border transition-all ${
                      duration === sec
                        ? 'bg-purple-950/80 border-purple-400 text-purple-200'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:bg-slate-850'
                    }`}
                  >
                    {sec} ثوانٍ
                  </button>
                ))}
              </div>
            </div>

            {/* Background Music Selector & Preview */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-2">
                  <Music className="w-4 h-4 text-cyan-400" />
                  <span>الموسيقى التصويرية بالخلفية (Soundtrack)</span>
                </label>
                {selectedMusic !== 'none' && (
                  <button
                    onClick={handlePreviewSoundtrack}
                    disabled={previewingMusic}
                    className="flex items-center gap-1.5 text-xs text-cyan-400 hover:text-cyan-300 font-bold"
                  >
                    <Volume2 className={`w-3.5 h-3.5 ${previewingMusic ? 'animate-pulse text-pink-400' : ''}`} />
                    <span>{previewingMusic ? 'جاري الاستماع...' : 'استماع للموسيقى 🎵'}</span>
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {MUSIC_OPTIONS.map((mus) => {
                  const isSelected = selectedMusic === mus.id;
                  return (
                    <button
                      key={mus.id}
                      onClick={() => setSelectedMusic(mus.id)}
                      className={`p-3 rounded-xl border text-right flex items-center gap-2 transition-all ${
                        isSelected
                          ? 'bg-gradient-to-r from-cyan-950/80 to-blue-950/60 border-cyan-400 text-cyan-200'
                          : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:bg-slate-850'
                      }`}
                    >
                      <span className="text-lg">{mus.emoji}</span>
                      <div className="overflow-hidden">
                        <p className="font-bold text-xs text-white line-clamp-1">{mus.nameAr}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* AI Voiceover & Subtitles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-2">
                  <Mic className="w-4 h-4 text-pink-400" />
                  <span>صوت الراوي بالذكاء الاصطناعي (AI Voiceover)</span>
                </label>
                <select
                  value={selectedVoice}
                  onChange={(e) => setSelectedVoice(e.target.value as VoiceOption)}
                  className="w-full p-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-xs font-semibold focus:outline-none focus:border-cyan-400"
                >
                  {VOICE_OPTIONS.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.nameAr}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-2">
                  <span>الترجمة التلقائية (Subtitles)</span>
                </label>
                <button
                  onClick={() => setHasSubtitles(!hasSubtitles)}
                  className={`w-full p-3 rounded-xl border font-bold text-xs flex items-center justify-between transition-all ${
                    hasSubtitles
                      ? 'bg-purple-950/60 border-purple-400 text-purple-200'
                      : 'bg-slate-900 border-slate-800 text-slate-500'
                  }`}
                >
                  <span>عرض الترجمة المتزامنة على الفيديو</span>
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center ${hasSubtitles ? 'bg-purple-500 text-white' : 'bg-slate-800'}`}>
                    {hasSubtitles && <Check className="w-3 h-3" />}
                  </div>
                </button>
              </div>
            </div>

          </div>
        )}
      </div>

      {/* Giant Generate Video Action Button */}
      <div className="pt-2">
        <button
          id="btn-generate-video"
          onClick={handleGenerate}
          disabled={isGenerating || !prompt.trim()}
          className="w-full py-5 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 hover:from-cyan-400 hover:via-blue-500 hover:to-purple-500 disabled:opacity-50 text-white font-black text-lg sm:text-xl shadow-2xl shadow-cyan-500/30 flex items-center justify-center gap-3 transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
        >
          <Zap className="w-6 h-6 fill-white" />
          <span>{isGenerating ? 'جاري التوليد والرندر السينمائي...' : 'توليد الفيديو الآن (Generate Video)'}</span>
        </button>
        <p className="text-center text-xs text-slate-400 mt-2 font-medium">
          ⚡ يتم التوليد بدقة عالية 1080p بجودة سينمائية مع إمكانية التحميل الفوري بصيغة MP4
        </p>
      </div>

    </div>
  );
};
